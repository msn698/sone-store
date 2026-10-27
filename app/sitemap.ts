import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/catalog/journal";
import { LEGAL } from "@/lib/catalog/legal";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog/products";

export const dynamic = "force-static";

const BASE = "https://sone.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/shop/",
    ...CATEGORIES.filter((c) => c.id !== "gift-cards").map((c) => `/shop/${c.id}/`),
    ...PRODUCTS.filter((p) => p.category !== "gift-cards").map((p) => `/product/${p.slug}/`),
    "/gift-cards/",
    "/journal/",
    ...POSTS.map((p) => `/journal/${p.slug}/`),
    "/about/",
    "/support/",
    "/contact/",
    "/track/",
    "/returns/",
    ...LEGAL.map((d) => `/legal/${d.slug}/`),
  ];
  return paths.map((p) => ({ url: `${BASE}${p}` }));
}
