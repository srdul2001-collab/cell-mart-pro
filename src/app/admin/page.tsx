"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Loader2,
  PlusCircle,
  ShieldAlert,
  ShoppingBag,
  TrendingUp,
  Upload,
  Users
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  AdminDashboardSkeleton,
  AnimatedCounter,
  OrderStatusBreakdown,
  SparklineBars,
  StatusPulseDot,
  type OrderStatusSegment
} from "@/components/DashboardMotion";
import { createClient } from "@/lib/supabase/client";
import { formatLkr } from "@/lib/catalog";

interface ProductRow {
  id: string;
  name: string;
  price_lkr: number;
  is_active: boolean;
}

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  total_lkr: number;
  created_at: string;
}

interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
}

const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

const STATUS_BAR_CLASS: Record<string, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-sky-400",
  processing: "bg-blue-500",
  shipped: "bg-indigo-400",
  delivered: "bg-emerald-400",
  cancelled: "bg-rose-400"
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("10");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [newImage, setNewImage] = useState("/images/hero-phone.jpg");
  const [newDesc, setNewDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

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
        const [prodRes, ordRes, profRes, catRes] = await Promise.all([
          supabase.from("products").select("id, name, price_lkr, is_active").order("created_at", { ascending: false }).limit(50),
          supabase.from("orders").select("id, order_number, status, total_lkr, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(25),
          supabase.from("profiles").select("id", { count: "exact", head: true }),
          supabase.from("categories").select("id, slug, name_en").order("name_en")
        ]);

        if (active) {
          setProducts((prodRes.data ?? []) as ProductRow[]);
          setOrders((ordRes.data ?? []) as OrderRow[]);
          setOrderCount(ordRes.count ?? 0);
          setCustomerCount(profRes.count ?? 0);
          const cats = (catRes.data ?? []) as CategoryRow[];
          setCategories(cats);
          if (cats[0]) setNewCategoryId(cats[0].id);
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

  const revenueTotal = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + (Number(o.total_lkr) || 0), 0),
    [orders]
  );

  const activeProductsCount = useMemo(
    () => products.filter((p) => p.is_active).length,
    [products]
  );

  const orderSegments = useMemo<OrderStatusSegment[]>(() => {
    const counts: Record<string, number> = {};
    for (const s of ORDER_STATUSES) counts[s] = 0;
    for (const ord of orders) {
      counts[ord.status] = (counts[ord.status] ?? 0) + 1;
    }
    return ORDER_STATUSES.map((s) => ({
      key: s,
      label: s,
      count: counts[s] ?? 0,
      barClass: STATUS_BAR_CLASS[s] ?? "bg-slate-400"
    }));
  }, [orders]);

  async function toggleActive(row: ProductRow) {
    setFormMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_active: !row.is_active })
      .eq("id", row.id);
    if (error) {
      setErrorMsg(error.message || "Could not update product status.");
      return;
    }
    setErrorMsg(null);
    setProducts((prev) =>
      prev.map((p) => (p.id === row.id ? { ...p, is_active: !p.is_active } : p))
    );
  }

  async function updateOrderStatus(orderId: string, status: string) {
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (error) {
      setErrorMsg(error.message || "Could not update order status.");
      return;
    }
    setErrorMsg(null);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
    if (!allowedTypes.has(file.type)) {
      setFormMsg("Please upload a JPG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormMsg("Image must be 5 MB or smaller.");
      return;
    }

    setUploadingImg(true);
    setFormMsg(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);
      setNewImage(data.publicUrl);
      setFormMsg("Photo uploaded to Supabase Storage!");
    } catch (err) {
      setFormMsg(
        err instanceof Error
          ? err.message
          : "Upload failed. Check product-images bucket & storage_policy.sql."
      );
    } finally {
      setUploadingImg(false);
    }
  }

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    const parsedPrice = Number(newPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormMsg("Please enter a valid price in LKR.");
      return;
    }
    setSaving(true);
    setFormMsg(null);
    try {
      const supabase = createClient();
      const slug =
        newName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Date.now().toString(36).slice(-4);

      const { data: created, error } = await supabase
        .from("products")
        .insert({
          category_id: newCategoryId || null,
          name: newName.trim(),
          slug,
          brand: newBrand.trim() || null,
          description_en: newDesc.trim() || null,
          price_lkr: parsedPrice,
          is_active: true,
          is_featured: false
        })
        .select("id, name, price_lkr, is_active")
        .single();

      if (error || !created) throw error || new Error("Failed to add product.");

      const [invRes, imgRes] = await Promise.all([
        supabase.from("inventory").insert({ product_id: created.id, quantity: Math.max(0, Number(newStock) || 0) }),
        supabase.from("product_images").insert({
          product_id: created.id,
          image_url: newImage.trim() || "/images/hero-phone.jpg",
          alt_text: created.name,
          sort_order: 0
        })
      ]);

      setProducts((prev) => [created as ProductRow, ...prev]);
      setNewName("");
      setNewBrand("");
      setNewPrice("");
      setNewStock("10");
      setNewImage("/images/hero-phone.jpg");
      setNewDesc("");
      if (invRes.error || imgRes.error) {
        setFormMsg("Product created, but stock or image metadata could not be saved.");
      } else {
        setFormMsg("Product published successfully!");
      }
    } catch (err) {
      setFormMsg(err instanceof Error ? err.message : "Could not create product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <div className="dash-card-in flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white">
              <ArrowLeft size={14} /> Back to store
            </Link>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Admin Dashboard</h1>
          </div>
          {!loading && isAdmin && (
            <div className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-slate-200">
              <StatusPulseDot status="active" />
              <span>Live store overview</span>
            </div>
          )}
        </div>

        {loading ? (
          <AdminDashboardSkeleton />
        ) : !isAdmin ? (
          <div className="glass-card dash-card-in mt-8 rounded-3xl p-10 text-center">
            <ShieldAlert className="mx-auto text-amber-400" size={38} />
            <h2 className="mt-4 text-xl font-bold text-white">Owner / Admin access required</h2>
            <p className="mt-2 text-sm text-slate-400">
              {errorMsg || "Sign in with an account whose profiles.role is set to 'admin' in Supabase."}
            </p>
            <Link href="/login?next=/admin" className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-500">
              Go to sign in
            </Link>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="dash-banner-in mt-6 flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="ml-4 font-bold text-rose-300 transition hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div
                className="group glass-card dash-kpi-card dash-card-in rounded-3xl p-6"
                style={{ animationDelay: "40ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400 transition group-hover:bg-blue-500/25">
                    <Box size={19} />
                  </span>
                  <SparklineBars values={[35, 50, 48, 65, 80, Math.max(40, activeProductsCount * 10)]} />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Products</p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={products.length} />
                </p>
                <p className="mt-1 text-[11px] text-emerald-300/90">
                  {activeProductsCount} active in catalog
                </p>
              </div>

              <div
                className="group glass-card dash-kpi-card dash-card-in rounded-3xl p-6"
                style={{ animationDelay: "100ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/15 text-sky-400 transition group-hover:bg-sky-500/25">
                    <ShoppingBag size={19} />
                  </span>
                  <SparklineBars values={[25, 42, 38, 60, 74, Math.max(30, orderCount * 12)]} colorClass="bg-sky-400/75" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Orders</p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={orderCount} />
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {orders.filter((o) => o.status === "pending").length} awaiting confirmation
                </p>
              </div>

              <div
                className="group glass-card dash-kpi-card dash-card-in rounded-3xl p-6"
                style={{ animationDelay: "160ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15 text-indigo-400 transition group-hover:bg-indigo-500/25">
                    <Users size={19} />
                  </span>
                  <SparklineBars values={[20, 30, 44, 52, 68, Math.max(35, customerCount * 10)]} colorClass="bg-indigo-400/75" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Customers</p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={customerCount} />
                </p>
                <p className="mt-1 text-[11px] text-slate-400">Registered profiles</p>
              </div>

              <div
                className="group glass-card dash-kpi-card dash-card-in rounded-3xl p-6"
                style={{ animationDelay: "220ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400 transition group-hover:bg-emerald-500/25">
                    <TrendingUp size={19} />
                  </span>
                  <SparklineBars values={[30, 48, 55, 62, 85, 100]} colorClass="bg-emerald-400/75" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Recent Revenue</p>
                <p className="mt-1 text-2xl font-black text-white sm:text-[1.7rem]">
                  <AnimatedCounter value={revenueTotal} formatter={formatLkr} />
                </p>
                <p className="mt-1 text-[11px] text-slate-400">Last {orders.length} active orders</p>
              </div>
            </div>

            <OrderStatusBreakdown segments={orderSegments} total={orders.length} />

            {/* Animated Segmented Tab Bar */}
            <div
              className="dash-card-in mt-8 inline-grid grid-cols-2 rounded-full border border-white/12 bg-white/[0.03] p-1 relative"
              style={{ animationDelay: "320ms" }}
              role="tablist"
              aria-label="Admin dashboard sections"
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-full bg-blue-600 shadow-[0_8px_24px_rgba(37,133,255,0.4)] transition-transform duration-300 ease-out ${
                  tab === "products" ? "translate-x-1" : "translate-x-[calc(100%+4px)]"
                }`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={tab === "products"}
                onClick={() => setTab("products")}
                className={`relative z-10 rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                  tab === "products" ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                Products & Stock
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "orders"}
                onClick={() => setTab("orders")}
                className={`relative z-10 rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                  tab === "orders" ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                Orders ({orderCount})
              </button>
            </div>

            {tab === "products" ? (
              <div key="tab-products" className="dash-panel-in mt-6 grid gap-6 lg:grid-cols-[1.2fr_.9fr] lg:items-start">
                <section className="glass-card rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white">Inventory & Products</h2>
                    <span className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-slate-300">
                      {products.length} items
                    </span>
                  </div>
                  {products.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-400">
                      No products yet. Add one using the form or run <code className="text-blue-300">supabase/seed_sample.sql</code>.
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
                          {products.map((row, idx) => (
                            <tr
                              key={row.id}
                              className="dash-row-in transition-colors hover:bg-white/[0.03]"
                              style={{ animationDelay: `${Math.min(idx, 12) * 35}ms` }}
                            >
                              <td className="py-3.5 pr-4 font-semibold text-white">{row.name}</td>
                              <td className="py-3.5 pr-4 text-slate-300">{formatLkr(row.price_lkr)}</td>
                              <td className="py-3.5 pr-4">
                                <span
                                  className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                    row.is_active ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-500/15 text-slate-300"
                                  }`}
                                >
                                  <StatusPulseDot status={row.is_active ? "active" : "hidden"} pulse={row.is_active} />
                                  {row.is_active ? "Active" : "Hidden"}
                                </span>
                              </td>
                              <td className="py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleActive(row)}
                                  className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-400/50 hover:bg-blue-500/15 hover:text-white active:scale-95"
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

                <form onSubmit={createProduct} className="glass-card rounded-3xl p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <PlusCircle size={18} className="text-blue-400" /> Add product
                  </h2>
                  <div className="mt-4 space-y-3">
                    <input
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Product name"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={newBrand}
                        onChange={(e) => setNewBrand(e.target.value)}
                        placeholder="Brand"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      />
                      <select
                        value={newCategoryId}
                        onChange={(e) => setNewCategoryId(e.target.value)}
                        className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-3 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      >
                        <option value="">Category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name_en}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        required
                        type="number"
                        min="0"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="Price (LKR)"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        placeholder="Stock qty"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={newImage}
                          alt="Product preview"
                          className="h-11 w-11 shrink-0 rounded-xl border border-white/12 object-cover transition duration-300"
                        />
                        <select
                          value={newImage.startsWith("/images/") ? newImage : "custom"}
                          onChange={(e) => {
                            if (e.target.value !== "custom") setNewImage(e.target.value);
                          }}
                          className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                        >
                          <option value="/images/hero-phone.jpg">Preset: Smartphone</option>
                          <option value="/images/tablet.jpg">Preset: Tablet</option>
                          <option value="/images/watch.jpg">Preset: Smart Watch</option>
                          <option value="/images/charger.jpg">Preset: Fast Charger</option>
                          {!newImage.startsWith("/images/") && (
                            <option value="custom">Uploaded photo ready</option>
                          )}
                        </select>
                      </div>
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-400/40 bg-blue-500/5 px-4 py-2.5 text-xs font-semibold text-blue-300 transition hover:border-blue-400/70 hover:bg-blue-500/12">
                        {uploadingImg ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                        {uploadingImg ? "Uploading photo..." : "Upload photo from phone"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          onChange={handleImageUpload}
                          disabled={uploadingImg}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <textarea
                      rows={3}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Short description (English)"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white transition focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  {formMsg && (
                    <p className="dash-banner-in mt-3 rounded-xl border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-xs text-blue-200">
                      {formMsg}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 py-3 text-xs font-bold text-white shadow-[0_12px_30px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500 active:scale-[0.98] disabled:opacity-60"
                  >
                    {saving && <Loader2 size={14} className="animate-spin" />}
                    {saving ? "Publishing..." : "Publish product"}
                  </button>
                </form>
              </div>
            ) : (
              <section key="tab-orders" className="glass-card dash-panel-in mt-6 rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">Recent Orders</h2>
                  <span className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-slate-300">
                    {orders.length} shown
                  </span>
                </div>
                {orders.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-400">No customer orders yet.</p>
                ) : (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="py-3 pr-4">Order #</th>
                          <th className="py-3 pr-4">Total</th>
                          <th className="py-3 pr-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {orders.map((ord, idx) => (
                          <tr
                            key={ord.id}
                            className="dash-row-in transition-colors hover:bg-white/[0.03]"
                            style={{ animationDelay: `${Math.min(idx, 12) * 35}ms` }}
                          >
                            <td className="py-3.5 pr-4 font-bold text-white">
                              <span className="inline-flex items-center gap-2.5">
                                <StatusPulseDot status={ord.status} pulse={ord.status !== "cancelled" && ord.status !== "delivered"} />
                                {ord.order_number}
                              </span>
                            </td>
                            <td className="py-3.5 pr-4 text-slate-300">{formatLkr(ord.total_lkr)}</td>
                            <td className="py-3.5 pr-4">
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                                className="rounded-xl border border-white/15 bg-[#070d1a] px-3 py-1.5 text-xs font-semibold text-white transition focus:border-blue-500 focus:outline-none"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
