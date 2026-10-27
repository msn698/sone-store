"use client";

import { productBySlug } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { ProductCard } from "./product-card";

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const hydrated = useHydrated();
  const recent = useStore((s) => s.recent);
  if (!hydrated) return null;
  const items = recent.filter((s) => s !== exclude).map(productBySlug).filter(Boolean).slice(0, 4) as Product[];
  if (!items.length) return null;
  return (
    <section className="shell py-16" aria-labelledby="recent-title">
      <h2 id="recent-title" className="display-s mb-6">
        Recently viewed
      </h2>
      <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {items.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
          </li>
        ))}
      </ul>
    </section>
  );
}
