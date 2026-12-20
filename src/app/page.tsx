"use client";

import {
  ArrowUpRight,
  CreditCard,
  Headphones,
  ShieldCheck,
  Smartphone,
  Tablet,
  Truck,
  Watch,
  Zap
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { HeroShowcase } from "@/components/HeroShowcase";
import { useLanguage } from "@/components/LanguageProvider";

const categoryIcons = [Smartphone, Tablet, Watch, Headphones];
const highlightIcons = [ShieldCheck, Truck, Headphones];

const featuredPreview = [
  { tag: "Flagship", name: "Next-Gen Pro Series", spec: "256GB • 5G • Titanium", icon: Smartphone },
  { tag: "Tablet", name: "Ultra Slim Tab", spec: "120Hz OLED • Wi-Fi + 5G", icon: Tablet },
  { tag: "Wearable", name: "Series X Smart Watch", spec: "GPS • Health Tracking", icon: Watch },
  { tag: "Power", name: "Fast Charge Kit", spec: "65W GaN • Braided USB-C", icon: Zap }
];

export default function Home() {
  const { t } = useLanguage();

  return (
    <main className="page-shell overflow-hidden">
      <Navbar />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <HeroShowcase />

        {/* Trust Highlights */}
        <section
          id="why-us"
          className="grid gap-3 rounded-3xl border border-white/10 bg-white/[0.015] p-4 sm:p-5 md:grid-cols-3"
        >
          {t.highlights.map(({ title, copy }, idx) => {
            const Icon = highlightIcons[idx] ?? ShieldCheck;
            return (
              <div key={title} className="flex items-center gap-4 rounded-2xl px-3 py-2.5 transition hover:bg-white/[0.03]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/12 text-blue-300 ring-1 ring-blue-400/20">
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
            {t.categories.map((name, index) => {
              const Icon = categoryIcons[index] ?? Smartphone;
              return (
                <a
                  href="#featured"
                  key={name}
                  className="group glass-card glass-card-hover rounded-3xl p-5"
                >
                  <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/18 via-blue-900/15 to-cyan-400/8">
                    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-blue-500/20 blur-2xl transition group-hover:scale-125" />
                    <Icon
                      className="relative text-blue-300 transition duration-300 group-hover:scale-110 group-hover:text-cyan-200"
                      size={42}
                    />
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-base font-bold text-white">{name}</span>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-slate-400 transition group-hover:border-blue-400/50 group-hover:bg-blue-500/15 group-hover:text-blue-300">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Featured Preview Grid */}
        <section id="featured" className="pb-20 sm:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">
                {t.sections.featEyebrow}
              </p>
              <h2 className="mt-2.5 text-3xl font-black tracking-tight sm:text-4xl">
                {t.sections.featTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-400">{t.sections.featSub}</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-200">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              {t.sections.featNote}
            </span>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPreview.map(({ tag, name, spec, icon: Icon }) => (
              <div key={name} className="glass-card glass-card-hover flex flex-col rounded-3xl p-5">
                <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-br from-[#0e2040] via-[#091224] to-[#050911]">
                  <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    {tag}
                  </span>
                  <div className="grid h-20 w-20 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300 shadow-[0_0_30px_rgba(37,133,255,0.22)]">
                    <Icon size={36} />
                  </div>
                </div>
                <h3 className="mt-5 text-base font-bold text-white">{name}</h3>
                <p className="mt-1 text-xs text-slate-400">{spec}</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs font-semibold text-slate-400">LKR • Live sync soon</span>
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-[11px] font-bold text-blue-300">
                    Preview
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Store Status & Payments Banner */}
        <section
          id="shop"
          className="relative mb-20 overflow-hidden rounded-[2.2rem] border border-blue-400/25 bg-gradient-to-br from-blue-600/20 via-[#0b1830] to-cyan-500/10 p-8 sm:p-12"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/25 blur-[90px]" />
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">
                {t.sections.storeEyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                {t.sections.storeTitle}
              </h2>
              <p className="mt-4 leading-7 text-slate-300">{t.sections.storeCopy}</p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-blue-300/25 bg-blue-400/10 px-4 py-2 text-xs font-semibold text-blue-200">
                {t.sections.storeBadge}
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              </span>
            </div>

            <div className="glass-card rounded-2xl p-5 lg:min-w-[260px]">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <CreditCard size={14} className="text-blue-400" />
                {t.sections.paymentLabel}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-xl border border-blue-400/25 bg-blue-500/10 px-3.5 py-2 text-xs font-bold text-white">
                  PayHere
                </span>
                <span className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-white">
                  OnePay
                </span>
                <span className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200">
                  COD
                </span>
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Cell Mart Pro. All rights reserved.</p>
          <p>{t.sections.footerRight}</p>
        </footer>
      </div>
    </main>
  );
}
