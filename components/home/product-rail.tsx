"use client";

import { useRef } from "react";
import { ProductCard } from "@/components/product/product-card";
import { IconArrowLeft, IconArrowRight } from "@/components/icons";
import { productBySlug } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";

/** Horizontal, scroll-snapping rail of product cards with previous/next buttons. */
export function ProductRail({ slugs, label }: { slugs: string[]; label: string }) {
  const scroller = useRef<HTMLUListElement>(null);
  const products = slugs.map((s) => productBySlug(s)).filter(Boolean) as Product[];
  const page = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="relative">
      <div className="mb-5 flex justify-end gap-2">
        <button type="button" onClick={() => page(-1)} aria-label={`Scroll ${label} back`} className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong hover:border-ink">
          <IconArrowLeft size={18} />
        </button>
        <button type="button" onClick={() => page(1)} aria-label={`Scroll ${label} forward`} className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong hover:border-ink">
          <IconArrowRight size={18} />
        </button>
      </div>
      <ul
        ref={scroller}
        aria-label={label}
        data-lenis-prevent-wheel=""
        className="-mx-[clamp(1rem,3.2vw,2.75rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1rem,3.2vw,2.75rem)] pb-4 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p) => (
          <li key={p.slug} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-[calc((100%-3*1.5rem)/3.6)]">
            <ProductCard product={p} morph sizes="(min-width: 1024px) 28vw, 72vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
