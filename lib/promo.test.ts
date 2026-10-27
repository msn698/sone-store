import { describe, expect, it } from "vitest";
import { checkPromo } from "./promo";

const ctx = { subtotalUsd: 44900, hasPreviousOrders: false, now: new Date("2026-10-26") };

describe("promo codes", () => {
  it("accepts known codes, any case and spacing", () => {
    const r = checkPromo(" sone 10 ", ctx);
    expect(r.ok && r.promo.code).toBe("SONE10");
  });
  it("rejects unknown codes", () => {
    const r = checkPromo("NOPE", ctx);
    expect(!r.ok && r.error).toMatch(/don't recognise NOPE/);
  });
  it("rejects expired codes with the end date", () => {
    const r = checkPromo("EXPIRED20", ctx);
    expect(!r.ok && r.error).toMatch(/ended on 31 January 2026/);
  });
  it("WELCOME15 is first-order only", () => {
    expect(checkPromo("WELCOME15", ctx).ok).toBe(true);
    expect(checkPromo("WELCOME15", { ...ctx, hasPreviousOrders: true }).ok).toBe(false);
  });
  it("enforces minimum spend", () => {
    expect(checkPromo("AUDIO50", { ...ctx, subtotalUsd: 39999 }).ok).toBe(false);
    expect(checkPromo("AUDIO50", { ...ctx, subtotalUsd: 40000 }).ok).toBe(true);
  });
  it("asks for a code when empty", () => {
    const r = checkPromo("   ", ctx);
    expect(!r.ok && r.error).toBe("Enter a code.");
  });
});
