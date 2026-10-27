"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/price";
import { useAddToBag } from "@/lib/bag-actions";
import { COLOURWAYS, imageFor, priceFor, stockFor } from "@/lib/catalog/products";
import type { ColourwayId, Product } from "@/lib/catalog/types";
import { impulse } from "@/lib/motion";
import { useStore } from "@/lib/store";
import { BuyBox, type Selection } from "./buy-box";
import { Gallery } from "./gallery";

/** Gallery + buy box share the selection; a slim bar takes over once the buy box scrolls away. */
export function ProductDetail({ product, rating }: { product: Product; rating: { average: number; count: number } }) {
  const firstInStock = product.colourways.find((c) => c.stock > 0)?.id ?? product.colourways[0].id;
  const [sel, setSel] = useState<Selection>({ colourway: firstInStock, variantId: product.variants?.options[0].id, qty: 1 });
  const addRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  const viewed = useStore((s) => s.viewed);

  useEffect(() => {
    viewed(product.slug);
    // ?colour=clay preselects a colourway (links from the hero and the bag).
    const c = new URLSearchParams(window.location.search).get("colour") as ColourwayId | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c && product.colourways.some((x) => x.id === c)) setSel((s) => ({ ...s, colourway: c }));
  }, [product, viewed]);

  useEffect(() => {
    const el = addRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [sel.colourway]);

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Gallery product={product} colourway={sel.colourway} />
        </div>
        <BuyBox product={product} sel={sel} setSel={setSel} rating={rating} addRef={addRef} />
      </div>
      <StickyBar product={product} sel={sel} visible={showBar} />
    </>
  );
}

function StickyBar({ product, sel, visible }: { product: Product; sel: Selection; visible: boolean }) {
  const addToBag = useAddToBag();
  const img = useRef<HTMLImageElement>(null);
  const soldOut = stockFor(product, sel.colourway) === 0;
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={impulse}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/92 backdrop-blur-md"
        >
          <div className="shell flex h-[72px] items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={img} src={imageFor(product, sel.colourway).replace(".webp", "-sm.webp")} alt="" className="hidden size-12 rounded-lg bg-surface object-contain sm:block" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{product.model}</p>
              <p className="truncate text-[0.82rem] text-ink-2">
                {COLOURWAYS[sel.colourway].name}
                {product.variants && ` · ${product.variants.options.find((o) => o.id === sel.variantId)?.label}`} · <Price usd={priceFor(product, sel.variantId)} />
              </p>
            </div>
            {soldOut ? (
              <Button variant="secondary" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Email me when it&rsquo;s back
              </Button>
            ) : (
              <Button onClick={() => addToBag({ slug: product.slug, colourway: sel.colourway, variantId: sel.variantId, qty: sel.qty }, img.current)}>Add to bag</Button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
