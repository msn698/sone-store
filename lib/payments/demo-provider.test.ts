import { describe, expect, it } from "vitest";
import { createDemoProvider } from "./demo-provider";

const provider = (forceFail = false) => createDemoProvider({ latencyMs: () => 0, forceFail: () => forceFail });
const card = (number: string) => ({
  method: "card" as const,
  amount: 44900,
  currency: "USD" as const,
  card: { number, expiry: "12 / 30", cvc: "123", name: "Test" },
});

describe("demo payment provider", () => {
  it("succeeds on 4242", async () => {
    const r = await provider().authorize(card("4242 4242 4242 4242"));
    expect(r.status).toBe("succeeded");
    if (r.status === "succeeded") expect(r.last4).toBe("4242");
  });

  it.each([
    ["4000000000000002", "card_declined"],
    ["4000000000009995", "insufficient_funds"],
    ["4000000000000069", "expired_card"],
    ["4000000000000127", "incorrect_cvc"],
  ])("fails %s with %s", async (number, code) => {
    const r = await provider().authorize(card(number));
    expect(r.status).toBe("failed");
    if (r.status === "failed") expect(r.code).toBe(code);
  });

  it("processing error fails once, then goes through on retry", async () => {
    const p = provider();
    const first = await p.authorize(card("4000000000000119"));
    expect(first.status === "failed" && first.retryable).toBe(true);
    expect((await p.authorize(card("4000000000000119"))).status).toBe("succeeded");
  });

  it("3-D Secure passes with 123456 and fails otherwise", async () => {
    const p = provider();
    const a = await p.authorize(card("4000002500003155"));
    expect(a.status).toBe("requires_action");
    if (a.status !== "requires_action") return;
    expect((await p.confirmChallenge(a.challengeId, "123456")).status).toBe("succeeded");

    const b = await p.authorize(card("4000002500003155"));
    if (b.status !== "requires_action") throw new Error("expected challenge");
    const wrong = await p.confirmChallenge(b.challengeId, "000000");
    expect(wrong.status === "failed" && wrong.code).toBe("authentication_failed");
    // A challenge can only be answered once.
    expect((await p.confirmChallenge(b.challengeId, "123456")).status).toBe("failed");
  });

  it("cash on delivery only in the UAE", async () => {
    const p = provider();
    expect((await p.authorize({ method: "cod", amount: 1000, currency: "AED", country: "AE" })).status).toBe("succeeded");
    expect((await p.authorize({ method: "cod", amount: 1000, currency: "USD", country: "US" })).status).toBe("failed");
  });

  it("pay in 4 caps at $3,000 in any currency", async () => {
    const p = provider();
    expect((await p.authorize({ method: "pay-in-4", amount: 299900, currency: "USD" })).status).toBe("succeeded");
    expect((await p.authorize({ method: "pay-in-4", amount: 1200000, currency: "AED" })).status).toBe("failed");
  });

  it("force-fail switch declines everything", async () => {
    expect((await provider(true).authorize(card("4242424242424242"))).status).toBe("failed");
  });
});
