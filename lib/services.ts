"use client";

import { createDemoContactAdapter } from "./contact/adapter";
import { createDemoProvider } from "./payments/demo-provider";
import { demoFlags } from "./store";

/** Simulated network: ~1 s normally, ~3.5 s with "Slow network" on in the demo panel. */
export function demoLatency() {
  return (demoFlags().slowNetwork ? 3500 : 1000) + Math.round(Math.random() * 400);
}

// The two seams a buyer replaces with real services.
export const payments = createDemoProvider({
  latencyMs: demoLatency,
  forceFail: () => demoFlags().forcePaymentFail,
});

export const contact = createDemoContactAdapter({
  latencyMs: demoLatency,
  forceFail: () => demoFlags().forceContactFail,
});
