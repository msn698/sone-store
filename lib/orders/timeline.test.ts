import { describe, expect, it } from "vitest";
import { advanceBy, canCancel, canReturn, currentStage, STAGE_MS, timeline } from "./timeline";
import type { Order } from "./types";

const t0 = new Date("2026-10-26T10:00:00Z").getTime();
const order = (offset = 0, gift = false): Order => ({
  id: "SN-TEST01",
  createdAt: new Date(t0).toISOString(),
  email: "a@b.co",
  address: { name: "A", line1: "1 St", city: "Dubai", country: "AE", phone: "+971 50 000 0000", region: "Dubai" },
  payment: { method: "card", paymentId: "pay_x" },
  currency: "USD",
  totals: {} as Order["totals"],
  lines: [{ key: "k", slug: "h40", name: "H/40", model: "H/40", colourway: "ink", qty: 1, unit: 44900, ...(gift ? { gift: {} as never } : {}) }],
  tracking: "SN1",
  clockOffsetMs: offset,
  returns: [],
});

describe("order timeline", () => {
  it("moves one stage every two minutes", () => {
    expect(currentStage(order(), t0)).toBe("placed");
    expect(currentStage(order(), t0 + STAGE_MS)).toBe("packed");
    expect(currentStage(order(), t0 + 4 * STAGE_MS + 1)).toBe("delivered");
    expect(currentStage(order(), t0 + 99 * STAGE_MS)).toBe("delivered");
  });

  it("advance jumps exactly to the next stage", () => {
    const now = t0 + 30_000;
    const o = order();
    o.clockOffsetMs += advanceBy(o, now);
    expect(currentStage(o, now)).toBe("packed");
  });

  it("cancel only before packing, return only after delivery", () => {
    expect(canCancel(order(), t0)).toBe(true);
    expect(canCancel(order(STAGE_MS), t0)).toBe(false);
    expect(canReturn(order(), t0)).toBe(false);
    expect(canReturn(order(4 * STAGE_MS), t0)).toBe(true);
  });

  it("names the places on the route", () => {
    const events = timeline(order(2 * STAGE_MS), t0);
    expect(events.find((e) => e.stage === "shipped")?.place).toBe("Dubai South hub");
    expect(events.filter((e) => e.done)).toHaveLength(3);
  });

  it("gift cards are delivered by email after one stage", () => {
    expect(currentStage(order(0, true), t0)).toBe("placed");
    expect(currentStage(order(STAGE_MS, true), t0)).toBe("delivered");
  });
});
