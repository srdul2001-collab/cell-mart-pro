import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { FALLBACK_PRODUCTS } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cell-mart-pro.vercel.app";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/shop",
    "/cart",
    "/checkout",
    "/login"
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8
  }));

  let productSlugs: string[] = FALLBACK_PRODUCTS.map((p) => p.slug);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && supabaseKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data } = await supabase.from("products").select("slug").eq("is_active", true);
      if (data && data.length > 0) {
        productSlugs = data.map((p) => p.slug);
      }
    } catch {
      // Keep fallback product slugs if Supabase is unreachable during build
    }
  }

  const productRoutes: MetadataRoute.Sitemap = productSlugs.map((slug) => ({
    url: `${baseUrl}/products/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7
  }));

  return [...staticRoutes, ...productRoutes];
}
