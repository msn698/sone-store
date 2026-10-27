export type Currency = "USD" | "EUR" | "GBP" | "AED";

// Fixed demo rates. A real store would fetch these or price each market by hand.
export const CURRENCIES: Record<Currency, { rate: number; locale: string; label: string }> = {
  USD: { rate: 1, locale: "en-US", label: "US dollar" },
  EUR: { rate: 0.92, locale: "en-IE", label: "Euro" },
  GBP: { rate: 0.79, locale: "en-GB", label: "Pound sterling" },
  AED: { rate: 3.6725, locale: "en-AE", label: "UAE dirham" },
};

export const CURRENCY_LIST = Object.keys(CURRENCIES) as Currency[];

/**
 * Convert USD cents to the target currency's minor units. Non-USD prices are
 * rounded to whole units so they look set by hand (€413, not €413.08).
 */
export function convert(usdCents: number, currency: Currency): number {
  if (currency === "USD") return Math.round(usdCents);
  return Math.round((usdCents * CURRENCIES[currency].rate) / 100) * 100;
}

export function formatMoney(minor: number, currency: Currency, opts: { forceCents?: boolean } = {}): string {
  const whole = minor % 100 === 0 && !opts.forceCents;
  return new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}
