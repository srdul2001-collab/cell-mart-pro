"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Smartphone } from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  price_lkr: number;
  description_en: string | null;
  product_images: { image_url: string; alt_text: string | null }[] | null;
};

const formatLkr = (amount: number) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ProductGrid({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = products.filter((product) =>
      [product.name, product.brand ?? "", product.description_en ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );

    if (sort === "price-low") return [...filtered].sort((a, b) => a.price_lkr - b.price_lkr);
    if (sort === "price-high") return [...filtered].sort((a, b) => b.price_lkr - a.price_lkr);
    return filtered;
  }, [products, query, sort]);

  return (
    <>
      <div className="glass mb-7 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center sm:p-4">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3">
          <Search size={18} className="shrink-0 text-blue-300" />
          <span className="sr-only">Search products</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search phones, brands and accessories..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-slate-300">
          <SlidersHorizontal size={16} className="text-blue-300" />
          <span className="sr-only">Sort products</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="min-w-36 bg-transparent outline-none"
          >
            <option value="featured" className="bg-slate-900">Recommended</option>
            <option value="price-low" className="bg-slate-900">Price: low to high</option>
            <option value="price-high" className="bg-slate-900">Price: high to low</option>
          </select>
        </label>
      </div>

      <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
        <span>{visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"}</span>
        {query && <button onClick={() => setQuery("")} className="text-blue-300 hover:text-white">Clear search</button>}
      </div>

      {visibleProducts.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => {
            const image = product.product_images?.[0];
            return (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0c1525] transition hover:-translate-y-1 hover:border-blue-400/40 hover:bg-[#101f35] sm:rounded-3xl"
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,rgba(48,119,214,.24),rgba(10,20,36,.9)_72%)] p-5">
                  {image?.image_url ? (
                    // Product images are managed by the store and may use an external storage host.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image.image_url} alt={image.alt_text || product.name} className="h-full w-full object-contain transition duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <Smartphone size={58} strokeWidth={1.1} className="text-blue-200/70" />
                  )}
                </div>
                <div className="p-3 sm:p-5">
                  {product.brand && <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{product.brand}</p>}
                  <h2 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold text-white sm:text-base">{product.name}</h2>
                  <p className="mt-3 text-sm font-black text-cyan-200 sm:text-base">{formatLkr(Number(product.price_lkr))}</p>
                  <span className="mt-4 inline-flex text-xs font-semibold text-slate-400 transition group-hover:text-white">View details <span aria-hidden="true" className="ml-1">→</span></span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-white/15 bg-white/[.02] px-5 py-16 text-center">
          <Search className="mx-auto text-slate-500" size={30} />
          <h2 className="mt-4 text-lg font-bold text-white">No matching products</h2>
          <p className="mt-2 text-sm text-slate-400">Try another product name or brand.</p>
        </div>
      )}
    </>
  );
}
