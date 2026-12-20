import { NextResponse } from "next/server";

/**
 * OnePay server-to-server notification webhook skeleton.
 * Configure server-only env vars in Vercel before going live:
 *   ONEPAY_APP_TOKEN
 *   ONEPAY_HASH_SALT
 * Never expose payment secrets to browser code or NEXT_PUBLIC_ variables.
 */
export async function POST(request: Request) {
  const appToken = process.env.ONEPAY_APP_TOKEN;
  const hashSalt = process.env.ONEPAY_HASH_SALT;

  if (!appToken || !hashSalt) {
    return NextResponse.json(
      { error: "OnePay gateway is not configured on this server yet." },
      { status: 503 }
    );
  }

  try {
    const payload = await request.json();
    if (!payload || typeof payload !== "object") {
      return NextResponse.json({ error: "Invalid callback payload." }, { status: 400 });
    }

    // Verify OnePay callback signature & update payments/orders via server-only client when live.
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }
}
