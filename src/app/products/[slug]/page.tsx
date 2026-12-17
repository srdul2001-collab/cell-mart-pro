import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AddToCartButton from "@/components/add-to-cart-button";
import CartLink from "@/components/cart-link";

const formatLkr = (amount: number) =>
  new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 }).format(amount);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("name, description_en").eq("slug", slug).eq("is_active", true).maybeSingle();
  return {
    title: data ? `${data.name} | Cell Mart Pro` : "Product | Cell Mart Pro",
    description: data?.description_en || "Explore products at Cell Mart Pro Sri Lanka.",
  };
}

export default async function ProductDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: product, error } = await supabase
    .from("products")
    .select("id, name, slug, brand, price_lkr, compare_at_price_lkr, description_en, product_images(image_url, alt_text)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !product) notFound();
  const image = product.product_images?.[0];

  return (
    <main className="page-shell min-h-screen px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex min-h-20 items-center justify-between border-b border-white/10">
          <Link href="/" className="text-sm font-black tracking-tight text-white">CELL MART <span className="text-blue-400">PRO</span></Link>
          <div className="flex items-center gap-2"><CartLink /><Link href="/products" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"><ArrowLeft size={15} /> All products</Link></div>
        </header>

        <div className="grid gap-8 py-10 sm:py-16 lg:grid-cols-2 lg:gap-14">
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_50%_35%,rgba(48,119,214,.24),rgba(10,20,36,.9)_72%)] p-8">
            {image?.image_url ? (
              // Product images are managed by the store and may use an external storage host.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.image_url} alt={image.alt_text || product.name} className="h-full w-full object-contain" />
            ) : (
              <div className="text-center text-sm text-slate-400">Product image coming soon</div>
            )}
          </div>

          <section className="flex flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-blue-300">{product.brand || "Cell Mart Pro collection"}</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">{product.name}</h1>
            <p className="mt-5 text-2xl font-black text-cyan-200">{formatLkr(Number(product.price_lkr))}</p>
            {product.compare_at_price_lkr && Number(product.compare_at_price_lkr) > Number(product.price_lkr) && (
              <p className="mt-1 text-sm text-slate-500 line-through">{formatLkr(Number(product.compare_at_price_lkr))}</p>
            )}
            <p className="mt-7 whitespace-pre-line text-sm leading-7 text-slate-300">{product.description_en || "Contact Cell Mart Pro for more product information and availability."}</p>

            <div className="mt-8 grid gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <div className="flex items-center gap-3 text-xs text-slate-300"><ShieldCheck size={18} className="text-cyan-300" /> Secure order processing</div>
              <div className="flex items-center gap-3 text-xs text-slate-300"><Truck size={18} className="text-cyan-300" /> Islandwide delivery across Sri Lanka</div>
            </div>
            <AddToCartButton product={{ id: product.id, slug: product.slug, name: product.name, price: Number(product.price_lkr), image: image?.image_url ?? null }} />
            <Link href="/products" className="mt-4 inline-flex w-fit rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-blue-300/40 hover:bg-white/5">Continue shopping</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
