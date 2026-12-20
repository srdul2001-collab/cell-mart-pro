import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateDeliveryFee } from "@/lib/delivery";

interface CheckoutItemInput {
  id: string;
  name: string;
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

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Please sign in to place an order." }, { status: 401 });
    }

    const body = (await request.json()) as CheckoutPayload;

    if (
      !body.recipientName?.trim() ||
      !body.phone?.trim() ||
      !body.line1?.trim() ||
      !body.city?.trim() ||
      !body.district?.trim() ||
      !ALLOWED_PROVIDERS.has(body.paymentProvider) ||
      !Array.isArray(body.items) ||
      body.items.length === 0
    ) {
      return NextResponse.json({ error: "Missing or invalid checkout details." }, { status: 400 });
    }

    for (const item of body.items) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) {
        return NextResponse.json({ error: "Invalid item quantity." }, { status: 400 });
      }
    }

    // Only accept UUID product IDs present in Supabase so prices are verified strictly server-side
    const uuidIds = body.items.map((i) => i.id).filter((id) => UUID_REGEX.test(id));
    if (uuidIds.length !== body.items.length) {
      return NextResponse.json(
        {
          error:
            "Sample preview items cannot be ordered yet. Run supabase/seed_sample.sql in Supabase SQL Editor to enable live orders."
        },
        { status: 400 }
      );
    }

    const uniqueUuidIds = [...new Set(uuidIds)];

    const { data: dbProducts, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price_lkr, is_active")
      .in("id", uniqueUuidIds)
      .eq("is_active", true);

    if (prodErr || !dbProducts || dbProducts.length !== uniqueUuidIds.length) {
      return NextResponse.json(
        { error: "One or more products are unavailable." },
        { status: 400 }
      );
    }

    const priceMap = new Map(
      dbProducts.map((p) => [p.id, { name: p.name, priceLkr: Number(p.price_lkr) }])
    );

    const lineItems = body.items.map((item) => {
      const product = priceMap.get(item.id)!;
      const lineTotal = product.priceLkr * item.quantity;
      return {
        product_id: item.id,
        product_name: product.name,
        unit_price_lkr: product.priceLkr,
        quantity: item.quantity,
        line_total_lkr: lineTotal
      };
    });

    const subtotalLkr = lineItems.reduce((sum, l) => sum + l.line_total_lkr, 0);
    const deliveryFeeLkr = calculateDeliveryFee(body.district);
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
