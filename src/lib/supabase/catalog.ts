"use client";

import { createClient } from "./client";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  type CatalogCategory,
  type CatalogProduct
} from "../catalog";

interface DbCategory {
  id: string;
  slug: string;
  name_en: string;
  name_si: string | null;
  name_ta: string | null;
}

interface DbProduct {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  description_en: string | null;
  description_si: string | null;
  description_ta: string | null;
  price_lkr: number | string;
  compare_at_price_lkr: number | string | null;
  is_featured: boolean;
  categories: { slug: string; name_en: string } | { slug: string; name_en: string }[] | null;
  product_images: { image_url: string; sort_order: number }[] | null;
  inventory: { quantity: number } | { quantity: number }[] | null;
}

const categoryImageMap: Record<string, string> = {
  smartphones: "/images/hero-phone.jpg",
  tablets: "/images/tablet.jpg",
  "smart-watches": "/images/watch.jpg",
  accessories: "/images/charger.jpg"
};

function mapDbProduct(row: DbProduct): CatalogProduct {
  const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const inv = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
  const sortedImages = [...(row.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const categorySlug = cat?.slug ?? "smartphones";
  const imageUrl = sortedImages[0]?.image_url || categoryImageMap[categorySlug] || "/images/hero-phone.jpg";

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand || "Cell Mart",
    categorySlug,
    categoryName: cat?.name_en ?? "Devices",
    priceLkr: Number(row.price_lkr),
    compareAtPriceLkr: row.compare_at_price_lkr !== null ? Number(row.compare_at_price_lkr) : null,
    imageUrl,
    description: {
      en: row.description_en || "Premium verified device from Cell Mart Pro Sri Lanka.",
      si: row.description_si || row.description_en || "Cell Mart Pro වෙතින් විශ්වාසදායක උපාංගයකි.",
      ta: row.description_ta || row.description_en || "Cell Mart Pro இலிருந்து நம்பகமான சாதனம்."
    },
    specs: ["Verified Genuine", "Islandwide Delivery", "Warranty Included"],
    stock: inv?.quantity ?? 0,
    isFeatured: row.is_featured
  };
}

export async function fetchCatalog(): Promise<{
  products: CatalogProduct[];
  categories: CatalogCategory[];
  source: "supabase" | "demo";
}> {
  try {
    const supabase = createClient();
    const [prodRes, catRes] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, slug, name, brand, description_en, description_si, description_ta, price_lkr, compare_at_price_lkr, is_featured, categories(slug, name_en), product_images(image_url, sort_order), inventory(quantity)"
        )
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("id, slug, name_en, name_si, name_ta").order("name_en")
    ]);

    if (prodRes.error || !prodRes.data || prodRes.data.length === 0) {
      return { products: FALLBACK_PRODUCTS, categories: FALLBACK_CATEGORIES, source: "demo" };
    }

    const categories: CatalogCategory[] =
      catRes.data && catRes.data.length > 0
        ? (catRes.data as DbCategory[]).map((c) => ({
            slug: c.slug,
            name: {
              en: c.name_en,
              si: c.name_si || c.name_en,
              ta: c.name_ta || c.name_en
            },
            imageUrl: categoryImageMap[c.slug] || "/images/hero-phone.jpg"
          }))
        : FALLBACK_CATEGORIES;

    return {
      products: (prodRes.data as unknown as DbProduct[]).map(mapDbProduct),
      categories,
      source: "supabase"
    };
  } catch {
    return { products: FALLBACK_PRODUCTS, categories: FALLBACK_CATEGORIES, source: "demo" };
  }
}

export async function fetchProductBySlug(slug: string): Promise<CatalogProduct | null> {
  const { products } = await fetchCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}
