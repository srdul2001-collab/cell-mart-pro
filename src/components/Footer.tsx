"use client";

import Link from "next/link";
import { Smartphone } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-white/10 py-10 text-xs text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 sm:flex-row sm:px-8">
        <Link href="/" className="flex items-center gap-2 text-white">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-blue-500/20 text-blue-300">
            <Smartphone size={14} />
          </span>
          <span className="font-black tracking-tight">
            CELL MART <span className="text-blue-400">PRO</span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/shop" className="transition hover:text-white">{t.nav.shop}</Link>
          <Link href="/cart" className="transition hover:text-white">{t.nav.cart}</Link>
          <Link href="/account" className="transition hover:text-white">{t.nav.account}</Link>
          <Link href="/admin" className="transition hover:text-white">Admin</Link>
        </div>
        <p className="text-slate-500">
          © {new Date().getFullYear()} Cell Mart Pro. {t.sections.footerRight}
        </p>
      </div>
    </footer>
  );
}
