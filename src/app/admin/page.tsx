"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FolderPlus,
  MessageCircle,
  Pencil,
  Phone,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  Users,
  Wallet,
  X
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

interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_si: string | null;
  name_ta: string | null;
}

interface ProductRow {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  brand: string | null;
  description_en: string | null;
  price_lkr: number;
  compare_at_price_lkr: number | null;
  is_active: boolean;
  is_featured: boolean;
  stock: number;
  image_url: string;
  category_name: string;
}

interface OrderItemSummary {
  id: string;
  product_name: string;
  quantity: number;
  unit_price_lkr: number;
  line_total_lkr: number;
}

interface AddressSummary {
  recipient_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  district: string;
  postal_code: string | null;
}

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  subtotal_lkr: number;
  delivery_fee_lkr: number;
  total_lkr: number;
  customer_note: string | null;
  created_at: string;
  order_items: OrderItemSummary[];
  addresses: AddressSummary | null;
}

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
] as const;

const STATUS_BADGE: Record<string, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  confirmed: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  processing: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  shipped: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  delivered: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  cancelled: "border-rose-500/30 bg-rose-500/10 text-rose-300"
};

const STATUS_BAR_CLASS: Record<string, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-sky-400",
  processing: "bg-blue-500",
  shipped: "bg-indigo-400",
  delivered: "bg-emerald-400",
  cancelled: "bg-rose-400"
};

const PRESET_IMAGES = [
  { label: "Smartphone", value: "/images/hero-phone.jpg" },
  { label: "Tablet", value: "/images/tablet.jpg" },
  { label: "Smart Watch", value: "/images/watch.jpg" },
  { label: "Fast Charger", value: "/images/charger.jpg" }
];

