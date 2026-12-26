"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  Wallet,
  XCircle
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AccountDashboardSkeleton,
  AnimatedCounter,
  OrderStatusBreakdown,
  StatusPulseDot,
  type OrderStatusSegment
} from "@/components/DashboardMotion";
import { useCart } from "@/components/CartProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { formatLkr } from "@/lib/catalog";

interface Profile {
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
  preferred_language: "en" | "si" | "ta";
  created_at?: string;
}

interface OrderItemSummary {
  id: string;
  product_name: string;
  quantity: number;
  line_total_lkr: number;
}

interface OrderAddress {
  city: string;
  district: string;
}

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total_lkr: number;
  delivery_fee_lkr: number;
  created_at: string;
  order_items: OrderItemSummary[];
  addresses: OrderAddress | null;
}

const TRACKING_STEPS = [
  { key: "pending", label: "Placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "processing", label: "Packing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Sparkles }
] as const;

const STATUS_BADGE: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  confirmed: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  processing: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  shipped: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  delivered: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  cancelled: "border-rose-500/30 bg-rose-500/10 text-rose-300"
};

const ORDER_SEGMENTS_META = [
  { key: "pending", label: "Pending", barClass: "bg-amber-400" },
  { key: "confirmed", label: "Confirmed", barClass: "bg-sky-400" },
  { key: "processing", label: "Packing", barClass: "bg-blue-500" },
  { key: "shipped", label: "Shipped", barClass: "bg-indigo-400" },
  { key: "delivered", label: "Delivered", barClass: "bg-emerald-400" },
  { key: "cancelled", label: "Cancelled", barClass: "bg-rose-400" }
] as const;

