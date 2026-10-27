import { describe, expect, it } from "vitest";
import { ContactError, createDemoContactAdapter } from "./adapter";

const msg = { topic: "product" as const, name: "Ana", email: "ana@example.com", message: "Does the H/40 fit large heads?" };

describe("demo contact adapter", () => {
  it("returns a ticket", async () => {
    const a = createDemoContactAdapter({ latencyMs: () => 0, forceFail: () => false });
    const r = await a.send(msg);
    expect(r.ticket).toMatch(/^T-[A-Z0-9]{6}$/);
    expect(r.replyWithinHours).toBe(24);
  });

  it("fails for +fail emails", async () => {
    const a = createDemoContactAdapter({ latencyMs: () => 0, forceFail: () => false });
    await expect(a.send({ ...msg, email: "ana+fail@example.com" })).rejects.toBeInstanceOf(ContactError);
  });

  it("limits to three a minute", async () => {
    let now = 1_000_000;
    const a = createDemoContactAdapter({ latencyMs: () => 0, forceFail: () => false, now: () => now });
    await a.send(msg);
    await a.send(msg);
    await a.send(msg);
    await expect(a.send(msg)).rejects.toMatchObject({ kind: "rate-limit" });
    now += 61_000;
    await expect(a.send(msg)).resolves.toBeTruthy();
  });
});
