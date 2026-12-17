import Link from "next/link";
import { ArrowLeft, ArrowUpRight, PackageSearch } from "lucide-react";
import ProductGrid from "@/components/product-grid";
import CartLink from "@/components/cart-link";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Shop Phones & Tech | Cell Mart Pro",
  description: "Browse smartphones, tablets and accessories at Cell Mart Pro Sri Lanka.",
};

export default async function ProductsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, brand, price_lkr, description_en, product_images(image_url, alt_text)")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  const products = data ?? [];

  return (
    <main className="page-shell min-h-screen px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex min-h-20 items-center justify-between border-b border-white/10">
          <Link href="/" className="text-sm font-black tracking-tight text-white">CELL MART <span className="text-blue-400">PRO</span></Link>
          <div className="flex items-center gap-2"><CartLink /><Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"><ArrowLeft size={15} /> Back home</Link></div>
        </header>

        <section className="py-12 sm:py-16">
          <p className="text-[10px] font-bold uppercase tracking-[.25em] text-blue-300 sm:text-xs">The Cell Mart Pro collection</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">Shop all products</h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">Explore our available devices and accessories. Product prices are shown in Sri Lankan Rupees.</p>
            </div>
            <span className="hidden items-center gap-2 text-xs font-semibold text-slate-400 sm:inline-flex">Browse the collection <ArrowUpRight size={15} /></span>
          </div>
        </section>

        {error ? (
          <div className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-6 text-sm text-amber-100">
            The product catalogue could not be loaded. Please check the Supabase connection and product table permissions.
          </div>
        ) : products.length ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[.02] px-5 py-16 text-center">
            <PackageSearch className="mx-auto text-blue-300" size={36} />
            <h2 className="mt-4 text-xl font-bold text-white">The catalogue is being prepared</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">There are no active products yet. Once products are added and marked active in the store database, they will appear here automatically.</p>
            <Link href="/" className="mt-6 inline-flex rounded-full bg-blue-500 px-5 py-3 text-xs font-bold text-white hover:bg-blue-400">Return to homepage</Link>
          </div>
        )}
      </div>
    </main>
  );
}