const LOW_STOCK_THRESHOLD = 3;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildCustomerWhatsAppUrl(phone: string, orderNumber: string): string {
  let digits = phone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) {
    digits = `94${digits.slice(1)}`;
  } else if (!digits.startsWith("94") && digits.length === 9) {
    digits = `94${digits}`;
  }
  const text = `Hello! Regarding your Cell Mart Pro order ${orderNumber}:`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<"products" | "orders" | "categories">("products");

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [orderCount, setOrderCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formMsg, setFormMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Filters
  const [productQuery, setProductQuery] = useState("");
  const [productFilter, setProductFilter] = useState<"all" | "active" | "hidden" | "low" | "featured">("all");
  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Product form (Add / Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newComparePrice, setNewComparePrice] = useState("");
  const [newStock, setNewStock] = useState("10");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [newImage, setNewImage] = useState("/images/hero-phone.jpg");
  const [newDesc, setNewDesc] = useState("");
  const [newIsActive, setNewIsActive] = useState(true);
  const [newIsFeatured, setNewIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category form
  const [catNameEn, setCatNameEn] = useState("");
  const [catNameSi, setCatNameSi] = useState("");
  const [catNameTa, setCatNameTa] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const fetchAdminData = useCallback(async () => {
    const supabase = createClient();
    const [prodRes, ordRes, profRes, catRes] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, category_id, name, slug, brand, description_en, price_lkr, compare_at_price_lkr, is_active, is_featured, categories(id, name_en), product_images(image_url, sort_order), inventory(quantity)"
        )
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("orders")
        .select(
          "id, order_number, status, subtotal_lkr, delivery_fee_lkr, total_lkr, customer_note, created_at, order_items(id, product_name, quantity, unit_price_lkr, line_total_lkr), addresses(recipient_name, phone, line1, line2, city, district, postal_code)",
          { count: "exact" }
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("categories").select("id, slug, name_en, name_si, name_ta").order("name_en")
    ]);

    if (prodRes.error) {
      setErrorMsg(prodRes.error.message);
    }

    const mappedProducts: ProductRow[] = (prodRes.data ?? []).map((row) => {
      const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
      const inv = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
      const imgs = [...((row.product_images ?? []) as { image_url: string; sort_order: number }[])].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      return {
        id: row.id as string,
        category_id: (row.category_id as string | null) ?? null,
        name: row.name as string,
        slug: row.slug as string,
        brand: (row.brand as string | null) ?? null,
        description_en: (row.description_en as string | null) ?? null,
        price_lkr: Number(row.price_lkr),
        compare_at_price_lkr:
          row.compare_at_price_lkr !== null ? Number(row.compare_at_price_lkr) : null,
        is_active: Boolean(row.is_active),
        is_featured: Boolean(row.is_featured),
        stock: Number(inv?.quantity ?? 0),
        image_url: imgs[0]?.image_url || "/images/hero-phone.jpg",
        category_name: cat?.name_en ?? "Uncategorized"
      };
    });

    const mappedOrders: OrderRow[] = (ordRes.data ?? []).map((row) => {
      const addr = Array.isArray(row.addresses) ? row.addresses[0] : row.addresses;
      return {
        id: row.id as string,
        order_number: row.order_number as string,
        status: row.status as string,
        subtotal_lkr: Number(row.subtotal_lkr),
        delivery_fee_lkr: Number(row.delivery_fee_lkr),
        total_lkr: Number(row.total_lkr),
        customer_note: (row.customer_note as string | null) ?? null,
        created_at: row.created_at as string,
        order_items: (row.order_items ?? []) as OrderItemSummary[],
        addresses: (addr ?? null) as AddressSummary | null
      };
    });

    const cats = (catRes.data ?? []) as CategoryRow[];
    setProducts(mappedProducts);
    setOrders(mappedOrders);
    setOrderCount(ordRes.count ?? mappedOrders.length);
    setCustomerCount(profRes.count ?? 0);
    setCategories(cats);
    setNewCategoryId((curr) => curr || cats[0]?.id || "");
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user }
        } = await supabase.auth.getUser();

        if (!user) {
          if (active) {
            setIsAdmin(false);
            setLoading(false);
          }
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
        await fetchAdminData();
      } catch (err) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : "Could not connect to Supabase.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  async function handleRefresh() {
    setRefreshing(true);
    setErrorMsg(null);
    try {
      await fetchAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Refresh failed.");
    } finally {
      setRefreshing(false);
    }
  }

  function resetProductForm() {
    setEditingId(null);
    setNewName("");
    setNewBrand("");
    setNewPrice("");
    setNewComparePrice("");
    setNewStock("10");
    setNewCategoryId(categories[0]?.id ?? "");
    setNewImage("/images/hero-phone.jpg");
    setNewDesc("");
    setNewIsActive(true);
    setNewIsFeatured(false);
    setFormMsg(null);
  }

  function startEditProduct(row: ProductRow) {
    setEditingId(row.id);
    setNewName(row.name);
    setNewBrand(row.brand ?? "");
    setNewPrice(String(row.price_lkr));
    setNewComparePrice(row.compare_at_price_lkr !== null ? String(row.compare_at_price_lkr) : "");
    setNewStock(String(row.stock));
    setNewCategoryId(row.category_id ?? "");
    setNewImage(row.image_url || "/images/hero-phone.jpg");
    setNewDesc(row.description_en ?? "");
    setNewIsActive(row.is_active);
    setNewIsFeatured(row.is_featured);
    setFormMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleActive(row: ProductRow) {
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_active: !row.is_active })
      .eq("id", row.id);
    if (error) {
      setErrorMsg(error.message || "Could not update product status.");
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === row.id ? { ...p, is_active: !p.is_active } : p))
    );
  }

  async function toggleFeatured(row: ProductRow) {
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_featured: !row.is_featured })
      .eq("id", row.id);
    if (error) {
      setErrorMsg(error.message || "Could not update featured status.");
      return;
    }
    setProducts((prev) =>
      prev.map((p) => (p.id === row.id ? { ...p, is_featured: !p.is_featured } : p))
    );
  }

  async function deleteProduct(id: string) {
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message || "Could not delete product.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    if (editingId === id) resetProductForm();
  }

  async function updateOrderStatus(orderId: string, status: string) {
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (error) {
      setErrorMsg(error.message || "Could not update order status.");
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
    if (!allowedTypes.has(file.type)) {
      setFormMsg({ type: "err", text: "Please upload a JPG, PNG, WebP, or AVIF image." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormMsg({ type: "err", text: "Image must be 5 MB or smaller." });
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
      setFormMsg({ type: "ok", text: "Photo uploaded to Supabase Storage!" });
    } catch (err) {
      setFormMsg({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Upload failed. Check product-images bucket & storage_policy.sql."
      });
    } finally {
      setUploadingImg(false);
    }
  }

  async function submitProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormMsg(null);
    try {
      const supabase = createClient();
      const priceNum = Number(newPrice);
      const compareNum = newComparePrice.trim() ? Number(newComparePrice) : null;
      const stockNum = Math.max(0, Math.floor(Number(newStock) || 0));
      const imageUrl = newImage.trim() || "/images/hero-phone.jpg";

      if (editingId) {
        const { error: updErr } = await supabase
          .from("products")
          .update({
            category_id: newCategoryId || null,
            name: newName.trim(),
            brand: newBrand.trim() || null,
            description_en: newDesc.trim() || null,
            price_lkr: priceNum,
            compare_at_price_lkr: compareNum,
            is_active: newIsActive,
            is_featured: newIsFeatured
          })
          .eq("id", editingId);

        if (updErr) throw updErr;

        const [invRes, delImgRes] = await Promise.all([
          supabase.from("inventory").upsert({ product_id: editingId, quantity: stockNum }),
          supabase.from("product_images").delete().eq("product_id", editingId)
        ]);

        const insImgRes = await supabase.from("product_images").insert({
          product_id: editingId,
          image_url: imageUrl,
          alt_text: newName.trim(),
          sort_order: 0
        });

        await fetchAdminData();
        resetProductForm();
        if (invRes.error || delImgRes.error || insImgRes.error) {
          setFormMsg({
            type: "err",
            text: "Product updated, but stock or image metadata could not be saved."
          });
        } else {
          setFormMsg({ type: "ok", text: "Product updated successfully!" });
        }
      } else {
        const slug = `${slugify(newName) || "product"}-${Date.now().toString(36).slice(-4)}`;
        const { data: created, error } = await supabase
          .from("products")
          .insert({
            category_id: newCategoryId || null,
            name: newName.trim(),
            slug,
            brand: newBrand.trim() || null,
            description_en: newDesc.trim() || null,
            price_lkr: priceNum,
            compare_at_price_lkr: compareNum,
            is_active: newIsActive,
            is_featured: newIsFeatured
          })
          .select("id, name")
          .single();

        if (error || !created) throw error || new Error("Failed to add product.");

        const [invRes, imgRes] = await Promise.all([
          supabase.from("inventory").insert({ product_id: created.id, quantity: stockNum }),
          supabase.from("product_images").insert({
            product_id: created.id,
            image_url: imageUrl,
            alt_text: created.name,
            sort_order: 0
          })
        ]);

        await fetchAdminData();
        resetProductForm();
        if (invRes.error || imgRes.error) {
          setFormMsg({
            type: "err",
            text: "Product created, but stock or image metadata could not be saved."
          });
        } else {
          setFormMsg({ type: "ok", text: "Product published successfully!" });
        }
      }
    } catch (err) {
      setFormMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not save product."
      });
    } finally {
      setSaving(false);
    }
  }

  async function createCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catNameEn.trim()) return;
    setSavingCat(true);
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const slug = slugify(catNameEn);
      const { data, error } = await supabase
        .from("categories")
        .insert({
          name_en: catNameEn.trim(),
          name_si: catNameSi.trim() || null,
          name_ta: catNameTa.trim() || null,
          slug
        })
        .select("id, slug, name_en, name_si, name_ta")
        .single();

      if (error || !data) throw error || new Error("Could not create category.");
      setCategories((prev) =>
        [...prev, data as CategoryRow].sort((a, b) => a.name_en.localeCompare(b.name_en))
      );
      setCatNameEn("");
      setCatNameSi("");
      setCatNameTa("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not create category.");
    } finally {
      setSavingCat(false);
    }
  }

  async function deleteCategory(id: string) {
    setErrorMsg(null);
    const supabase = createClient();
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message || "Could not delete category.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  const totalRevenueLkr = useMemo(
    () => orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total_lkr, 0),
    [orders]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).length,
    [products]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "pending").length,
    [orders]
  );

  const orderSegments: OrderStatusSegment[] = useMemo(
    () =>
      ORDER_STATUSES.map((status) => ({
        key: status,
        label: status,
        count: orders.filter((o) => o.status === status).length,
        barClass: STATUS_BAR_CLASS[status] ?? "bg-blue-400"
      })),
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (productFilter === "active" && !p.is_active) return false;
      if (productFilter === "hidden" && p.is_active) return false;
      if (productFilter === "low" && p.stock > LOW_STOCK_THRESHOLD) return false;
      if (productFilter === "featured" && !p.is_featured) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          (p.brand ?? "").toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, productQuery, productFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "all") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  return (
    <main className="page-shell min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <div className="dash-card-in flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={14} /> Back to store
            </Link>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
              Admin <span className="text-gradient-blue">Control Center</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Manage products, photos, stock, categories, and islandwide orders.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-60"
            >
              <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh data"}
            </button>
          )}
        </div>

        {loading ? (
          <AdminDashboardSkeleton />
        ) : !isAdmin ? (
          <div className="glass-card dash-card-in mt-8 rounded-[2rem] p-8 sm:p-12">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/15 text-amber-400">
                <ShieldAlert size={32} />
              </div>
              <h2 className="mt-5 text-2xl font-black text-white">Owner / Admin access required</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {errorMsg ||
                  "Sign in with a store owner account whose profile role is set to 'admin' in Supabase."}
              </p>
              <Link
                href="/login?next=/admin"
                className="mt-6 inline-block rounded-full bg-blue-600 px-7 py-3.5 text-xs font-bold text-white transition hover:bg-blue-500"
              >
                Sign in to Admin
              </Link>
            </div>

            <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-white/10 bg-black/30 p-5 text-left text-xs leading-6 text-slate-300">
              <p className="font-bold uppercase tracking-wider text-blue-300">
                How to enable owner access (1 minute)
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-slate-400">
                <li>
                  Create an account on <code className="text-slate-200">/login</code> using the store
                  owner&apos;s email.
                </li>
                <li>
                  Open Supabase Dashboard → <strong className="text-slate-200">Table Editor → profiles</strong>.
                </li>
                <li>
                  Change that user&apos;s <code className="text-blue-300">role</code> column from{" "}
                  <code className="text-slate-200">customer</code> to{" "}
                  <code className="text-emerald-300">admin</code> and save.
                </li>
                <li>
                  Refresh <code className="text-slate-200">/admin</code> — the full product & order
                  manager unlocks immediately.
                </li>
              </ol>
            </div>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="dash-banner-in mt-6 flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="ml-4 font-bold text-rose-300 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Animated KPI Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-card glass-card-hover dash-card-in group rounded-3xl p-5">
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400">
                    <Box size={18} />
                  </span>
                  <SparklineBars values={[3, 5, 4, 7, Math.max(2, products.length)]} colorClass="bg-blue-400/80" />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Products
                  </p>
                  {lowStockCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      <AlertTriangle size={10} /> {lowStockCount} low
                    </span>
                  )}
                </div>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={products.length} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in group rounded-3xl p-5"
                style={{ animationDelay: "60ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/15 text-sky-400">
                    <ShoppingBag size={18} />
                  </span>
                  <SparklineBars values={[2, 4, 3, 6, Math.max(2, orderCount)]} colorClass="bg-sky-400/80" />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Orders
                  </p>
                  {pendingOrdersCount > 0 && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      {pendingOrdersCount} pending
                    </span>
                  )}
                </div>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={orderCount} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in group rounded-3xl p-5"
                style={{ animationDelay: "120ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Wallet size={18} />
                  </span>
                  <SparklineBars values={[3, 4, 6, 5, 8]} colorClass="bg-emerald-400/80" />
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Active Revenue
                </p>
                <p className="mt-1 text-2xl font-black text-white">
                  <AnimatedCounter value={totalRevenueLkr} formatter={formatLkr} />
                </p>
              </div>

              <div
                className="glass-card glass-card-hover dash-card-in group rounded-3xl p-5"
                style={{ animationDelay: "180ms" }}
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15 text-indigo-400">
                    <Users size={18} />
                  </span>
                  <SparklineBars values={[1, 2, 3, 4, Math.max(2, customerCount)]} colorClass="bg-indigo-400/80" />
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Customers
                </p>
                <p className="mt-1 text-3xl font-black text-white">
                  <AnimatedCounter value={customerCount} />
                </p>
              </div>
            </div>

            {/* Order Fulfillment Visual Breakdown */}
            <OrderStatusBreakdown segments={orderSegments} total={orders.length} />

            {/* Tabs */}
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("products")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  tab === "products"
                    ? "bg-blue-600 text-white shadow-[0_8px_24px_rgba(37,133,255,0.35)]"
                    : "border border-white/12 bg-white/[0.02] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                Products & Stock ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("orders")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  tab === "orders"
                    ? "bg-blue-600 text-white shadow-[0_8px_24px_rgba(37,133,255,0.35)]"
                    : "border border-white/12 bg-white/[0.02] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                Orders ({orderCount})
              </button>
              <button
                type="button"
                onClick={() => setTab("categories")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  tab === "categories"
                    ? "bg-blue-600 text-white shadow-[0_8px_24px_rgba(37,133,255,0.35)]"
                    : "border border-white/12 bg-white/[0.02] text-slate-300 hover:bg-white/[0.07]"
                }`}
              >
                Categories ({categories.length})
              </button>
            </div>

            {tab === "products" && (
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_.85fr] lg:items-start">
                {/* Product List */}
                <section className="glass-card dash-card-in rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-white">Catalog & Inventory</h2>
                    <div className="flex items-center gap-2 rounded-full border border-white/12 bg-black/35 px-3.5 py-2">
                      <Search size={14} className="text-slate-400" />
                      <input
                        type="text"
                        value={productQuery}
                        onChange={(e) => setProductQuery(e.target.value)}
                        placeholder="Search products..."
                        className="w-36 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none sm:w-44"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "active", label: "Active" },
                        { id: "hidden", label: "Hidden" },
                        { id: "low", label: `Low stock (${lowStockCount})` },
                        { id: "featured", label: "Featured" }
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setProductFilter(f.id)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                          productFilter === f.id
                            ? "bg-blue-500/25 text-blue-200 ring-1 ring-blue-400/40"
                            : "border border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredProducts.length === 0 ? (
                    <p className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] p-6 text-center text-sm text-slate-400">
                      {products.length === 0 ? (
                        <>
                          No products yet. Add your first item using the form or run{" "}
                          <code className="text-blue-300">supabase/seed_sample.sql</code>.
                        </>
                      ) : (
                        "No products match your search/filter."
                      )}
                    </p>
                  ) : (
                    <div className="mt-5 space-y-3">
                      {filteredProducts.map((row, idx) => {
                        const stockTone =
                          row.stock <= 0
                            ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                            : row.stock <= LOW_STOCK_THRESHOLD
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";

                        return (
                          <div
                            key={row.id}
                            className={`dash-row-in flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                              editingId === row.id
                                ? "border-blue-500/50 bg-blue-500/10"
                                : "border-white/10 bg-white/[0.02] hover:border-white/20"
                            }`}
                            style={{ animationDelay: `${Math.min(idx * 35, 280)}ms` }}
                          >
                            <img
                              src={row.image_url}
                              alt={row.name}
                              className="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-[#060c18] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusPulseDot
                                  status={row.is_active ? "active" : "hidden"}
                                  pulse={row.is_active}
                                />
                                <p className="truncate text-sm font-bold text-white">{row.name}</p>
                                {row.is_featured && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                    <Star size={10} className="fill-amber-300" /> Featured
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {row.brand || "Cell Mart"} • {row.category_name}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-bold text-blue-300">
                                  {formatLkr(row.price_lkr)}
                                </span>
                                {row.compare_at_price_lkr && (
                                  <span className="text-[11px] text-slate-500 line-through">
                                    {formatLkr(row.compare_at_price_lkr)}
                                  </span>
                                )}
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stockTone}`}
                                >
                                  {row.stock <= 0 ? "Out of stock" : `${row.stock} in stock`}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleFeatured(row)}
                                title={row.is_featured ? "Unfeature" : "Mark featured"}
                                className={`grid h-8 w-8 place-items-center rounded-full border transition ${
                                  row.is_featured
                                    ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
                                    : "border-white/12 text-slate-400 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                <Star size={14} className={row.is_featured ? "fill-amber-300" : ""} />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleActive(row)}
                                title={row.is_active ? "Hide from store" : "Publish to store"}
                                className="grid h-8 w-8 place-items-center rounded-full border border-white/12 text-slate-300 transition hover:bg-white/10 hover:text-white"
                              >
                                {row.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditProduct(row)}
                                title="Edit product"
                                className="grid h-8 w-8 place-items-center rounded-full border border-white/12 text-blue-300 transition hover:bg-blue-500/20"
                              >
                                <Pencil size={14} />
                              </button>
                              {confirmDeleteId === row.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => deleteProduct(row.id)}
                                    className="rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-500"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="rounded-full border border-white/15 px-2 py-1 text-[10px] font-semibold text-slate-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(row.id)}
                                  title="Delete product"
                                  className="grid h-8 w-8 place-items-center rounded-full border border-white/12 text-rose-400 transition hover:bg-rose-500/20"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Add / Edit Product Form */}
                <form
                  onSubmit={submitProduct}
                  className="glass-card dash-card-in rounded-3xl p-5 sm:p-6"
                  style={{ animationDelay: "90ms" }}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                      {editingId ? (
                        <>
                          <Pencil size={18} className="text-blue-400" /> Edit product
                        </>
                      ) : (
                        <>
                          <PlusCircle size={18} className="text-blue-400" /> Add new product
                        </>
                      )}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/10"
                      >
                        <X size={12} /> Cancel
                      </button>
                    )}
                  </div>

                  {/* Live Image Preview */}
                  <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#060c18]">
                    <img
                      src={newImage || "/images/hero-phone.jpg"}
                      alt="Product preview"
                      className="h-44 w-full object-cover"
                    />
                  </div>

                  <div className="mt-4 space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                        Product name *
                      </span>
                      <input
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="e.g. iPhone 16 Pro Max (256GB)"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                          Brand
                        </span>
                        <input
                          value={newBrand}
                          onChange={(e) => setNewBrand(e.target.value)}
                          placeholder="Apple, Samsung..."
                          className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                          Category
                        </span>
                        <select
                          value={newCategoryId}
                          onChange={(e) => setNewCategoryId(e.target.value)}
                          className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-3 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        >
                          <option value="">Uncategorized</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name_en}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                          Price (LKR) *
                        </span>
                        <input
                          required
                          type="number"
                          min="0"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          placeholder="389900"
                          className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                          Compare price
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={newComparePrice}
                          onChange={(e) => setNewComparePrice(e.target.value)}
                          placeholder="Optional"
                          className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                        Stock quantity
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={newStock}
                        onChange={(e) => setNewStock(e.target.value)}
                        placeholder="10"
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </label>

                    <div className="space-y-2">
                      <span className="block text-[11px] font-semibold text-slate-400">
                        Product photo
                      </span>
                      <select
                        value={PRESET_IMAGES.some((p) => p.value === newImage) ? newImage : "custom"}
                        onChange={(e) => {
                          if (e.target.value !== "custom") setNewImage(e.target.value);
                        }}
                        className="w-full rounded-2xl border border-white/12 bg-[#070d1a] px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      >
                        {PRESET_IMAGES.map((p) => (
                          <option key={p.value} value={p.value}>
                            Preset: {p.label}
                          </option>
                        ))}
                        {!PRESET_IMAGES.some((p) => p.value === newImage) && (
                          <option value="custom">Custom / Uploaded photo</option>
                        )}
                      </select>

                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-blue-400/40 bg-blue-500/5 px-4 py-3 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/10">
                        <Upload size={14} />
                        {uploadingImg ? "Uploading photo..." : "Upload photo from phone / PC"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImg}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-slate-400">
                        Description (English)
                      </span>
                      <textarea
                        rows={3}
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Specs, warranty, box contents..."
                        className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </label>

                    <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={newIsActive}
                          onChange={(e) => setNewIsActive(e.target.checked)}
                          className="accent-blue-500"
                        />
                        Publish live
                      </label>
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={newIsFeatured}
                          onChange={(e) => setNewIsFeatured(e.target.checked)}
                          className="accent-amber-400"
                        />
                        Show as Featured
                      </label>
                    </div>
                  </div>

                  {formMsg && (
                    <p
                      className={`dash-banner-in mt-4 flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${
                        formMsg.type === "ok"
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                      }`}
                    >
                      {formMsg.type === "ok" && <CheckCircle2 size={14} />}
                      {formMsg.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving || uploadingImg}
                    className="mt-4 w-full rounded-full bg-blue-600 py-3.5 text-xs font-bold text-white shadow-[0_10px_28px_rgba(37,133,255,0.28)] transition hover:-translate-y-0.5 hover:bg-blue-500 disabled:opacity-60"
                  >
                    {saving
                      ? editingId
                        ? "Saving changes..."
                        : "Publishing..."
                      : editingId
                        ? "Save changes"
                        : "Publish product"}
                  </button>
                </form>
              </div>
            )}

            {tab === "orders" && (
              <section className="glass-card dash-card-in mt-6 rounded-3xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-white">Customer Orders</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {["all", ...ORDER_STATUSES].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderFilter(st)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition ${
                          orderFilter === st
                            ? "bg-blue-600 text-white"
                            : "border border-white/10 text-slate-400 hover:text-white"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
                    No {orderFilter === "all" ? "" : orderFilter} orders yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {filteredOrders.map((ord, idx) => {
                      const isExpanded = expandedOrderId === ord.id;
                      const badgeStyle = STATUS_BADGE[ord.status] ?? STATUS_BADGE.pending;
                      return (
                        <div
                          key={ord.id}
                          className="dash-row-in overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]"
                          style={{ animationDelay: `${Math.min(idx * 35, 280)}ms` }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                              className="flex flex-1 items-center gap-3 text-left"
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-500/15 text-blue-300">
                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                              </span>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <StatusPulseDot
                                    status={ord.status}
                                    pulse={ord.status !== "cancelled" && ord.status !== "delivered"}
                                  />
                                  <span className="text-sm font-black text-white">
                                    {ord.order_number}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}
                                  >
                                    {ord.status}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  {ord.addresses?.recipient_name ?? "Customer"} •{" "}
                                  {ord.addresses?.district ?? "Sri Lanka"} •{" "}
                                  {new Date(ord.created_at).toLocaleDateString("en-LK", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                  })}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-3">
                              <span className="text-sm font-black text-white">
                                {formatLkr(ord.total_lkr)}
                              </span>
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                                aria-label={`Status for order ${ord.order_number}`}
                                className="rounded-xl border border-white/15 bg-[#070d1a] px-3 py-1.5 text-xs font-semibold capitalize text-white focus:border-blue-500 focus:outline-none"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="grid gap-5 border-t border-white/10 bg-black/25 p-4 text-xs sm:grid-cols-2">
                              <div>
                                <p className="font-bold uppercase tracking-wider text-slate-400">
                                  Delivery details
                                </p>
                                {ord.addresses ? (
                                  <div className="mt-2 space-y-1 text-slate-300">
                                    <p className="font-semibold text-white">
                                      {ord.addresses.recipient_name}
                                    </p>
                                    <p>
                                      {ord.addresses.line1}
                                      {ord.addresses.line2 ? `, ${ord.addresses.line2}` : ""}
                                    </p>
                                    <p>
                                      {ord.addresses.city}, {ord.addresses.district}
                                      {ord.addresses.postal_code
                                        ? ` ${ord.addresses.postal_code}`
                                        : ""}
                                    </p>
                                    <div className="flex flex-wrap gap-2 pt-2">
                                      <a
                                        href={`tel:${ord.addresses.phone}`}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                                      >
                                        <Phone size={12} /> {ord.addresses.phone}
                                      </a>
                                      <a
                                        href={buildCustomerWhatsAppUrl(
                                          ord.addresses.phone,
                                          ord.order_number
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                                      >
                                        <MessageCircle size={12} /> WhatsApp customer
                                      </a>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="mt-2 text-slate-500">No address attached.</p>
                                )}
                                {ord.customer_note && (
                                  <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-amber-200">
                                    Note: {ord.customer_note}
                                  </p>
                                )}
                              </div>

                              <div>
                                <p className="font-bold uppercase tracking-wider text-slate-400">
                                  Items ordered
                                </p>
                                <div className="mt-2 space-y-2">
                                  {ord.order_items.map((item) => (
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
                                  <div className="border-t border-white/10 pt-2 text-slate-400">
                                    <div className="flex justify-between">
                                      <span>Subtotal</span>
                                      <span>{formatLkr(ord.subtotal_lkr)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Delivery</span>
                                      <span>{formatLkr(ord.delivery_fee_lkr)}</span>
                                    </div>
                                    <div className="mt-1 flex justify-between text-sm font-black text-white">
                                      <span>Total</span>
                                      <span>{formatLkr(ord.total_lkr)}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {tab === "categories" && (
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_.8fr] lg:items-start">
                <section className="glass-card dash-card-in rounded-3xl p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-white">Store Categories</h2>
                  {categories.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-400">No categories yet.</p>
                  ) : (
                    <div className="mt-4 divide-y divide-white/8">
                      {categories.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between gap-4 py-3.5"
                        >
                          <div>
                            <p className="text-sm font-bold text-white">{cat.name_en}</p>
                            <p className="text-[11px] text-slate-400">
                              {[cat.name_si, cat.name_ta].filter(Boolean).join(" • ") || cat.slug}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteCategory(cat.id)}
                            title="Delete category"
                            className="grid h-8 w-8 place-items-center rounded-full border border-white/12 text-rose-400 hover:bg-rose-500/20"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <form
                  onSubmit={createCategory}
                  className="glass-card dash-card-in rounded-3xl p-5 sm:p-6"
                  style={{ animationDelay: "90ms" }}
                >
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <FolderPlus size={18} className="text-blue-400" /> Add category
                  </h2>
                  <div className="mt-4 space-y-3">
                    <input
                      required
                      value={catNameEn}
                      onChange={(e) => setCatNameEn(e.target.value)}
                      placeholder="Category name (English) *"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      value={catNameSi}
                      onChange={(e) => setCatNameSi(e.target.value)}
                      placeholder="Sinhala name (optional)"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      value={catNameTa}
                      onChange={(e) => setCatNameTa(e.target.value)}
                      placeholder="Tamil name (optional)"
                      className="w-full rounded-2xl border border-white/12 bg-black/35 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingCat}
                    className="mt-4 w-full rounded-full bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-60"
                  >
                    {savingCat ? "Adding..." : "Add category"}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </main>
  );
}
