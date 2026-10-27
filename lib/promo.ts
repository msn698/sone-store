export type PromoEffect =
  | { kind: "percent"; percent: number }
  | { kind: "fixed"; usdCents: number }
  | { kind: "free-shipping" };

export interface PromoCode {
  code: string;
  label: string;
  effect: PromoEffect;
  /** Minimum discountable subtotal, USD cents. */
  minUsd?: number;
  expires?: string;
  firstOrderOnly?: boolean;
}

// Demo codes, listed in the demo panel. Codes are case-insensitive.
export const PROMO_CODES: PromoCode[] = [
  { code: "SONE10", label: "10% off", effect: { kind: "percent", percent: 10 } },
  { code: "WELCOME15", label: "15% off your first order", effect: { kind: "percent", percent: 15 }, minUsd: 10000, firstOrderOnly: true },
  { code: "AUDIO50", label: "$50 off orders over $400", effect: { kind: "fixed", usdCents: 5000 }, minUsd: 40000 },
  { code: "FREESHIP", label: "Free shipping on any speed", effect: { kind: "free-shipping" } },
  { code: "EXPIRED20", label: "20% off", effect: { kind: "percent", percent: 20 }, expires: "2026-01-31" },
];

export type PromoCheck = { ok: true; promo: PromoCode } | { ok: false; error: string };

export interface PromoContext {
  /** Discountable subtotal (excludes gift cards), USD cents. */
  subtotalUsd: number;
  hasPreviousOrders: boolean;
  now?: Date;
}

export function normaliseCode(input: string) {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

export function checkPromo(input: string, ctx: PromoContext): PromoCheck {
  const code = normaliseCode(input);
  if (!code) return { ok: false, error: "Enter a code." };
  const promo = PROMO_CODES.find((p) => p.code === code);
  if (!promo) return { ok: false, error: `We don't recognise ${code}. Check for typos.` };
  const now = ctx.now ?? new Date();
  if (promo.expires && now > new Date(`${promo.expires}T23:59:59`)) {
    const ended = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(promo.expires));
    return { ok: false, error: `${code} ended on ${ended}.` };
  }
  if (promo.firstOrderOnly && ctx.hasPreviousOrders) {
    return { ok: false, error: `${code} is for a first order, and this browser already has one.` };
  }
  if (promo.minUsd && ctx.subtotalUsd < promo.minUsd) {
    return { ok: false, error: `${code} needs ${"$" + promo.minUsd / 100} or more in your bag, not counting gift cards.` };
  }
  return { ok: true, promo };
}
