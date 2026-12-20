"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Truck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { formatLkr } from "@/lib/catalog";
import { calculateDeliveryFee, SRI_LANKA_DISTRICTS } from "@/lib/delivery";

export default function CheckoutPage() {
  const { items, subtotalLkr, clearCart } = useCart();

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState<string>("Colombo");
  const [postalCode, setPostalCode] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [paymentProvider, setPaymentProvider] = useState<"cash_on_delivery" | "payhere" | "onepay">(
    "cash_on_delivery"
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalLkr: number;
  } | null>(null);

  const deliveryFee = items.length > 0 ? calculateDeliveryFee(district) : 0;
  const totalLkr = subtotalLkr + deliveryFee;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setAuthRequired(false);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          phone,
          line1,
          line2,
          city,
          district,
          postalCode,
          customerNote,
          paymentProvider,
          items: items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity }))
        })
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setAuthRequired(true);
        }
        throw new Error(data.error || "Could not complete checkout.");
      }

      clearCart();
      setConfirmedOrder({ orderNumber: data.orderNumber, totalLkr: data.totalLkr });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <Link href="/cart" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
          <ArrowLeft size={14} /> Back to cart
        </Link>

        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Checkout</h1>

        {confirmedOrder ? (
          <div className="glass-card mt-10 rounded-[2rem] p-10 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={48} />
            <h2 className="mt-4 text-2xl font-black text-white">Order received!</h2>
            <p className="mt-2 text-sm text-slate-300">
              Order reference: <span className="font-bold text-blue-300">{confirmedOrder.orderNumber}</span>
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Total: {formatLkr(confirmedOrder.totalLkr)}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/account" className="rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white hover:bg-blue-500">
                View my orders
              </Link>
              <Link href="/shop" className="rounded-full border border-white/15 px-6 py-3 text-xs font-semibold text-slate-200 hover:bg-white/5">
                Continue shopping
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card mt-10 rounded-3xl p-10 text-center">
            <p className="text-slate-300">Your cart is empty.</p>
            <Link href="/shop" className="mt-5 inline-block rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white">
              Browse products
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-9 grid gap-8 lg:grid-cols-[1.35fr_.85fr] lg:items-start">
            <div className="space-y-6">
              <section className="glass-card rounded-3xl p-6 sm:p-7">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Truck size={18} className="text-blue-400" /> Delivery details (Sri Lanka)
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Recipient name *</span>
                    <input
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Phone number *</span>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07X XXX XXXX"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Address line 1 *</span>
                    <input
                      required
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Address line 2 (optional)</span>
                    <input
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">City *</span>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">District *</span>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    >
                      {SRI_LANKA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Postal code</span>
                    <input
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-300">Order note</span>
                    <input
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Landmark or delivery note"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                </div>
              </section>

              <section className="glass-card rounded-3xl p-6 sm:p-7">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <CreditCard size={18} className="text-blue-400" /> Payment method
                </h2>
                <div className="mt-4 space-y-3">
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/12 bg-white/[0.02] p-4">
                    <div>
                      <p className="text-sm font-bold text-white">Cash on Delivery (COD)</p>
                      <p className="text-xs text-slate-400">Pay when your device arrives safely.</p>
                    </div>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentProvider === "cash_on_delivery"}
                      onChange={() => setPaymentProvider("cash_on_delivery")}
                    />
                  </label>
                  <label className="flex cursor-not-allowed items-center justify-between rounded-2xl border border-white/8 bg-white/[0.01] p-4 opacity-60">
                    <div>
                      <p className="text-sm font-bold text-white">PayHere (Cards / LankaQR)</p>
                      <p className="text-xs text-slate-400">Webhook ready — merchant keys pending.</p>
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold">Soon</span>
                  </label>
                  <label className="flex cursor-not-allowed items-center justify-between rounded-2xl border border-white/8 bg-white/[0.01] p-4 opacity-60">
                    <div>
                      <p className="text-sm font-bold text-white">OnePay</p>
                      <p className="text-xs text-slate-400">Merchant onboarding pending.</p>
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold">Soon</span>
                  </label>
                </div>
              </section>
            </div>

            <aside className="glass-card rounded-3xl p-6">
              <h2 className="text-lg font-bold text-white">Order summary</h2>
              <div className="mt-4 space-y-3 border-b border-white/10 pb-4 text-xs text-slate-300">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3">
                    <span className="truncate">{item.name} × {item.quantity}</span>
                    <span className="font-semibold text-white">{formatLkr(item.priceLkr * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 border-b border-white/10 pb-4 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span>{formatLkr(subtotalLkr)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Delivery ({district})</span>
                  <span>{formatLkr(deliveryFee)}</span>
                </div>
              </div>
              <div className="mt-4 flex justify-between text-lg font-black text-white">
                <span>Total</span>
                <span>{formatLkr(totalLkr)}</span>
              </div>

              {errorMsg && (
                <div className="dash-banner-in mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  <p>{errorMsg}</p>
                  {authRequired && (
                    <Link
                      href="/login?next=/checkout"
                      className="mt-2 inline-block rounded-full bg-blue-600 px-4 py-1.5 text-[11px] font-bold text-white transition hover:bg-blue-500"
                    >
                      Sign in to continue →
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                <Lock size={15} />
                {submitting ? "Placing order..." : "Place order"}
              </button>
            </aside>
          </form>
        )}
      </div>
      <Footer />
    </main>
  );
}
