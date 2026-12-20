"use client";

import { useEffect, useState } from "react";

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 850,
  formatter = (v) => v.toLocaleString(),
  className = ""
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || value === 0) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return <span className={className}>{formatter(display)}</span>;
}

const STATUS_DOT_STYLES: Record<string, { dot: string; ring: string }> = {
  active: { dot: "bg-emerald-400", ring: "bg-emerald-400/40" },
  hidden: { dot: "bg-slate-400", ring: "bg-slate-400/20" },
  pending: { dot: "bg-amber-400", ring: "bg-amber-400/40" },
  confirmed: { dot: "bg-sky-400", ring: "bg-sky-400/40" },
  processing: { dot: "bg-blue-400", ring: "bg-blue-400/40" },
  shipped: { dot: "bg-indigo-400", ring: "bg-indigo-400/40" },
  delivered: { dot: "bg-emerald-400", ring: "bg-emerald-400/40" },
  cancelled: { dot: "bg-rose-400", ring: "bg-rose-400/35" }
};

export function StatusPulseDot({
  status,
  pulse = true
}: {
  status: string;
  pulse?: boolean;
}) {
  const style = STATUS_DOT_STYLES[status.toLowerCase()] ?? STATUS_DOT_STYLES.hidden;
  return (
    <span className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center">
      {pulse && (
        <span
          className={`dash-live-ring absolute inline-flex h-full w-full rounded-full ${style.ring}`}
        />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${style.dot}`} />
    </span>
  );
}

export function SparklineBars({
  values,
  colorClass = "bg-blue-400/70"
}: {
  values: number[];
  colorClass?: string;
}) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-8 items-end gap-1" aria-hidden="true">
      {values.map((v, i) => {
        const pct = Math.max(18, Math.round((v / max) * 100));
        return (
          <span
            key={i}
            className={`dash-bar-y w-1.5 rounded-t-full ${colorClass} transition-opacity duration-300 group-hover:opacity-100`}
            style={{
              height: `${pct}%`,
              opacity: i === values.length - 1 ? 1 : 0.45 + i * 0.08,
              animationDelay: `${140 + i * 55}ms`
            }}
          />
        );
      })}
    </div>
  );
}

export interface OrderStatusSegment {
  key: string;
  label: string;
  count: number;
  barClass: string;
}

export function OrderStatusBreakdown({
  segments,
  total
}: {
  segments: OrderStatusSegment[];
  total: number;
}) {
  const activeSegments = segments.filter((s) => s.count > 0);
  if (total === 0 || activeSegments.length === 0) return null;

  return (
    <section
      className="glass-card dash-card-in mt-6 rounded-3xl p-5 sm:p-6"
      style={{ animationDelay: "280ms" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
          Order fulfillment breakdown
        </p>
        <span className="text-xs font-semibold text-blue-300">{total} total orders</span>
      </div>

      <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        {activeSegments.map((seg, i) => {
          const widthPct = Math.max(4, (seg.count / total) * 100);
          return (
            <div
              key={seg.key}
              className={`dash-bar-x h-full ${seg.barClass} transition-all duration-500`}
              style={{
                width: `${widthPct}%`,
                animationDelay: `${300 + i * 70}ms`
              }}
              title={`${seg.label}: ${seg.count}`}
            />
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2 text-xs text-slate-300">
            <StatusPulseDot status={seg.key} pulse={seg.count > 0 && seg.key !== "cancelled"} />
            <span className="capitalize text-slate-400">{seg.label}</span>
            <span className="font-bold text-white">{seg.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="mt-8 space-y-6" aria-busy="true" aria-label="Loading admin dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="glass-card dash-card-in rounded-3xl p-6"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="dash-skeleton h-9 w-9 rounded-xl" />
            <div className="dash-skeleton mt-4 h-3 w-20 rounded-full" />
            <div className="dash-skeleton mt-3 h-8 w-24 rounded-xl" />
          </div>
        ))}
      </div>

      <div className="dash-skeleton h-10 w-64 rounded-full" />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_.9fr]">
        <div className="glass-card rounded-3xl p-6">
          <div className="dash-skeleton h-5 w-44 rounded-lg" />
          <div className="mt-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="dash-skeleton h-12 w-full rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="glass-card rounded-3xl p-6">
          <div className="dash-skeleton h-5 w-32 rounded-lg" />
          <div className="mt-5 space-y-3">
            <div className="dash-skeleton h-10 w-full rounded-2xl" />
            <div className="grid grid-cols-2 gap-3">
              <div className="dash-skeleton h-10 rounded-2xl" />
              <div className="dash-skeleton h-10 rounded-2xl" />
            </div>
            <div className="dash-skeleton h-20 w-full rounded-2xl" />
            <div className="dash-skeleton h-11 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountDashboardSkeleton() {
  return (
    <div className="mt-9 grid gap-8 lg:grid-cols-2" aria-busy="true" aria-label="Loading account">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="glass-card dash-card-in rounded-3xl p-6 sm:p-7"
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="dash-skeleton h-6 w-36 rounded-lg" />
          <div className="mt-6 space-y-4">
            <div className="dash-skeleton h-12 w-full rounded-2xl" />
            <div className="dash-skeleton h-12 w-full rounded-2xl" />
            <div className="dash-skeleton h-12 w-full rounded-2xl" />
          </div>
          <div className="dash-skeleton mt-6 h-10 w-32 rounded-full" />
        </div>
      ))}
    </div>
  );
}