function getInitials(name: string | null, email: string): string {
  const source = (name?.trim() || email.split("@")[0] || "CM").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function getStepIndex(status: string): number {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

export default function AccountPage() {
  const router = useRouter();
  const { count: cartCount } = useCart();
  const { setLang } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    role: "customer",
    preferred_language: "en"
  });
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user }
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/login?next=/account");
          return;
        }
        if (!active) return;
        setEmail(user.email ?? "");

        const [profRes, orderRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, phone, role, preferred_language, created_at")
            .eq("id", user.id)
            .single(),
          supabase
            .from("orders")
            .select(
              "id, order_number, status, total_lkr, delivery_fee_lkr, created_at, order_items(id, product_name, quantity, line_total_lkr), addresses(city, district)"
            )
            .order("created_at", { ascending: false })
            .limit(20)
        ]);

        if (profRes.data && active) setProfile(profRes.data as Profile);

        if (orderRes.data && active) {
          const mapped: OrderRow[] = orderRes.data.map((row) => {
            const addr = Array.isArray(row.addresses) ? row.addresses[0] : row.addresses;
            return {
              id: row.id as string,
              order_number: row.order_number as string,
              status: row.status as string,
              total_lkr: Number(row.total_lkr),
              delivery_fee_lkr: Number(row.delivery_fee_lkr),
              created_at: row.created_at as string,
              order_items: (row.order_items ?? []) as OrderItemSummary[],
              addresses: (addr ?? null) as OrderAddress | null
            };
          });
          setOrders(mapped);
          if (mapped[0]) setExpandedOrderId(mapped[0].id);
        }
      } catch {
        setStatusMsg({
          type: "err",
          text: "Connect Supabase .env.local keys to load your live account."
        });
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) =>
      ["pending", "confirmed", "processing", "shipped"].includes(o.status)
    ).length;
    const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
    const totalSpent = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total_lkr, 0);
    return { total: orders.length, activeOrders, deliveredOrders, totalSpent };
  }, [orders]);

  const orderSegments: OrderStatusSegment[] = useMemo(
    () =>
      ORDER_SEGMENTS_META.map((meta) => ({
        ...meta,
        count: orders.filter((o) => o.status === meta.key).length
      })),
    [orders]
  );

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name,
          phone: profile.phone,
          preferred_language: profile.preferred_language
        })
        .eq("id", user.id);

      if (error) throw error;
      setLang(profile.preferred_language);
      setStatusMsg({ type: "ok", text: "Profile updated successfully!" });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save profile."
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const displayName = profile.full_name?.trim() || email.split("@")[0] || "Valued Customer";
  const initials = getInitials(profile.full_name, email);
  const memberSince = profile.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-LK", { month: "short", year: "numeric" })
    : "Member";

  const whatsappSupportUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hello Cell Mart Pro! I need help with my account (${email}).`
      )}`
    : null;

  return (
    <main className="page-shell min-h-screen overflow-hidden">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        {/* Hero Profile Banner */}
        <section className="dash-card-in relative overflow-hidden rounded-[2rem] border border-white/12 bg-gradient-to-br from-blue-600/20 via-[#081326] to-[#040812] p-6 sm:p-9">
          <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-sky-400 text-xl font-black text-white shadow-[0_12px_32px_rgba(37,133,255,0.45)] ring-2 ring-white/20 sm:h-20 sm:w-20 sm:text-2xl">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    {profile.role === "admin" ? (
                      <>
                        <Shield size={11} /> Store Admin
                      </>
                    ) : (
                      <>
                        <Sparkles size={11} /> Member since {memberSince}
                      </>
                    )}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
                  Welcome back, <span className="text-gradient-blue">{displayName}</span>
                </h1>
                {email && <p className="mt-1 text-xs text-slate-300 sm:text-sm">{email}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-[0_10px_28px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500"
              >
                <ShoppingBag size={14} /> Browse shop
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Cart ({cartCount})
              </Link>
              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25"
                >
                  <Shield size={14} /> Admin panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white active:scale-95"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
        </section>

        {loading ? (
          <AccountDashboardSkeleton />
        ) : (
          <>
            {/* Visual Animated KPI Cards */}
            <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-card glass-card-hover dash-card-in rounded-3xl p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400">
                  <Package size={18} />
                </span>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Orders
                </p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={stats.total} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in rounded-3xl p-5"
                style={{ animationDelay: "60ms" }}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/15 text-sky-400">
                  <Truck size={18} />
                </span>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  In Progress
                </p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={stats.activeOrders} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in rounded-3xl p-5"
                style={{ animationDelay: "120ms" }}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <CheckCircle2 size={18} />
                </span>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Delivered
                </p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={stats.deliveredOrders} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in rounded-3xl p-5"
                style={{ animationDelay: "180ms" }}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <Wallet size={18} />
                </span>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Spent
                </p>
                <p className="mt-1 text-2xl font-black text-white">
                  <AnimatedCounter value={stats.totalSpent} formatter={formatLkr} />
                </p>
              </div>
            </section>

            {/* Visual Order Breakdown Bar */}
            <OrderStatusBreakdown segments={orderSegments} total={orders.length} />

            {/* Main Dashboard Grid */}
            <div className="mt-8 grid gap-7 lg:grid-cols-[1.35fr_.85fr] lg:items-start">
              {/* Visual Order Tracking & History */}
              <section
                className="glass-card dash-card-in rounded-3xl p-5 sm:p-7"
                style={{ animationDelay: "120ms" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <Truck size={18} className="text-blue-400" /> Order tracking & history
                  </h2>
                  <span className="text-xs font-semibold text-slate-400">
                    {orders.length} {orders.length === 1 ? "order" : "orders"}
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-b from-blue-500/10 to-transparent p-10 text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-500/15 text-blue-300 ring-1 ring-white/10">
                      <ShoppingBag size={28} />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-white">No orders placed yet</h3>
                    <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-400">
                      Explore flagship smartphones, tablets, watches, and accessories with islandwide
                      delivery across all 25 districts.
                    </p>
                    <Link
                      href="/shop"
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-500"
                    >
                      Start shopping <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {orders.map((order, idx) => {
                      const isExpanded = expandedOrderId === order.id;
                      const isCancelled = order.status === "cancelled";
                      const activeStep = getStepIndex(order.status);
                      const progressPct = (activeStep / (TRACKING_STEPS.length - 1)) * 100;
                      const badgeStyle = STATUS_BADGE[order.status] ?? STATUS_BADGE.pending;

                      return (
                        <article
                          key={order.id}
                          className="dash-row-in overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition hover:border-blue-400/30"
                          style={{ animationDelay: `${160 + idx * 45}ms` }}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                            className="flex w-full flex-wrap items-center justify-between gap-4 p-4 text-left sm:p-5"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusPulseDot
                                  status={order.status}
                                  pulse={order.status !== "cancelled" && order.status !== "delivered"}
                                />
                                <p className="text-sm font-black text-white">
                                  {order.order_number}
                                </p>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}
                                >
                                  {order.status}
                                </span>
                              </div>
                              <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                                <span>
                                  {new Date(order.created_at).toLocaleDateString("en-LK", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                  })}
                                </span>
                                {order.addresses && (
                                  <span className="inline-flex items-center gap-1">
                                    • <MapPin size={11} /> {order.addresses.city},{" "}
                                    {order.addresses.district}
                                  </span>
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-black text-blue-300">
                                {formatLkr(order.total_lkr)}
                              </span>
                              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.06] text-slate-300">
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </span>
                            </div>
                          </button>

                          {/* Visual 5-Step Progress Bar */}
                          <div className="border-t border-white/8 px-4 py-4 sm:px-5">
                            {isCancelled ? (
                              <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
                                <XCircle size={15} /> This order was cancelled.
                              </div>
                            ) : (
                              <div className="relative">
                                <div className="absolute left-4 right-4 top-4 h-0.5 bg-white/10" />
                                <div
                                  className="absolute left-4 top-4 h-0.5 bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-500"
                                  style={{ width: `calc(${progressPct}% - 16px)` }}
                                />
                                <div className="relative grid grid-cols-5 gap-1 text-center">
                                  {TRACKING_STEPS.map((step, stepIdx) => {
                                    const Icon = step.icon;
                                    const done = stepIdx <= activeStep;
                                    const current = stepIdx === activeStep;
                                    return (
                                      <div key={step.key} className="flex flex-col items-center">
                                        <span
                                          className={`grid h-8 w-8 place-items-center rounded-full border text-xs transition ${
                                            current
                                              ? "border-sky-300 bg-blue-600 text-white shadow-[0_0_18px_rgba(56,189,248,0.55)]"
                                              : done
                                                ? "border-blue-400/50 bg-blue-500/25 text-blue-200"
                                                : "border-white/12 bg-[#070d1a] text-slate-500"
                                          }`}
                                        >
                                          <Icon size={13} />
                                        </span>
                                        <span
                                          className={`mt-1.5 text-[10px] font-semibold ${
                                            done ? "text-slate-200" : "text-slate-500"
                                          }`}
                                        >
                                          {step.label}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {isExpanded && order.order_items.length > 0 && (
                              <div className="mt-4 space-y-2 border-t border-white/8 pt-4 text-xs">
                                {order.order_items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 text-slate-300"
                                  >
                                    <span>
                                      {item.product_name} × {item.quantity}
                                    </span>
                                    <span className="font-semibold text-white">
                                      {formatLkr(item.line_total_lkr)}
                                    </span>
                                  </div>
                                ))}
                                <div className="flex items-center justify-between border-t border-white/8 pt-2 text-slate-400">
                                  <span>Delivery fee</span>
                                  <span>{formatLkr(order.delivery_fee_lkr)}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Right Column: Profile Settings & Support Card */}
              <div className="space-y-6">
                <form
                  onSubmit={saveProfile}
                  className="glass-card dash-card-in rounded-3xl p-5 sm:p-7"
                  style={{ animationDelay: "180ms" }}
                >
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <User size={18} className="text-blue-400" /> Profile settings
                  </h2>
                  <div className="mt-5 space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Full name
                      </span>
                      <input
                        type="text"
                        value={profile.full_name ?? ""}
                        onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                        placeholder="Your name"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Phone number
                      </span>
                      <input
                        type="tel"
                        value={profile.phone ?? ""}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        placeholder="07X XXX XXXX"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Preferred language
                      </span>
                      <select
                        value={profile.preferred_language}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            preferred_language: e.target.value as "en" | "si" | "ta"
                          })
                        }
                        className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-4 py-3 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      >
                        <option value="en">English</option>
                        <option value="si">සිංහල (Sinhala)</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                      </select>
                    </label>
                  </div>

                  {statusMsg && (
                    <p
                      className={`dash-banner-in mt-4 flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${
                        statusMsg.type === "ok"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {statusMsg.type === "ok" && <CheckCircle2 size={14} />}
                      {statusMsg.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="mt-5 w-full rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-[0_10px_28px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500 active:scale-95 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </form>

                {/* Warranty & Care Card */}
                <div
                  className="glass-card dash-card-in relative overflow-hidden rounded-3xl p-5 sm:p-6"
                  style={{ animationDelay: "240ms" }}
                >
                  <div className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-blue-500/15 blur-2xl" />
                  <div className="relative z-10">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <ShieldCheck size={20} />
                    </span>
                    <h3 className="mt-3 text-base font-bold text-white">Cell Mart Pro Guarantee</h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-400">
                      Every device is verified genuine with warranty coverage and tracked delivery
                      across all 25 Sri Lankan districts.
                    </p>
                    {whatsappSupportUrl && (
                      <a
                        href={whatsappSupportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        <MessageCircle size={15} /> Need help? WhatsApp Support
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
