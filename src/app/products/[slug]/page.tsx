"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, MessageCircle, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { useCart } from "@/components/CartProvider";
import { buildWhatsAppOrderUrl } from "@/components/WhatsAppButton";
import { FALLBACK_PRODUCTS, formatLkr, type CatalogProduct } from "@/lib/catalog";
import { fetchProductBySlug } from "@/lib/supabase/catalog";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState<boolean>(
    () => !FALLBACK_PRODUCTS.some((p) => p.slug === params.slug)
  );
  const [product, setProduct] = useState<CatalogProduct | undefined>(() =>
    FALLBACK_PRODUCTS.find((p) => p.slug === params.slug)
  );

  useEffect(() => {
    let active = true;
    fetchProductBySlug(params.slug)
      .then((found) => {
        if (active && found) setProduct(found);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.slug]);

  if (loading) {
    return (
      <main className="page-shell min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
          <div className="dash-skeleton h-4 w-28 rounded-full" />
          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
            <div className="dash-skeleton aspect-square w-full rounded-[2rem]" />
            <div className="space-y-4 pt-2">
              <div className="dash-skeleton h-3 w-36 rounded-full" />
              <div className="dash-skeleton h-10 w-3/4 rounded-xl" />
              <div className="dash-skeleton h-8 w-44 rounded-xl" />
              <div className="dash-skeleton h-20 w-full rounded-2xl" />
              <div className="dash-skeleton h-14 w-full rounded-full" />
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="page-shell min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-4xl px-5 pb-20 pt-36 text-center">
          <h1 className="text-3xl font-black">Product not found</h1>
          <Link href="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white">
            <ArrowLeft size={16} /> Back to shop
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  const inStock = product.stock > 0;
  const whatsappOrderUrl = buildWhatsAppOrderUrl(product.name, product.priceLkr);

  function handleAdd() {
    if (!product || product.stock <= 0) return;
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      priceLkr: product.priceLkr,
      imageUrl: product.imageUrl
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <Link href="/shop" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white">
          <ArrowLeft size={14} /> Back to {t.nav.shop}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#070d1a]">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              {product.brand} • {product.categoryName}
            </p>
            <h1 className="mt-2.5 text-3xl font-black tracking-tight sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-black text-white">{formatLkr(product.priceLkr)}</span>
              {product.compareAtPriceLkr && (
                <span className="text-base text-slate-500 line-through">
                  {formatLkr(product.compareAtPriceLkr)}
                </span>
              )}
            </div>

            <p className={`mt-2 text-xs font-semibold ${inStock ? "text-emerald-400" : "text-rose-400"}`}>
              {inStock ? `${t.common.inStock} (${product.stock} available)` : t.common.outOfStock}
            </p>

            <p className="mt-6 text-base leading-7 text-slate-300">
              {product.description[lang]}
            </p>

            <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200">
                  <Check size={14} className="text-blue-400" />
                  {spec}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={!inStock}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  added ? "bg-emerald-600" : "bg-blue-600 hover:bg-blue-500"
                }`}
              >
                {added ? <Check size={17} /> : <ShoppingBag size={17} />}
                {!inStock ? t.common.outOfStock : added ? t.common.added : t.common.addToCart}
              </button>
              <Link
                href="/cart"
                className="inline-flex items-center justify-center rounded-full border border-white/15 px-7 py-4 text-sm font-semibold text-slate-200 transition hover:bg-white/5"
              >
                {t.nav.cart}
              </Link>
              {whatsappOrderUrl && (
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-6 py-3.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <MessageCircle size={16} /> Order / Inquire on WhatsApp
                </a>
              )}
            </div>

            <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <Truck size={18} className="text-blue-400" />
                <span>Islandwide delivery (25 districts)</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <ShieldCheck size={18} className="text-blue-400" />
                <span>Verified Cell Mart Pro warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
