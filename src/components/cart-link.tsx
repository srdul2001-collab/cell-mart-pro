"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export default function CartLink() {
  const { itemCount, ready } = useCart();
  return (
    <Link href="/cart" aria-label={`Shopping cart, ${itemCount} items`} className="relative inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:border-blue-300/40 hover:bg-white/5">
      <ShoppingBag size={16} />
      <span className="hidden sm:inline">Cart</span>
      {ready && itemCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-blue-500 px-1 text-[10px] font-black text-white">{itemCount > 99 ? "99+" : itemCount}</span>}
    </Link>
  );
}
