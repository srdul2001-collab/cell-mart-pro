import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateDeliveryFee, SRI_LANKA_DISTRICTS } from "@/lib/delivery";

interface CheckoutItemInput {
  id: string;
  name?: string;
  quantity: number;
}

interface CheckoutPayload {
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  district: string;
  postalCode?: string;
  customerNote?: string;
  paymentProvider: "cash_on_delivery" | "payhere" | "onepay";
  items: CheckoutItemInput[];
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_PROVIDERS = new Set(["cash_on_delivery", "payhere", "onepay"]);
const VALID_DISTRICTS = new Set<string>(SRI_LANKA_DISTRICTS);
const MAX_QTY_PER_PRODUCT = 20;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Please sign in to place an order." }, { status: 401 });
    }

    let body: CheckoutPayload;
    try {
      body = (await request.json()) as CheckoutPayload;
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    if (
      !body ||
      typeof body !== "object" ||
      !body.recipientName?.trim() ||
      !body.phone?.trim() ||
      !body.line1?.trim() ||
      !body.city?.trim() ||
      !body.district?.trim() ||
      !VALID_DISTRICTS.has(body.district.trim()) ||
      !ALLOWED_PROVIDERS.has(body.paymentProvider) ||
      !Array.isArray(body.items) ||
      body.items.length === 0 ||
      body.items.length > 50
    ) {
      return NextResponse.json({ error: "Missing or invalid checkout details." }, { status: 400 });
    }

    const qtyByProduct = new Map<string, number>();
    for (const item of body.items) {
      if (
        !item ||
        typeof item.id !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > MAX_QTY_PER_PRODUCT
      ) {
        return NextResponse.json({ error: "Invalid item or quantity." }, { status: 400 });
      }
      if (!UUID_REGEX.test(item.id)) {
        return NextResponse.json(
          {
            error:
              "Sample preview items cannot be ordered yet. Run supabase/seed_sample.sql in Supabase SQL Editor to enable live orders."
          },
          { status: 400 }
        );
      }
      const nextQty = (qtyByProduct.get(item.id) ?? 0) + item.quantity;
      if (nextQty > MAX_QTY_PER_PRODUCT) {
        return NextResponse.json(
          { error: `Maximum quantity per item is ${MAX_QTY_PER_PRODUCT}.` },
          { status: 400 }
        );
      }
      qtyByProduct.set(item.id, nextQty);
    }

    const uniqueUuidIds = [...qtyByProduct.keys()];

    const { data: dbProducts, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price_lkr, is_active, inventory(quantity)")
      .in("id", uniqueUuidIds)
      .eq("is_active", true);

    if (prodErr || !dbProducts || dbProducts.length !== uniqueUuidIds.length) {
      return NextResponse.json(
        { error: "One or more products are unavailable." },
        { status: 400 }
      );
    }

    const lineItems: {
      product_id: string;
      product_name: string;
      unit_price_lkr: number;
      quantity: number;
      line_total_lkr: number;
    }[] = [];

    for (const p of dbProducts) {
      const requestedQty = qtyByProduct.get(p.id) ?? 0;
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
      const availableQty = inv?.quantity ?? 0;

      if (availableQty < requestedQty) {
        return NextResponse.json(
          {
            error:
              availableQty <= 0
                ? `${p.name} is currently out of stock.`
                : `Only ${availableQty} unit(s) of ${p.name} are available.`
          },
          { status: 409 }
        );
      }

      const unitPrice = Number(p.price_lkr);
      lineItems.push({
        product_id: p.id,
        product_name: p.name,
        unit_price_lkr: unitPrice,
        quantity: requestedQty,
        line_total_lkr: unitPrice * requestedQty
      });
    }

    const subtotalLkr = lineItems.reduce((sum, l) => sum + l.line_total_lkr, 0);
    const deliveryFeeLkr = calculateDeliveryFee(body.district.trim());
    const totalLkr = subtotalLkr + deliveryFeeLkr;

    const { data: address, error: addrErr } = await supabase
      .from("addresses")
      .insert({
        user_id: user.id,
        recipient_name: body.recipientName.trim(),
        phone: body.phone.trim(),
        line1: body.line1.trim(),
        line2: body.line2?.trim() || null,
        city: body.city.trim(),
        district: body.district.trim(),
        postal_code: body.postalCode?.trim() || null
      })
      .select("id")
      .single();

    if (addrErr || !address) {
      return NextResponse.json({ error: "Could not save delivery address." }, { status: 500 });
    }

    const orderNumber = `CMP-${Date.now().toString(36).toUpperCase()}`;

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        address_id: address.id,
        status: "pending",
        subtotal_lkr: subtotalLkr,
        delivery_fee_lkr: deliveryFeeLkr,
        total_lkr: totalLkr,
        customer_note: body.customerNote?.trim() || null
      })
      .select("id, order_number, total_lkr")
      .single();

    if (orderErr || !order) {
      return NextResponse.json({ error: "Could not create order." }, { status: 500 });
    }

    const { error: itemsErr } = await supabase.from("order_items").insert(
      lineItems.map((l) => ({
        order_id: order.id,
        ...l
      }))
    );

    if (itemsErr) {
      return NextResponse.json({ error: "Order created but items could not be saved." }, { status: 500 });
    }

    return NextResponse.json({
      orderNumber: order.order_number,
      totalLkr: Number(order.total_lkr),
      paymentProvider: body.paymentProvider
    });
  } catch {
    return NextResponse.json({ error: "Unexpected checkout error." }, { status: 500 });
  }
}
