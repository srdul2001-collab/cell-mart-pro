"use client";

import { useState } from "react";
import { ArrowRight, BatteryCharging, Check, ShieldCheck, Truck, Zap } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

export function HeroShowcase() {
  const { t } = useLanguage();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setTilt({ x, y });
  }

  function resetTilt() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <section className="grid min-h-[calc(100vh-1rem)] items-center gap-12 pb-16 pt-28 lg:grid-cols-[1.06fr_.94fr] lg:pb-20 lg:pt-32">
      <div className="relative z-10">
        <div className="animate-fade-up mb-7 inline-flex items-center gap-2.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-300">
          <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_14px_#60a5fa]" />
          {t.hero.badge}
        </div>

        <h1 className="animate-fade-up-delay-1 max-w-3xl text-[2.75rem] font-black leading-[1.05] tracking-[-0.048em] sm:text-6xl xl:text-[4.6rem]">
          {t.hero.titleStart}{" "}
          <span className="text-gradient-blue">{t.hero.titleHighlight}</span>
        </h1>

        <p className="animate-fade-up-delay-2 mt-6 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
          {t.hero.subtitle}
        </p>

        <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap gap-3.5">
          <a
            href="#featured"
            className="shimmer-overlay relative inline-flex items-center overflow-hidden rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-7 py-4 text-sm font-bold text-white shadow-[0_14px_40px_rgba(37,133,255,0.38)] transition hover:-translate-y-0.5 hover:brightness-110"
          >
            <span className="relative z-10 flex items-center">
              {t.hero.ctaPrimary}
              <ArrowRight className="ml-2.5" size={17} />
            </span>
          </a>
          <a
            href="#categories"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.02] px-7 py-4 text-sm font-semibold text-slate-200 transition hover:border-blue-400/60 hover:bg-blue-500/10"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>

        <div className="animate-fade-up-delay-2 mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-2">
            <Check size={14} className="text-blue-400" /> {t.hero.trust1}
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-blue-400" /> {t.hero.trust2}
          </span>
          <span className="flex items-center gap-2">
            <Check size={14} className="text-blue-400" /> {t.hero.trust3}
          </span>
        </div>
      </div>

      {/* Cinematic Phone-Pickup Stage */}
      <div
        className="relative mx-auto flex w-full max-w-[540px] items-center justify-center"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
      >
        <div className="animate-ring-pulse absolute inset-8 rounded-full bg-blue-500/25 blur-[95px]" />

        <div className="grid-lines blue-glow relative aspect-square w-full overflow-hidden rounded-[2.6rem] border border-blue-300/20 bg-[#070f20]/85">
          {/* Top tag */}
          <div className="absolute left-6 top-6 rounded-full border border-blue-300/25 bg-blue-400/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">
            {t.hero.screenTag}
          </div>

          {/* Orbital rings + 3D tilted flagship phone */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `perspective(1100px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`
            }}
          >
            <div className="animate-ring-pulse absolute h-[76%] w-[76%] rounded-full border border-blue-400/15" />
            <div className="absolute h-[60%] w-[60%] rounded-full border border-cyan-400/20" />
            <div className="absolute h-[44%] w-[44%] rounded-full bg-blue-500/15 blur-2xl" />

            <div className="animate-phone-pickup phone-chassis relative h-[72%] w-[36%] rounded-[2.7rem] border-[5px] border-slate-500/75 bg-gradient-to-br from-slate-600 via-slate-950 to-black p-[7px]">
              {/* Side titanium buttons */}
              <span className="absolute -left-[7px] top-20 h-9 w-[2px] rounded-full bg-slate-400/60" />
              <span className="absolute -left-[7px] top-32 h-12 w-[2px] rounded-full bg-slate-400/60" />
              <span className="absolute -right-[7px] top-24 h-14 w-[2px] rounded-full bg-slate-400/60" />

              {/* OLED Screen */}
              <div className="shimmer-overlay relative h-full overflow-hidden rounded-[2.2rem] border border-white/15 bg-gradient-to-br from-[#123d7a] via-[#07152e] to-[#02050c]">
                <div className="absolute -right-8 top-8 h-48 w-48 rounded-full bg-blue-400/45 blur-3xl" />
                <div className="absolute -bottom-8 -left-10 h-48 w-48 rounded-full bg-cyan-400/30 blur-3xl" />

                {/* Dynamic island */}
                <div className="absolute left-1/2 top-3 h-4 w-20 -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />

                <div className="absolute inset-x-3 top-1/3 text-center">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-cyan-300/30 bg-blue-500/20 shadow-[0_0_28px_rgba(56,189,248,0.45)]">
                    <Zap className="text-cyan-200" size={30} />
                  </div>
                  <p className="mt-4 text-[10px] font-black tracking-[0.22em] text-white">
                    CELL MART
                  </p>
                  <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.34em] text-cyan-200/80">
                    {t.hero.screenLabel}
                  </p>
                </div>

                {/* Home indicator */}
                <div className="absolute bottom-4 left-1/2 h-1 w-16 -translate-x-1/2 rounded-full bg-white/65" />
              </div>
            </div>
          </div>

          {/* Floating glass badge: top right */}
          <div className="animate-badge-float glass-card absolute right-5 top-16 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 sm:right-6">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-500/20 text-blue-300">
              <Truck size={16} />
            </span>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-slate-400">{t.hero.floatTopLabel}</p>
              <p className="text-xs font-bold text-white">{t.hero.floatTopValue}</p>
            </div>
          </div>

          {/* Floating glass badge: bottom left */}
          <div className="animate-badge-float-slow glass-card absolute bottom-6 left-5 flex items-center gap-3 rounded-2xl px-4 py-3 sm:left-6">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300">
              <ShieldCheck size={18} />
            </span>
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-slate-400">{t.hero.floatBottomLabel}</p>
              <p className="text-sm font-bold text-white">{t.hero.floatBottomValue}</p>
            </div>
          </div>

          {/* Floating mini icon */}
          <div className="glass-card absolute bottom-8 right-6 hidden rounded-2xl p-3 sm:block">
            <BatteryCharging className="text-blue-300" size={20} />
          </div>
        </div>
      </div>
    </section>
  );
}
