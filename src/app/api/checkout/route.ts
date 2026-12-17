import { createClient } from "@/lib/supabase/server";

type CheckoutItem = {
  product_id: string;
  quantity: number;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const supabase = await createClient();

  // Verify the cookie-backed session with Supabase before invoking checkout.
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return Response.json({ error: "Please sign in before placing an order." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid checkout details." }, { status: 400 });
  }

  const payload = body as {
    address_id?: unknown;
    items?: unknown;
    customer_note?: unknown;
  };

  if (typeof payload.address_id !== "string" || !UUID_PATTERN.test(payload.address_id)) {
    return Response.json({ error: "Choose a valid delivery address." }, { status: 400 });
  }

  if (!Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 50) {
    return Response.json({ error: "Your cart must contain between 1 and 50 items." }, { status: 400 });
  }

  const items: CheckoutItem[] = [];
  for (const candidate of payload.items) {
    if (!candidate || typeof candidate !== "object") {
      return Response.json({ error: "Invalid cart item." }, { status: 400 });
    }
    const item = candidate as Record<string, unknown>;
    if (
      typeof item.product_id !== "string" ||
      !UUID_PATTERN.test(item.product_id) ||
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) < 1
    ) {
      return Response.json({ error: "Each cart item needs a valid product and quantity." }, { status: 400 });
    }
    items.push({ product_id: item.product_id, quantity: item.quantity as number });
  }

  const customerNote =
    typeof payload.customer_note === "string" ? payload.customer_note.trim().slice(0, 500) : null;

  const { data, error } = await supabase.rpc("create_order", {
    p_address_id: payload.address_id,
    p_items: items,
    p_customer_note: customerNote,
  });

  if (error) {
    // Keep database details out of the public response.
    return Response.json(
      { error: "We could not place this order. Check your address and stock, then try again." },
      { status: 400 }
    );
  }

  return Response.json({ order: data }, { status: 201 });
}
