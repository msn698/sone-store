import { describe, expect, it } from "vitest";
import { localDateString } from "@/lib/format";
import { addressSchema, cardSchema, contactSchema, giftCardSchema } from "./schemas";

const base = { name: "Leila Ahmed", line1: "Villa 12, Street 4", city: "Abu Dhabi", phone: "+971 50 123 4567" };

describe("address schema", () => {
  it("UAE needs an emirate and no postcode", () => {
    expect(addressSchema.safeParse({ ...base, country: "AE", region: "Abu Dhabi" }).success).toBe(true);
    const r = addressSchema.safeParse({ ...base, country: "AE" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["region"]);
  });
  it("checks postcode format per country", () => {
    expect(addressSchema.safeParse({ ...base, country: "GB", postcode: "EC1V 9HX" }).success).toBe(true);
    const bad = addressSchema.safeParse({ ...base, country: "GB", postcode: "12345" });
    expect(bad.error?.issues[0].message).toMatch(/Example: EC1V 9HX/);
    expect(addressSchema.safeParse({ ...base, country: "US", region: "New York", postcode: "10001" }).success).toBe(true);
  });
  it("accepts non-Latin names", () => {
    expect(addressSchema.safeParse({ ...base, name: "عائشة الحمادي", country: "AE", region: "Dubai" }).success).toBe(true);
  });
});

describe("card schema", () => {
  const ok = { number: "4242 4242 4242 4242", expiry: "12 / 30", cvc: "123", name: "Zoë Martín" };
  it("passes a good card", () => expect(cardSchema.safeParse(ok).success).toBe(true));
  it("Amex needs a 4-digit code", () => {
    const r = cardSchema.safeParse({ ...ok, number: "378282246310005" });
    expect(r.error?.issues[0].message).toMatch(/4-digit/);
  });
  it("rejects past expiry", () => {
    expect(cardSchema.safeParse({ ...ok, expiry: "01 / 20" }).error?.issues[0].message).toMatch(/passed/);
  });
});

describe("contact schema", () => {
  const msg = { topic: "order", name: "Ana Silva", email: "ana@example.com", message: "My order hasn't moved for two days.", consent: true };
  it("order topic needs an order number in the right format", () => {
    expect(contactSchema.safeParse(msg).success).toBe(false);
    expect(contactSchema.safeParse({ ...msg, orderId: "SN-7K2Q9M" }).success).toBe(true);
  });
  it("honeypot must stay empty", () => {
    expect(contactSchema.safeParse({ ...msg, orderId: "SN-7K2Q9M", website: "spam.biz" }).success).toBe(false);
  });
  it("warranty needs a serial", () => {
    expect(contactSchema.safeParse({ ...msg, topic: "warranty", serial: "H40-2611-7KQ2" }).success).toBe(true);
    expect(contactSchema.safeParse({ ...msg, topic: "warranty", serial: "123" }).success).toBe(false);
  });
});

describe("gift card schema", () => {
  const today = localDateString();
  const g = { amountUsd: 100, design: "trace", recipientName: "Sam Lee", recipientEmail: "sam@example.com", sendOn: today };
  it("accepts today", () => expect(giftCardSchema.safeParse(g).success).toBe(true));
  it("rejects amounts out of range", () => {
    expect(giftCardSchema.safeParse({ ...g, amountUsd: 20 }).success).toBe(false);
    expect(giftCardSchema.safeParse({ ...g, amountUsd: 5000 }).success).toBe(false);
  });
});
