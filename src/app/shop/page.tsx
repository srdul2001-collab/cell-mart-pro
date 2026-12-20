"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Search, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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

type SortMode = "featured" | "price-asc" | "price-desc";

function ShopContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCat = searchParams.get("category") ?? "all";

  const { lang, t } = useLanguage();
  const { addItem } = useCart();

  const [products, setProducts] = useState<CatalogProduct[]>(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState<CatalogCategory[]>(FALLBACK_CATEGORIES);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCat);
  const [sort, setSort] = useState<SortMode>("featured");
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setCategory(initialCat);
  }, [initialCat]);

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = category === "all" || p.categorySlug === category;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.specs.some((s) => s.toLowerCase().includes(q));
      return matchCat && matchQ;
    });

    if (sort === "price-asc") return [...list].sort((a, b) => a.priceLkr - b.priceLkr);
    if (sort === "price-desc") return [...list].sort((a, b) => b.priceLkr - a.priceLkr);
    return list;
  }, [products, query, category, sort]);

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
    <div className="mx-auto max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
            Cell Mart Pro
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            {t.nav.shop}
          </h1>
        </div>
        <p className="text-sm text-slate-400">{filtered.length} products</p>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              category === "all"
                ? "bg-blue-600 text-white"
                : "border border-white/12 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
            }`}
          >
            {t.common.all}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === cat.slug
                  ? "bg-blue-600 text-white"
                  : "border border-white/12 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              {cat.name[lang]}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2">
            <Search size={15} className="text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none sm:w-52"
            />
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs text-slate-300">
            <SlidersHorizontal size={14} className="text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="bg-transparent font-semibold text-white focus:outline-none"
              aria-label="Sort products"
            >
              <option value="featured" className="bg-[#081020]">Featured</option>
              <option value="price-asc" className="bg-[#081020]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#081020]">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card dash-card-in mt-12 rounded-3xl p-12 text-center">
          <p className="text-lg font-bold text-white">No matching devices found.</p>
          <p className="mt-2 text-sm text-slate-400">Try clearing your search or switching categories.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-6 rounded-full bg-blue-600 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => {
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
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span>{product.brand}</span>
                    <span className={product.stock > 0 ? "text-emerald-400" : "text-rose-400"}>
                      {product.stock > 0 ? t.common.inStock : t.common.outOfStock}
                    </span>
                  </div>
                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-2 text-base font-bold text-white transition hover:text-blue-300"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-400">
                    {product.description[lang]}
                  </p>
                  <div className="mt-auto pt-5">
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
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-blue-600 text-white hover:bg-blue-500"
                      }`}
                    >
                      {isAdded ? <Check size={15} /> : <ShoppingBag size={15} />}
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
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <Suspense fallback={<div className="mx-auto max-w-7xl px-8 pt-36 text-sm text-slate-400">Loading catalog...</div>}>
        <ShopContent />
      </Suspense>
      <Footer />
    </main>
  );
}
