"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Menu, Search, ShoppingBag, Smartphone, User, X } from "lucide-react";
import { Lang, useLanguage } from "./LanguageProvider";
import { useCart } from "./CartProvider";

const langOptions: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "si", label: "සිං" },
  { code: "ta", label: "தமி" }
];

export function Navbar() {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <header
        className={`floating-nav mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full px-4 transition-all duration-300 sm:px-6 ${
          scrolled ? "bg-[#050a14]/90 shadow-[0_22px_55px_rgba(0,0,0,0.72)]" : ""
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="Cell Mart Pro home">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/20 text-blue-300 ring-1 ring-white/15">
            <Smartphone size={18} />
          </span>
          <span className="text-sm font-black tracking-tight sm:text-base">
            CELL MART <span className="text-blue-400">PRO</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          <Link className="transition hover:text-white" href="/shop">{t.nav.shop}</Link>
          <Link className="transition hover:text-white" href="/#categories">{t.nav.categories}</Link>
          <Link className="transition hover:text-white" href="/#featured">{t.nav.featured}</Link>
          <Link className="transition hover:text-white" href="/account">{t.nav.account}</Link>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 sm:flex" aria-label="Language switcher">
            <Globe size={13} className="ml-2 mr-1 text-slate-400" />
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  lang === opt.code ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Search products"
          >
            <Search size={16} />
          </button>

          <Link
            href="/cart"
            className="relative grid h-9 w-9 place-items-center rounded-full border border-white/12 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={16} />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-blue-500 px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="hidden h-9 items-center gap-1.5 rounded-full bg-blue-600 px-4 text-xs font-bold text-white transition hover:bg-blue-500 sm:inline-flex"
          >
            <User size={14} />
            <span>{t.nav.account}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-slate-200 md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {searchOpen && (
        <form onSubmit={handleSearch} className="floating-nav mx-auto mt-2 max-w-xl rounded-2xl p-2.5 animate-fade-up">
          <div className="flex items-center gap-3 rounded-xl bg-black/45 px-3.5 py-2.5">
            <Search size={16} className="text-blue-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
            >
              Go
            </button>
          </div>
        </form>
      )}

      {mobileOpen && (
        <div className="floating-nav mx-auto mt-2 max-w-6xl rounded-3xl p-5 md:hidden animate-fade-up">
          <div className="flex flex-col gap-1 text-sm font-semibold text-slate-200">
            <Link onClick={() => setMobileOpen(false)} href="/shop" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.shop}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/#categories" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.categories}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/cart" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.cart} ({count})</Link>
            <Link onClick={() => setMobileOpen(false)} href="/account" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.account}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/admin" className="rounded-xl px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white">Admin</Link>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-0.5">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    lang === opt.code ? "bg-blue-600 text-white" : "text-slate-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link
              onClick={() => setMobileOpen(false)}
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white"
            >
              <User size={14} /> Sign in
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
