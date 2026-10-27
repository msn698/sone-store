"use client";

import { useMemo } from "react";
import { productBySlug } from "./catalog/products";
import type { Product } from "./catalog/types";
import { useCurrency } from "./money";
import { computeTotals, type Totals } from "./pricing";
import { PROMO_CODES } from "./promo";
import type { Country, ShippingMethod } from "./shipping";
import { ownOrders, useStore, type BagLine } from "./store";

export interface ResolvedLine extends BagLine {
  product: Product;
  /** USD cents per unit. */
  unitUsd: number;
  variantLabel?: string;
}

export function resolveLine(l: BagLine): ResolvedLine | null {
  const product = productBySlug(l.slug);
  if (!product) return null;
  const variant = product.variants?.options.find((o) => o.id === l.variantId);
  const unitUsd = l.gift ? l.gift.amountUsd * 100 : variant?.price ?? product.price;
  return { ...l, product, unitUsd, variantLabel: variant?.label };
}

/** Bag lines with products resolved, plus totals in the visitor's currency. */
export function useBag(opts: { method?: ShippingMethod | null; country?: Country | null; cod?: boolean; giftCardUsd?: number } = {}) {
  const bag = useStore((s) => s.bag);
  const promoCode = useStore((s) => s.promoCode);
  const giftWrap = useStore((s) => s.giftWrap);
  const hasOrders = useStore((s) => ownOrders(s).length > 0);
  const currency = useCurrency();
  const lines = useMemo(() => bag.map(resolveLine).filter(Boolean) as ResolvedLine[], [bag]);
  const promo = PROMO_CODES.find((p) => p.code === promoCode) ?? null;
  const totals: Totals = useMemo(
    () =>
      computeTotals({
        lines: lines.map((l) => ({ unitUsd: l.unitUsd, qty: l.qty, digital: !!l.gift })),
        currency,
        promo,
        method: opts.method,
        country: opts.country,
        giftWrap,
        cod: opts.cod,
        giftCardUsd: opts.giftCardUsd,
      }),
    [lines, currency, promo, opts.method, opts.country, giftWrap, opts.cod, opts.giftCardUsd],
  );
  return { lines, totals, promo, hasOrders, currency };
}
