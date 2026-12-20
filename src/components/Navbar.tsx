"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Globe, Menu, Search, Smartphone, X } from "lucide-react";
import { Lang, useLanguage } from "./LanguageProvider";

const langOptions: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "si", label: "සිං" },
  { code: "ta", label: "தமி" }
];

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
        <header
          className={`floating-nav mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full px-4 transition-all duration-300 sm:px-6 ${
            scrolled ? "border-blue-400/25 bg-[#060b16]/85 shadow-[0_20px_50px_rgba(0,0,0,0.65)]" : ""
          }`}
        >
          <a href="#" className="flex items-center gap-2.5" aria-label="Cell Mart Pro home">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-400/10 text-blue-300 ring-1 ring-blue-400/40">
              <Smartphone size={18} />
            </span>
            <span className="text-sm font-black tracking-tight sm:text-base">
              CELL MART <span className="text-blue-400">PRO</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
            <a className="transition hover:text-white" href="#featured">{t.nav.featured}</a>
            <a className="transition hover:text-white" href="#categories">{t.nav.categories}</a>
            <a className="transition hover:text-white" href="#why-us">{t.nav.whyUs}</a>
            <a className="transition hover:text-white" href="#shop">{t.nav.shop}</a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Compact EN / SI / TA switcher */}
            <div className="hidden items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5 sm:flex" aria-label="Language switcher">
              <Globe size={13} className="ml-2 mr-1 text-slate-400" />
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    lang === opt.code
                      ? "bg-blue-500 text-white shadow-sm shadow-blue-500/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-slate-300 transition hover:border-blue-400/60 hover:text-white"
              aria-label="Search"
            >
              <Search size={16} />
            </button>

            <a
              href="#shop"
              className="hidden items-center rounded-full bg-blue-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-400 sm:inline-flex"
            >
              {t.nav.explore}
              <ArrowUpRight className="ml-1.5" size={14} />
            </a>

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

        {/* Quick Search Dropdown */}
        {searchOpen && (
          <div className="floating-nav mx-auto mt-2 max-w-xl rounded-2xl p-3 animate-fade-up">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5">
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
                type="button"
                onClick={() => {
                  setQuery("");
                  setSearchOpen(false);
                }}
                className="text-slate-400 hover:text-white"
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-slate-400">
              Live Supabase product search connects in the next phase.
            </p>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="floating-nav mx-auto mt-2 max-w-6xl rounded-3xl p-5 md:hidden animate-fade-up">
            <div className="flex flex-col gap-1 text-sm font-semibold text-slate-200">
              <a onClick={() => setMobileOpen(false)} href="#featured" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.featured}</a>
              <a onClick={() => setMobileOpen(false)} href="#categories" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.categories}</a>
              <a onClick={() => setMobileOpen(false)} href="#why-us" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.whyUs}</a>
              <a onClick={() => setMobileOpen(false)} href="#shop" className="rounded-xl px-3 py-2.5 hover:bg-white/5">{t.nav.shop}</a>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-0.5">
                {langOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      lang === opt.code ? "bg-blue-500 text-white" : "text-slate-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <a
                onClick={() => setMobileOpen(false)}
                href="#shop"
                className="inline-flex items-center rounded-full bg-blue-500 px-4 py-2 text-xs font-bold text-white"
              >
                {t.nav.explore}
                <ArrowUpRight className="ml-1.5" size={14} />
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
