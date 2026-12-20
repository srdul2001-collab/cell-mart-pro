"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CreditCard,
  Headphones,
  ShieldCheck,
  ShoppingBag,
  Truck
} from "lucide-react";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroShowcase } from "@/components/HeroShowcase";
import { useLanguage } from "@/components/LanguageProvider";
import { useCart } from "@/components/CartProvider";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  formatLkr,
  type CatalogCategory,
  type CatalogProduct
} from "@/lib/catalog";
import { fetchCatalog } from "@/lib/supabase/catalog";

const highlightIcons = [ShieldCheck, Truck, Headphones];

export default function Home() {
  const { lang, t } = useLanguage();
  const { addItem } = useCart();
  const [products, setProducts] = useState<CatalogProduct[]>(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState<CatalogCategory[]>(FALLBACK_CATEGORIES);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCatalog().then((res) => {
      if (!active) return;
      setProducts(res.products);
      setCategories(res.categories);
    });
    return () => {
      active = false;
    };
  }, []);

  function handleAdd(product: CatalogProduct) {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      priceLkr: product.priceLkr,
      imageUrl: product.imageUrl
    });
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((curr) => (curr === product.id ? null : curr)), 1200);
  }

  return (
    <main className="page-shell overflow-hidden">
      <Navbar />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <HeroShowcase />

        {/* Trust Highlights */}
        <section className="grid gap-3 rounded-3xl border border-white/10 bg-white/[0.02] p-4 sm:p-5 md:grid-cols-3">
          {t.highlights.map(({ title, copy }, idx) => {
            const Icon = highlightIcons[idx] ?? ShieldCheck;
            return (
              <div key={title} className="flex items-center gap-4 rounded-2xl px-3 py-2.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/15 text-blue-300">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{copy}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Categories */}
        <section id="categories" className="py-20 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-400">
                {t.sections.catEyebrow}
              </p>
              <h2 className="mt-2.5 text-3xl font-black tracking-tight sm:text-4xl">
                {t.sections.catTitle}
              </h2>
            </div>
            <span className="text-sm text-slate-400">{t.sections.catSub}</span>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                href={`/shop?category=${cat.slug}`}
                key={cat.slug}
                className="group glass-card glass-card-hover overflow-hidden rounded-3xl"
              >
                <div className="overflow-hidden bg-[#060c18]">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name[lang]}
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-5">
                  <span className="text-base font-bold text-white">{cat.name[lang]}</span>
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-slate-400 transition group-hover:bg-blue-600 group-hover:text-white">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section id="featured" className="pb-20 sm:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-400">
                {t.sections.featEyebrow}
              </p>
              <h2 className="mt-2.5 text-3xl font-black tracking-tight sm:text-4xl">
                {t.sections.featTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-400">{t.sections.featSub}</p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-bold text-blue-400 transition hover:text-blue-300"
            >
              {t.sections.viewAll} <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => {
              const isAdded = addedId === product.id;
              return (
                <article key={product.id} className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl">
                  <Link href={`/products/${product.slug}`} className="block overflow-hidden bg-[#060c18]">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="aspect-square w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {product.brand}
                    </p>
                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-1.5 text-base font-bold text-white transition hover:text-blue-300"
                    >
                      {product.name}
                    </Link>
                    <div className="mt-auto pt-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-white">{formatLkr(product.priceLkr)}</span>
                        {product.compareAtPriceLkr && (
                          <span className="text-xs text-slate-500 line-through">
                            {formatLkr(product.compareAtPriceLkr)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => handleAdd(product)}
                        className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          isAdded ? "bg-emerald-600 text-white" : "bg-blue-600 text-white hover:bg-blue-500"
                        }`}
                      >
                        {isAdded ? <Check size={14} /> : <ShoppingBag size={14} />}
                        {product.stock <= 0
                          ? t.common.outOfStock
                          : isAdded
                            ? t.common.added
                            : t.common.addToCart}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Store Banner */}
        <section className="relative mb-20 overflow-hidden rounded-[2.2rem] border border-white/10 bg-gradient-to-br from-blue-600/20 via-[#0a162c] to-[#050a14] p-8 sm:p-12">
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">
                {t.sections.storeEyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {t.sections.storeTitle}
              </h2>
              <p className="mt-4 leading-7 text-slate-300">{t.sections.storeCopy}</p>
              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-500"
              >
                {t.sections.storeCta} <ArrowRight size={14} />
              </Link>
            </div>

            <div className="glass-card rounded-2xl p-5 lg:min-w-[260px]">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <CreditCard size={14} className="text-blue-400" />
                {t.sections.paymentLabel}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-xl bg-white/[0.06] px-3.5 py-2 text-xs font-bold text-white">PayHere</span>
                <span className="rounded-xl bg-white/[0.06] px-3.5 py-2 text-xs font-bold text-white">OnePay</span>
                <span className="rounded-xl bg-white/[0.06] px-3.5 py-2 text-xs font-bold text-slate-200">COD</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
