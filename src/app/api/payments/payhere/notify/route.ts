import crypto from "crypto";
import { NextResponse } from "next/server";

/**
 * PayHere server-to-server notification webhook (MD5 signature verification).
 * Configure server-only env vars in Vercel before going live:
 *   PAYHERE_MERCHANT_ID
 *   PAYHERE_MERCHANT_SECRET
 * Never expose PAYHERE_MERCHANT_SECRET to the browser.
 */
export async function POST(request: Request) {
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  const merchantId = process.env.PAYHERE_MERCHANT_ID;

  if (!merchantSecret || !merchantId) {
    return NextResponse.json(
      { error: "PayHere gateway is not configured on this server yet." },
      { status: 503 }
    );
  }

  const form = await request.formData();
  const receivedMerchantId = String(form.get("merchant_id") ?? "");
  const orderId = String(form.get("order_id") ?? "");
  const payhereAmount = String(form.get("payhere_amount") ?? "");
  const payhereCurrency = String(form.get("payhere_currency") ?? "");
  const statusCode = String(form.get("status_code") ?? "");
  const md5sig = String(form.get("md5sig") ?? "").toUpperCase();

  if (receivedMerchantId !== merchantId || !orderId || !md5sig) {
    return NextResponse.json({ error: "Invalid callback payload." }, { status: 400 });
  }

  const secretHash = crypto.createHash("md5").update(merchantSecret).digest("hex").toUpperCase();
  const expectedSig = crypto
    .createHash("md5")
    .update(merchantId + orderId + payhereAmount + payhereCurrency + statusCode + secretHash)
    .digest("hex")
    .toUpperCase();

  const sigBuf = Buffer.from(md5sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return NextResponse.json({ error: "Signature verification failed." }, { status: 401 });
  }

  // status_code === "2" indicates successful payment in PayHere.
  // Update payments & orders tables here using a server-only service role client once live.
  return NextResponse.json({ received: true, orderId, statusCode });
}
