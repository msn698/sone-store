"use client";

import { useCallback } from "react";
import { COLOURWAYS, imageFor, productBySlug, stockFor } from "./catalog/products";
import type { ColourwayId } from "./catalog/types";
import type { GiftCardDetails } from "./orders/types";
import { useStore } from "./store";
import { toast } from "./toast";
import { useUi } from "./ui";

/** Add to bag, fly the thumbnail to the bag icon, and confirm with a toast. */
export function useAddToBag() {
  const add = useStore((s) => s.addToBag);
  const launchFly = useUi((s) => s.launchFly);
  const open = useUi((s) => s.open);

  return useCallback(
    (
      input: { slug: string; colourway: ColourwayId; variantId?: string; qty?: number; gift?: GiftCardDetails },
      from?: HTMLElement | null,
      opts: { openBag?: boolean } = {},
    ) => {
      const p = productBySlug(input.slug);
      if (!p) return;
      if (!input.gift && stockFor(p, input.colourway) <= 0) {
        toast({ title: `${p.model} in ${COLOURWAYS[input.colourway].name} is sold out`, body: "Use “Email me” on the product page and we'll tell you when it's back.", tone: "error" });
        return;
      }
      add({ slug: input.slug, colourway: input.colourway, variantId: input.variantId, qty: input.qty ?? 1, gift: input.gift });
      const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (from && !reduce && !input.gift) launchFly(imageFor(p, input.colourway).replace(".webp", "-sm.webp"), from.getBoundingClientRect());
      if (opts.openBag) {
        open("bag");
        return;
      }
      const variant = p.variants?.options.find((o) => o.id === input.variantId);
      toast({
        title: "Added to your bag",
        body: input.gift ? `Gift card for ${input.gift.recipientName}` : `${p.name} · ${COLOURWAYS[input.colourway].name}${variant ? ` · ${variant.label}` : ""}`,
        action: { label: "View bag", onClick: () => open("bag") },
      });
    },
    [add, launchFly, open],
  );
}
