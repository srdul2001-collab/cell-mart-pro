"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package, Shield, User } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AccountDashboardSkeleton,
  StatusPulseDot
} from "@/components/DashboardMotion";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import { formatLkr } from "@/lib/catalog";

interface Profile {
  full_name: string | null;
  phone: string | null;
  role: "customer" | "admin";
  preferred_language: "en" | "si" | "ta";
}

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total_lkr: number;
  created_at: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { setLang } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string>("");
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    role: "customer",
    preferred_language: "en"
  });
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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

        const { data: prof } = await supabase
          .from("profiles")
          .select("full_name, phone, role, preferred_language")
          .eq("id", user.id)
          .single();

        if (prof && active) setProfile(prof as Profile);

        const { data: orderData } = await supabase
          .from("orders")
          .select("id, order_number, status, total_lkr, created_at")
          .order("created_at", { ascending: false })
          .limit(10);

        if (orderData && active) setOrders(orderData as OrderRow[]);
      } catch {
        setStatusMsg("Connect Supabase .env.local keys to load your live account.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [router]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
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
      setStatusMsg("Profile saved.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Could not save profile.");
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <div className="dash-card-in flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">Customer portal</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">My account</h1>
            {email && <p className="mt-1 text-sm text-slate-400">{email}</p>}
          </div>
          <div className="flex items-center gap-3">
            {profile.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-[0_10px_28px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500"
              >
                <Shield size={14} /> Admin dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white active:scale-95"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {loading ? (
          <AccountDashboardSkeleton />
        ) : (
          <div className="mt-9 grid gap-8 lg:grid-cols-2">
            <form
              onSubmit={saveProfile}
              className="glass-card dash-card-in rounded-3xl p-6 sm:p-7"
              style={{ animationDelay: "70ms" }}
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <User size={18} className="text-blue-400" /> Profile details
              </h2>
              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-300">Full name</span>
                  <input
                    type="text"
                    value={profile.full_name ?? ""}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-300">Phone number</span>
                  <input
                    type="tel"
                    value={profile.phone ?? ""}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="07X XXX XXXX"
                    className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-3 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-300">Preferred language</span>
                  <select
                    value={profile.preferred_language}
                    onChange={(e) =>
                      setProfile({ ...profile, preferred_language: e.target.value as "en" | "si" | "ta" })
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
                <p className="dash-banner-in mt-4 rounded-xl border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-200">
                  {statusMsg}
                </p>
              )}
              <button
                type="submit"
                className="mt-6 rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-[0_10px_28px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500 active:scale-95"
              >
                Save changes
              </button>
            </form>

            <section
              className="glass-card dash-card-in rounded-3xl p-6 sm:p-7"
              style={{ animationDelay: "140ms" }}
            >
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Package size={18} className="text-blue-400" /> Recent orders
              </h2>
              {orders.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] p-6 text-center">
                  <p className="text-sm text-slate-300">No orders yet.</p>
                  <Link href="/shop" className="mt-4 inline-block text-xs font-bold text-blue-400 transition hover:text-blue-300">
                    Browse products →
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {orders.map((order, idx) => (
                    <div
                      key={order.id}
                      className="dash-row-in flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3 transition hover:border-blue-400/30 hover:bg-white/[0.04]"
                      style={{ animationDelay: `${180 + idx * 45}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <StatusPulseDot status={order.status} pulse={order.status !== "cancelled" && order.status !== "delivered"} />
                        <div>
                          <p className="text-sm font-bold text-white">{order.order_number}</p>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400">{order.status}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-blue-300">{formatLkr(order.total_lkr)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
