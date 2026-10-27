import { describe, expect, it } from "vitest";
import { checkExpiry, detectBrand, formatCardNumber, formatExpiry, luhn, validCardNumber } from "./card";

describe("card helpers", () => {
  it("detects brands from the first digits", () => {
    expect(detectBrand("4242")).toBe("visa");
    expect(detectBrand("5555 5555")).toBe("mastercard");
    expect(detectBrand("2221 00")).toBe("mastercard");
    expect(detectBrand("3782")).toBe("amex");
    expect(detectBrand("6011")).toBe("discover");
    expect(detectBrand("9999")).toBe("unknown");
  });

  it("checks Luhn", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(luhn("4242424242424241")).toBe(false);
    expect(validCardNumber("4000 0025 0000 3155")).toBe(true);
    expect(validCardNumber("378282246310005")).toBe(true);
    expect(validCardNumber("4242 4242 4242")).toBe(false);
  });

  it("groups digits like the printed card", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatCardNumber("378282246310005")).toBe("3782 822463 10005");
    expect(formatCardNumber("42 42a")).toBe("4242");
  });

  it("formats expiry as you type", () => {
    expect(formatExpiry("1")).toBe("1");
    expect(formatExpiry("4")).toBe("04 / ");
    expect(formatExpiry("12")).toBe("12 / ");
    expect(formatExpiry("12 / 2")).toBe("12 / 2");
    expect(formatExpiry("1228")).toBe("12 / 28");
  });

  it("checks expiry against today", () => {
    const now = new Date(2026, 9, 26);
    expect(checkExpiry("10 / 26", now)).toBe("ok");
    expect(checkExpiry("09 / 26", now)).toBe("past");
    expect(checkExpiry("13 / 27", now)).toBe("invalid");
    expect(checkExpiry("12 / 2", now)).toBe("invalid");
  });
});
