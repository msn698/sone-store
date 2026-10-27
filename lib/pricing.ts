import { convert, type Currency } from "./currency";
import type { PromoCode } from "./promo";
import { FREE_SHIPPING_USD, type ShippingMethod, type Country } from "./shipping";

export interface PricingLine {
  unitUsd: number;
  qty: number;
  /** Gift cards: no shipping, no tax, never discounted. */
  digital?: boolean;
}

export interface PricingInput {
  lines: PricingLine[];
  currency: Currency;
  promo?: PromoCode | null;
  method?: ShippingMethod | null;
  country?: Country | null;
  giftWrap?: boolean;
  /** Cash on delivery handling fee applies. */
  cod?: boolean;
  /** Remaining gift card balance to apply, USD cents. */
  giftCardUsd?: number;
}

export interface Totals {
  currency: Currency;
  subtotal: number;
  discount: number;
  shipping: number;
  /** Shipping before any free-shipping rule, for the "was" price. */
  shippingList: number;
  giftWrap: number;
  codFee: number;
  tax: number;
  taxLabel: string;
  giftCard: number;
  total: number;
  freeShippingThreshold: number;
  /** Physical subtotal still needed for free standard shipping (0 when reached). */
  toFreeShipping: number;
  itemCount: number;
  hasPhysical: boolean;
}

export const GIFT_WRAP_USD = 500;
export const COD_FEE_USD = 300;

/**
 * All amounts are minor units of `currency`. Unit prices are converted first,
 * then summed, so the lines on screen always add up to the total.
 */
export function computeTotals(input: PricingInput): Totals {
  const { currency } = input;
  const c = (usd: number) => convert(usd, currency);

  let subtotal = 0;
  let physical = 0;
  let itemCount = 0;
  for (const l of input.lines) {
    const line = c(l.unitUsd) * l.qty;
    subtotal += line;
    if (!l.digital) physical += line;
    itemCount += l.qty;
  }
  const hasPhysical = physical > 0;

  let discount = 0;
  const effect = input.promo?.effect;
  if (effect?.kind === "percent") discount = Math.round((physical * effect.percent) / 100);
  if (effect?.kind === "fixed") discount = Math.min(physical, c(effect.usdCents));

  const threshold = c(FREE_SHIPPING_USD);
  const toFreeShipping = Math.max(0, threshold - physical);
  let shipping = 0;
  let shippingList = 0;
  if (hasPhysical && input.method) {
    shippingList = c(input.method.price);
    const freeStandard = input.method.id === "standard" && toFreeShipping === 0;
    shipping = effect?.kind === "free-shipping" || freeStandard ? 0 : shippingList;
  }

  const giftWrap = hasPhysical && input.giftWrap ? c(GIFT_WRAP_USD) : 0;
  const codFee = input.cod ? c(COD_FEE_USD) : 0;
  const taxable = Math.max(0, physical - discount) + shipping + giftWrap + codFee;
  const tax = input.country ? Math.round(taxable * input.country.tax.rate) : 0;

  const beforeGift = subtotal - discount + shipping + giftWrap + codFee + tax;
  const giftCard = Math.min(beforeGift, input.giftCardUsd ? c(input.giftCardUsd) : 0);

  return {
    currency,
    subtotal,
    discount,
    shipping,
    shippingList,
    giftWrap,
    codFee,
    tax,
    taxLabel: input.country?.tax.label ?? "Tax",
    giftCard,
    total: beforeGift - giftCard,
    freeShippingThreshold: threshold,
    toFreeShipping: hasPhysical ? toFreeShipping : 0,
    itemCount,
    hasPhysical,
  };
}

/** Split a total into four instalments, the first today; cents land on the first. */
export function payInFour(total: number, start = new Date()): { amount: number; date: Date }[] {
  const base = Math.floor(total / 4);
  const first = total - base * 3;
  return [0, 1, 2, 3].map((i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i * 14);
    return { amount: i === 0 ? first : base, date: d };
  });
}
