import { describe, expect, it } from "vitest";
import { countryByCode, deliveryWindow, methodsFor, minutesToCutoff, SHIPPING_METHODS } from "./shipping";

const nl = countryByCode("NL")!;
const ae = countryByCode("AE")!;
const sa = countryByCode("SA")!;

describe("shipping", () => {
  it("next day only where offered", () => {
    expect(methodsFor(nl).map((m) => m.id)).toContain("next-day");
    expect(methodsFor(countryByCode("DE")!).map((m) => m.id)).not.toContain("next-day");
  });

  it("before cutoff on a Monday: standard 3–5 business days", () => {
    const monday = new Date(2026, 9, 26, 10, 0);
    const w = deliveryWindow(SHIPPING_METHODS[0], nl, monday);
    expect(w.from.getDate()).toBe(29); // Thu
    expect(w.to.getDate()).toBe(2); // next Mon (skips weekend)
  });

  it("after cutoff dispatches next business day", () => {
    const friday = new Date(2026, 9, 30, 16, 0);
    const w = deliveryWindow(SHIPPING_METHODS[2], nl, friday);
    // dispatch Mon 2 Nov, next day Tue 3 Nov
    expect(w.from.getDate()).toBe(3);
  });

  it("uses the country's own weekend", () => {
    // Saudi weekend is Fri–Sat. Thursday after cutoff → dispatch Sunday.
    const thursday = new Date(2026, 9, 29, 15, 0);
    const w = deliveryWindow(SHIPPING_METHODS[1], sa, thursday);
    expect(w.from.getDay()).not.toBe(5);
    expect(w.from.getDay()).not.toBe(6);
    expect(ae.cashOnDelivery).toBe(true);
  });

  it("counts down to the 14:00 cutoff", () => {
    expect(minutesToCutoff(new Date(2026, 9, 26, 12, 30))).toBe(90);
    expect(minutesToCutoff(new Date(2026, 9, 26, 14, 1))).toBeNull();
  });
});
