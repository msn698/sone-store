import { describe, expect, it } from "vitest";
import { chainDb, logFrequencies, logX, magnitudeDb, responseCurve } from "./response";

describe("biquad response", () => {
  it("peaking filter hits its gain at the centre frequency", () => {
    expect(magnitudeDb({ type: "peaking", frequency: 1000, gain: 6, Q: 1 }, 1000)).toBeCloseTo(6, 1);
    expect(magnitudeDb({ type: "peaking", frequency: 1000, gain: -4, Q: 2 }, 1000)).toBeCloseTo(-4, 1);
  });

  it("shelves reach full gain far past the corner and none far before it", () => {
    const low = { type: "lowshelf" as const, frequency: 200, gain: 5 };
    expect(magnitudeDb(low, 20)).toBeCloseTo(5, 0);
    expect(magnitudeDb(low, 10000)).toBeCloseTo(0, 1);
    const high = { type: "highshelf" as const, frequency: 4000, gain: -3 };
    expect(magnitudeDb(high, 18000)).toBeCloseTo(-3, 0);
    expect(magnitudeDb(high, 50)).toBeCloseTo(0, 1);
  });

  it("highpass is about -3 dB at the corner with the default Q and passes highs", () => {
    const hp = { type: "highpass" as const, frequency: 60 };
    expect(magnitudeDb(hp, 60)).toBeCloseTo(-3, 0);
    expect(magnitudeDb(hp, 5000)).toBeCloseTo(0, 1);
    expect(magnitudeDb(hp, 20)).toBeLessThan(-12);
  });

  it("an empty chain is flat", () => {
    expect(chainDb([], 440)).toBe(0);
    expect(responseCurve([], 8).every((p) => p.db === 0)).toBe(true);
  });

  it("log axis runs 20 Hz to 20 kHz", () => {
    const f = logFrequencies(4);
    expect(f[0]).toBeCloseTo(20);
    expect(f[3]).toBeCloseTo(20000);
    expect(logX(20)).toBe(0);
    expect(logX(20000)).toBeCloseTo(1);
    expect(logX(632.4555)).toBeCloseTo(0.5, 3);
  });
});
