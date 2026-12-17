import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CartPage from "@/components/cart-page";

export const metadata = {
  title: "Shopping Cart | Cell Mart Pro",
  description: "Review your Cell Mart Pro shopping cart.",
};

export default function CartRoute() {
  return (
    <main className="page-shell min-h-screen px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex min-h-20 items-center justify-between border-b border-white/10">
          <Link href="/" className="text-sm font-black tracking-tight text-white">CELL MART <span className="text-blue-400">PRO</span></Link>
          <Link href="/products" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"><ArrowLeft size={15} /> Continue shopping</Link>
        </header>
        <section className="py-10 sm:py-14">
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-blue-300">Your selection</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">Shopping cart</h1>
        </section>
        <CartPage />
      </div>
    </main>
  );
}
