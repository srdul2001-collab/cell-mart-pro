"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/components/CartProvider";
import { formatLkr } from "@/lib/catalog";
import { DELIVERY_FEE_COLOMBO_LKR, DELIVERY_FEE_OUTSTATION_LKR } from "@/lib/delivery";

export default function CartPage() {
  const { items, subtotalLkr, updateQty, removeItem, clearCart } = useCart();
  const estimatedTotalLkr = items.length > 0 ? subtotalLkr + DELIVERY_FEE_COLOMBO_LKR : 0;

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Checkout</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Your cart</h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-slate-400 transition hover:text-red-400"
            >
              Clear cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="glass-card mt-10 rounded-3xl p-12 text-center">
            <ShoppingBag className="mx-auto text-slate-500" size={40} />
            <h2 className="mt-4 text-xl font-bold text-white">Your cart is empty</h2>
            <p className="mt-2 text-sm text-slate-400">Explore our smartphones, tablets, watches, and accessories.</p>
            <Link
              href="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              Browse shop <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="mt-9 grid gap-8 lg:grid-cols-[1.4fr_.8fr] lg:items-start">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="glass-card flex items-center gap-4 rounded-3xl p-4 sm:gap-5 sm:p-5">
                  <Link href={`/products/${item.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#070d1a] sm:h-24 sm:w-24">
                    <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} className="block truncate text-sm font-bold text-white sm:text-base">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm font-semibold text-blue-300">{formatLkr(item.priceLkr)}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-slate-200 hover:bg-white/10"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={item.quantity >= 20}
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-4">
                    <span className="text-sm font-black text-white sm:text-base">
                      {formatLkr(item.priceLkr * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-slate-500 transition hover:text-red-400"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="glass-card rounded-3xl p-6">
              <h2 className="text-lg font-bold text-white">Order summary</h2>
              <div className="mt-5 space-y-3 border-b border-white/10 pb-5 text-sm">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span>{formatLkr(subtotalLkr)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Islandwide delivery</span>
                  <span>{formatLkr(DELIVERY_FEE_COLOMBO_LKR)} – {formatLkr(DELIVERY_FEE_OUTSTATION_LKR)}</span>
                </div>
              </div>
              <div className="mt-5 flex justify-between text-lg font-black text-white">
                <span>Est. Total</span>
                <span>{formatLkr(estimatedTotalLkr)}</span>
              </div>
              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
              >
                Continue to checkout <ArrowRight size={16} />
              </Link>
              <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
                Cash on Delivery available islandwide. Final delivery fee is calculated by district at checkout.
              </p>
            </aside>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
