"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Box, ShieldAlert, ShoppingBag, Users } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";
import { formatLkr } from "@/lib/catalog";

interface ProductRow {
  id: string;
  name: string;
  price_lkr: number;
  is_active: boolean;
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user }
        } = await supabase.auth.getUser();

        if (!user) {
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        const { data: prof } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (!active) return;
        if (prof?.role !== "admin") {
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        setIsAdmin(true);
        const [prodRes, ordRes, profRes] = await Promise.all([
          supabase.from("products").select("id, name, price_lkr, is_active").order("created_at", { ascending: false }).limit(25),
          supabase.from("orders").select("id", { count: "exact", head: true }),
          supabase.from("profiles").select("id", { count: "exact", head: true })
        ]);

        if (active) {
          setProducts((prodRes.data ?? []) as ProductRow[]);
          setOrderCount(ordRes.count ?? 0);
          setCustomerCount(profRes.count ?? 0);
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Could not connect to Supabase.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function toggleActive(row: ProductRow) {
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_active: !row.is_active })
      .eq("id", row.id);
    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === row.id ? { ...p, is_active: !p.is_active } : p))
      );
    }
  }

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
          <ArrowLeft size={14} /> Back to store
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Admin Dashboard</h1>

        {loading ? (
          <div className="glass-card mt-8 rounded-3xl p-10 text-sm text-slate-400">Checking admin access...</div>
        ) : !isAdmin ? (
          <div className="glass-card mt-8 rounded-3xl p-10 text-center">
            <ShieldAlert className="mx-auto text-amber-400" size={38} />
            <h2 className="mt-4 text-xl font-bold text-white">Owner / Admin access required</h2>
            <p className="mt-2 text-sm text-slate-400">
              {errorMsg || "Sign in with an account whose profiles.role is set to 'admin' in Supabase."}
            </p>
            <Link href="/login?next=/admin" className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white hover:bg-blue-500">
              Go to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="glass-card rounded-3xl p-6">
                <Box className="text-blue-400" size={20} />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Products</p>
                <p className="mt-1 text-3xl font-black text-white">{products.length}</p>
              </div>
              <div className="glass-card rounded-3xl p-6">
                <ShoppingBag className="text-blue-400" size={20} />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Orders</p>
                <p className="mt-1 text-3xl font-black text-white">{orderCount}</p>
              </div>
              <div className="glass-card rounded-3xl p-6">
                <Users className="text-blue-400" size={20} />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Customers</p>
                <p className="mt-1 text-3xl font-black text-white">{customerCount}</p>
              </div>
            </div>

            <section className="glass-card mt-8 rounded-3xl p-6">
              <h2 className="text-lg font-bold text-white">Inventory & Products</h2>
              {products.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">
                  No products yet. Run <code className="text-blue-300">supabase/seed_sample.sql</code> in Supabase SQL Editor to populate starter items.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="py-3 pr-4">Product</th>
                        <th className="py-3 pr-4">Price</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {products.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3.5 pr-4 font-semibold text-white">{row.name}</td>
                          <td className="py-3.5 pr-4 text-slate-300">{formatLkr(row.price_lkr)}</td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                row.is_active
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-slate-500/15 text-slate-300"
                              }`}
                            >
                              {row.is_active ? "Active" : "Hidden"}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleActive(row)}
                              className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                            >
                              {row.is_active ? "Hide" : "Publish"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
