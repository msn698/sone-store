import { describe, expect, it } from "vitest";
import { computeTotals, payInFour } from "./pricing";
import { PROMO_CODES } from "./promo";
import { countryByCode, SHIPPING_METHODS } from "./shipping";

const standard = SHIPPING_METHODS[0];
const express = SHIPPING_METHODS[1];
const promo = (code: string) => PROMO_CODES.find((p) => p.code === code)!;

describe("computeTotals", () => {
  it("free standard shipping over $150, paid below", () => {
    const over = computeTotals({ lines: [{ unitUsd: 44900, qty: 1 }], currency: "USD", method: standard });
    expect(over.shipping).toBe(0);
    expect(over.shippingList).toBe(900);
    const under = computeTotals({ lines: [{ unitUsd: 5900, qty: 1 }], currency: "USD", method: standard });
    expect(under.shipping).toBe(900);
    expect(under.toFreeShipping).toBe(9100);
  });

  it("express is paid unless FREESHIP", () => {
    const base = { lines: [{ unitUsd: 44900, qty: 1 }], currency: "USD" as const, method: express };
    expect(computeTotals(base).shipping).toBe(1900);
    expect(computeTotals({ ...base, promo: promo("FREESHIP") }).shipping).toBe(0);
  });

  it("percent discounts skip gift cards", () => {
    const t = computeTotals({
      lines: [
        { unitUsd: 10000, qty: 2 },
        { unitUsd: 10000, qty: 1, digital: true },
      ],
      currency: "USD",
      promo: promo("SONE10"),
    });
    expect(t.subtotal).toBe(30000);
    expect(t.discount).toBe(2000);
  });

  it("adds tax on goods, shipping and wrap, after discount", () => {
    const t = computeTotals({
      lines: [{ unitUsd: 10000, qty: 1 }],
      currency: "USD",
      method: express,
      promo: promo("SONE10"),
      giftWrap: true,
      country: countryByCode("GB"),
    });
    // (10000 - 1000) + 1900 + 500 = 11400; 20% VAT = 2280
    expect(t.tax).toBe(2280);
    expect(t.total).toBe(11400 + 2280);
    expect(t.taxLabel).toBe("VAT");
  });

  it("gift-card-only bags have no shipping or tax", () => {
    const t = computeTotals({ lines: [{ unitUsd: 10000, qty: 1, digital: true }], currency: "USD", method: standard, country: countryByCode("US") });
    expect(t.hasPhysical).toBe(false);
    expect(t.shipping + t.tax).toBe(0);
    expect(t.total).toBe(10000);
  });

  it("converts unit prices first so lines add up in any currency", () => {
    const t = computeTotals({ lines: [{ unitUsd: 44900, qty: 2 }], currency: "EUR" });
    expect(t.subtotal).toBe(41300 * 2);
  });

  it("applies a gift card balance last, never below zero", () => {
    const t = computeTotals({ lines: [{ unitUsd: 3900, qty: 1 }], currency: "USD", method: standard, giftCardUsd: 5000 });
    expect(t.total).toBe(0);
    expect(t.giftCard).toBe(3900 + 900);
  });

  it("adds the COD fee", () => {
    const t = computeTotals({ lines: [{ unitUsd: 10000, qty: 1 }], currency: "AED", cod: true });
    expect(t.codFee).toBe(1100);
  });
});

describe("payInFour", () => {
  it("splits evenly, remainder first, two weeks apart", () => {
    const parts = payInFour(10001, new Date("2026-10-26"));
    expect(parts.map((p) => p.amount)).toEqual([2501, 2500, 2500, 2500]);
    expect(parts[1].date.toISOString().slice(0, 10)).toBe("2026-11-09");
  });
});
