"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Truck } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function HeroShowcase() {
  const { t } = useLanguage();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  }

  return (
    <section className="grid min-h-[calc(100vh-1rem)] items-center gap-12 pb-16 pt-28 lg:grid-cols-[1.06fr_.94fr] lg:pb-20 lg:pt-32">
      <div className="relative z-10">
        <p className="animate-fade-up mb-5 text-xs font-bold uppercase tracking-[0.22em] text-blue-400">
          {t.hero.eyebrow}
        </p>

        <h1 className="animate-fade-up-delay-1 max-w-3xl text-[2.75rem] font-black leading-[1.06] tracking-[-0.04em] sm:text-6xl xl:text-[4.4rem]">
          {t.hero.titleStart} {t.hero.titleHighlight}
        </h1>

        <p className="animate-fade-up-delay-2 mt-6 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
          {t.hero.subtitle}
        </p>

        <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap gap-3.5">
          <Link
            href="/shop"
            className="inline-flex items-center rounded-full bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-[0_14px_38px_rgba(37,133,255,0.3)] transition hover:-translate-y-0.5 hover:bg-blue-500"
          >
            {t.hero.ctaPrimary}
            <ArrowRight className="ml-2.5" size={17} />
          </Link>
          <a
            href="#categories"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.03] px-7 py-4 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>

        <div className="animate-fade-up-delay-2 mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-2"><Check size={14} className="text-blue-400" /> {t.hero.trust1}</span>
          <span className="flex items-center gap-2"><Check size={14} className="text-blue-400" /> {t.hero.trust2}</span>
          <span className="flex items-center gap-2"><Check size={14} className="text-blue-400" /> {t.hero.trust3}</span>
        </div>
      </div>

      {/* Cinematic Real Studio Flagship Showcase */}
      <div
        className="relative mx-auto w-full max-w-[500px]"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        <div className="absolute -inset-6 rounded-[3rem] bg-blue-600/15 blur-[80px]" />

        <div
          className="relative overflow-hidden rounded-[2.4rem] border border-white/12 bg-[#040812] shadow-[0_32px_90px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-out"
          style={{ transform: `perspective(1100px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)` }}
        >
          <img
            src="/images/hero-phone.jpg"
            alt="Apex Titanium 16 Pro flagship smartphone"
            className="aspect-[3/4] w-full object-cover"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03060c]/85 via-transparent to-transparent" />

          <div className="animate-badge-float glass-card absolute right-4 top-4 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 sm:right-5 sm:top-5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-500/20 text-blue-300">
              <Truck size={15} />
            </span>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-slate-400">{t.hero.floatTopLabel}</p>
              <p className="text-xs font-bold text-white">{t.hero.floatTopValue}</p>
            </div>
          </div>

          <div className="animate-badge-float-slow glass-card absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-4 py-3 sm:bottom-5 sm:left-5 sm:right-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500/20 text-blue-300">
                <ShieldCheck size={18} />
              </span>
              <div>
                <p className="text-[9px] uppercase tracking-[0.16em] text-slate-400">{t.hero.floatBottomLabel}</p>
                <p className="text-sm font-bold text-white">{t.hero.floatBottomValue}</p>
              </div>
            </div>
            <Link
              href="/products/apex-titanium-16-pro-256gb"
              className="rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-blue-600"
            >
              View →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
