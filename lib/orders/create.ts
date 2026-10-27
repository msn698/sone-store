import type { ResolvedLine } from "@/lib/bag";
import { convert, type Currency } from "@/lib/currency";
import type { CardBrand } from "@/lib/payments/card";
import type { PaymentMethodId } from "@/lib/payments/provider";
import type { Totals } from "@/lib/pricing";
import type { ShippingSpeed } from "@/lib/shipping";
import { shortId } from "@/lib/utils";
import type { Address, Order } from "./types";

export function newOrderId() {
  return `SN-${shortId(6)}`;
}

export function giftCardCode() {
  return `SONE-${shortId(4)}-${shortId(4)}`;
}

export function buildOrder(input: {
  email: string;
  address?: Address;
  method?: ShippingSpeed;
  window?: { from: Date; to: Date };
  payment: { method: PaymentMethodId; paymentId: string; brand?: CardBrand; last4?: string };
  lines: ResolvedLine[];
  totals: Totals;
  currency: Currency;
  promoCode?: string | null;
  giftWrap?: boolean;
  giftMessage?: string;
}): Order {
  return {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    email: input.email.trim().toLowerCase(),
    address: input.totals.hasPhysical ? input.address : undefined,
    method: input.totals.hasPhysical ? input.method : undefined,
    deliveryFrom: input.window?.from.toISOString(),
    deliveryTo: input.window?.to.toISOString(),
    payment: input.payment,
    currency: input.currency,
    totals: input.totals,
    lines: input.lines.map((l) => ({
      key: l.key,
      slug: l.slug,
      name: l.gift ? `Gift card for ${l.gift.recipientName}` : l.product.name,
      model: l.product.model,
      colourway: l.colourway,
      variantId: l.variantId,
      variantLabel: l.variantLabel,
      qty: l.qty,
      unit: convert(l.unitUsd, input.currency),
      gift: l.gift,
    })),
    promoCode: input.promoCode ?? undefined,
    giftWrap: input.giftWrap,
    giftMessage: input.giftMessage || undefined,
    tracking: `SNX ${shortId(4)} ${shortId(4)} ${shortId(2)}`.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) % 10)),
    clockOffsetMs: 0,
    returns: [],
  };
}
