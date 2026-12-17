"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";

const formatLkr = (amount: number) =>
  new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 }).format(amount);

export default function CartPage() {
  const { items, ready, removeItem, setQuantity } = useCart();
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  if (!ready) {
    return <div className="py-24 text-center text-sm text-slate-400">Loading your cart…</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <section>
        {items.length ? (
          <div className="space-y-3">
            {items.map((item) => (
              <article key={item.id} className="flex gap-4 rounded-2xl border border-white/10 bg-[#0c1525] p-3 sm:gap-5 sm:p-5">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/[.04] p-2 sm:h-28 sm:w-28">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                  ) : <ShoppingBag className="text-blue-200" size={30} />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="line-clamp-2 text-sm font-bold text-white hover:text-blue-200 sm:text-base">{item.name}</Link>
                  <p className="mt-2 text-sm font-bold text-cyan-200">{formatLkr(item.price)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-lg border border-white/10">
                      <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} className="p-2 text-slate-300 disabled:opacity-30"><Minus size={14} /></button>
                      <span className="min-w-8 text-center text-xs font-bold text-white">{item.quantity}</span>
                      <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= 20} className="p-2 text-slate-300 disabled:opacity-30"><Plus size={14} /></button>
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-300"><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
                <p className="hidden whitespace-nowrap text-sm font-bold text-white sm:block">{formatLkr(item.price * item.quantity)}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[.02] px-5 py-16 text-center">
            <ShoppingBag className="mx-auto text-blue-300" size={36} />
            <h2 className="mt-4 text-xl font-bold text-white">Your cart is empty</h2>
            <p className="mt-2 text-sm text-slate-400">Browse the catalogue and add products you like.</p>
            <Link href="/products" className="mt-6 inline-flex rounded-full bg-blue-500 px-5 py-3 text-xs font-bold text-white hover:bg-blue-400">Browse products</Link>
          </div>
        )}
      </section>

      <aside className="h-fit rounded-2xl border border-white/10 bg-[#0c1525] p-5 sm:p-6">
        <h2 className="text-lg font-black text-white">Order summary</h2>
        <div className="mt-5 flex justify-between text-sm text-slate-400"><span>Subtotal</span><span className="font-semibold text-white">{formatLkr(subtotal)}</span></div>
        <div className="mt-3 flex justify-between text-sm text-slate-400"><span>Delivery</span><span className="text-xs">Calculated at checkout</span></div>
        <div className="my-5 border-t border-white/10" />
        <div className="flex justify-between text-sm font-bold text-white"><span>Subtotal</span><span className="text-cyan-200">{formatLkr(subtotal)}</span></div>
        <p className="mt-4 text-xs leading-6 text-slate-500">Final delivery charges and stock are confirmed by the secure checkout service. Your cart is saved on this device.</p>
        <Link href="/checkout" aria-disabled={items.length === 0} className={"mt-6 block w-full rounded-full px-5 py-3.5 text-center text-sm font-bold " + (items.length ? "bg-blue-500 text-white hover:bg-blue-400" : "pointer-events-none bg-slate-700 text-slate-300")}>Continue to checkout</Link>
        <Link href="/products" className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 hover:text-white"><ArrowLeft size={14} /> Continue shopping</Link>
      </aside>
    </div>
  );
}
