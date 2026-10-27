"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { FrSparkline } from "@/components/charts/fr-chart";
import { IconHeart, IconHeartFilled, IconPlus } from "@/components/icons";
import { Badge } from "@/components/ui/controls";
import { Price } from "@/components/ui/price";
import { useAddToBag } from "@/lib/bag-actions";
import { COLOURWAYS, LOW_STOCK, stockFor } from "@/lib/catalog/products";
import type { ColourwayId, Product } from "@/lib/catalog/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

/** `morph` names the image for the card → product page view transition; only one card per product may set it. */
export function ProductCard({ product, priority, className, sizes, morph = false }: { product: Product; priority?: boolean; className?: string; sizes?: string; morph?: boolean }) {
  const firstInStock = product.colourways.find((c) => c.stock > 0)?.id ?? product.colourways[0].id;
  const [cw, setCw] = useState<ColourwayId>(firstInStock);
  const hydrated = useHydrated();
  const wished = useStore((s) => s.wishlist.includes(product.slug));
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useAddToBag();
  const imgRef = useRef<HTMLDivElement>(null);
  const stock = stockFor(product, cw);
  const href = product.category === "gift-cards" ? "/gift-cards/" : `/product/${product.slug}/`;
  const multi = product.colourways.length > 1;

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div ref={imgRef} className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-tile)] bg-surface">
        {product.category === "gift-cards" ? (
          <GiftCardArt />
        ) : (
          <>
            <ProductImage product={product} colourway={cw} priority={priority} sizes={sizes} transition={morph} className="transition-opacity duration-500 group-hover:opacity-0" />
            <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true">
              <ProductImage product={product} colourway={cw} angle="b" transition={false} sizes={sizes} alt="" />
            </div>
          </>
        )}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.badge && <Badge>{product.badge}</Badge>}
          {stock === 0 && <Badge tone="fault">Sold out</Badge>}
          {stock > 0 && stock <= LOW_STOCK && <Badge tone="fault">{stock} left</Badge>}
        </div>
        <button
          type="button"
          onClick={() => {
            const added = toggleWishlist(product.slug);
            toast({ title: added ? "Saved to your wishlist" : "Removed from your wishlist", body: product.name });
          }}
          aria-pressed={hydrated && wished}
          aria-label={hydrated && wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-2.5 top-2.5 z-10 inline-flex size-10 items-center justify-center rounded-full bg-surface/80 text-ink backdrop-blur transition-[scale,background-color] hover:bg-surface active:scale-90"
        >
          {hydrated && wished ? <IconHeartFilled className="text-trace" /> : <IconHeart />}
        </button>
        {product.category !== "gift-cards" && !product.variants && stock > 0 && (
          <button
            type="button"
            onClick={() => addToBag({ slug: product.slug, colourway: cw }, imgRef.current)}
            className="absolute bottom-3 right-3 z-10 inline-flex h-10 items-center gap-1.5 rounded-full bg-act pl-3 pr-4 text-sm text-act-ink opacity-0 shadow-lg transition-[opacity,translate] duration-200 focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:opacity-100 md:translate-y-2"
            aria-label={`Add ${product.name} in ${COLOURWAYS[cw].name} to bag`}
          >
            <IconPlus size={16} /> Add
          </button>
        )}
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="leading-tight">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none [&:focus-visible]:after:rounded-[var(--radius-tile)] [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-trace">
              <span className="display-s block">{product.model}</span>{" "}
              <span className="mt-0.5 block text-[0.92rem] text-ink-2">{product.name.replace(product.model, "").trim() || product.name}</span>
            </Link>
          </h3>
          <p className="mt-1 text-[0.82rem] text-ink-3">{product.cardNote}</p>
        </div>
        <Price usd={product.variants ? product.variants.options[product.variants.options.length - 1].price : product.price} from={!!product.variants || product.category === "gift-cards"} className="shrink-0 pt-0.5 text-[0.92rem]" />
      </div>

      <div className="relative z-10 mt-3 flex items-center justify-between gap-3">
        {multi ? (
          <div className="flex gap-1.5" role="group" aria-label={`${product.model} colours`}>
            {product.colourways.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCw(c.id)}
                aria-label={`Show ${COLOURWAYS[c.id].name}${c.stock === 0 ? " (sold out)" : ""}`}
                aria-pressed={cw === c.id}
                className={cn("size-[18px] rounded-full border border-black/10 outline-offset-2 transition-[outline-color]", cw === c.id ? "outline-[1.5px] outline-ink" : "outline-[1.5px] outline-transparent hover:outline-line-strong")}
                style={{ background: COLOURWAYS[c.id].hex }}
              />
            ))}
          </div>
        ) : (
          <span />
        )}
        {product.tuning.length > 0 && <FrSparkline filters={product.tuning} className="w-20 text-ink" />}
      </div>
    </article>
  );
}

export function GiftCardArt({ amount, design = "trace", className }: { amount?: string; design?: string; className?: string }) {
  const bg =
    design === "chamber"
      ? "radial-gradient(120% 90% at 20% 10%, #2a3038, #0e1013)"
      : design === "clay"
        ? "linear-gradient(135deg, #c39a7f, #8a634c)"
        : design === "sage"
          ? "linear-gradient(135deg, #a9b6a0, #6d7c66)"
          : "linear-gradient(135deg, #3355ff, #1a2a8a)";
  return (
    <div className={cn("absolute inset-0 grid place-items-center p-6", className)}>
      <div
        className="relative flex aspect-[1.586] w-full max-w-[320px] flex-col justify-between overflow-hidden rounded-2xl p-5 text-white shadow-[0_24px_50px_-20px_rgb(0_0_0/0.5)]"
        style={{ background: bg }}
      >
        <svg viewBox="0 0 300 60" className="absolute inset-x-0 bottom-10 h-14 w-full opacity-40" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 40 C 40 40, 60 22, 90 24 S 140 38, 170 30 S 220 10, 250 26 S 290 40, 300 34" fill="none" stroke="white" strokeWidth="1.5" />
        </svg>
        <span className="font-display text-2xl font-extrabold wdth-150">sone</span>
        <span className="data self-end text-lg">{amount ?? "Gift card"}</span>
      </div>
    </div>
  );
}
