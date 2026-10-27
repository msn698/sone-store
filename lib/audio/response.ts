/**
 * Frequency response of a biquad chain, computed the way the Web Audio API's
 * BiquadFilterNode does it (RBJ cookbook; lowpass/highpass Q in dB). The FR
 * charts and the listening bench share these filters, so what you see on the
 * curve is what you hear.
 */

export type FilterKind = "lowshelf" | "highshelf" | "peaking" | "lowpass" | "highpass";

export interface Filter {
  type: FilterKind;
  frequency: number;
  gain?: number;
  Q?: number;
}

export interface FrPoint {
  hz: number;
  db: number;
}

export const SAMPLE_RATE = 48000;
export const FR_MIN_HZ = 20;
export const FR_MAX_HZ = 20000;

type Coeffs = [b0: number, b1: number, b2: number, a0: number, a1: number, a2: number];

export function coefficients(f: Filter, fs = SAMPLE_RATE): Coeffs {
  const w0 = (2 * Math.PI * f.frequency) / fs;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const gain = f.gain ?? 0;
  const A = Math.pow(10, gain / 40);
  switch (f.type) {
    case "peaking": {
      const alpha = sin / (2 * (f.Q ?? 1));
      return [1 + alpha * A, -2 * cos, 1 - alpha * A, 1 + alpha / A, -2 * cos, 1 - alpha / A];
    }
    case "lowshelf": {
      // Web Audio fixes shelf slope S = 1
      const alpha = (sin / 2) * Math.SQRT2;
      const k = 2 * Math.sqrt(A) * alpha;
      return [
        A * (A + 1 - (A - 1) * cos + k),
        2 * A * (A - 1 - (A + 1) * cos),
        A * (A + 1 - (A - 1) * cos - k),
        A + 1 + (A - 1) * cos + k,
        -2 * (A - 1 + (A + 1) * cos),
        A + 1 + (A - 1) * cos - k,
      ];
    }
    case "highshelf": {
      const alpha = (sin / 2) * Math.SQRT2;
      const k = 2 * Math.sqrt(A) * alpha;
      return [
        A * (A + 1 + (A - 1) * cos + k),
        -2 * A * (A - 1 + (A + 1) * cos),
        A * (A + 1 + (A - 1) * cos - k),
        A + 1 - (A - 1) * cos + k,
        2 * (A - 1 - (A + 1) * cos),
        A + 1 - (A - 1) * cos - k,
      ];
    }
    case "lowpass":
    case "highpass": {
      const qLinear = Math.pow(10, (f.Q ?? -3.01) / 20);
      const alpha = sin / (2 * qLinear);
      const a: [number, number, number] = [1 + alpha, -2 * cos, 1 - alpha];
      return f.type === "lowpass"
        ? [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, ...a]
        : [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2, ...a];
    }
  }
}

/** Magnitude in dB of one filter at `hz`. */
export function magnitudeDb(f: Filter, hz: number, fs = SAMPLE_RATE): number {
  const [b0, b1, b2, a0, a1, a2] = coefficients(f, fs);
  const w = (2 * Math.PI * hz) / fs;
  const c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
  const nr = b0 + b1 * c1 + b2 * c2, ni = b1 * s1 + b2 * s2;
  const dr = a0 + a1 * c1 + a2 * c2, di = a1 * s1 + a2 * s2;
  return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
}

export function chainDb(filters: Filter[], hz: number): number {
  return filters.reduce((sum, f) => sum + magnitudeDb(f, hz), 0);
}

/** Log-spaced points from 20 Hz to 20 kHz. */
export function logFrequencies(count = 96, min = FR_MIN_HZ, max = FR_MAX_HZ): number[] {
  const lmin = Math.log10(min), lmax = Math.log10(max);
  return Array.from({ length: count }, (_, i) => Math.pow(10, lmin + ((lmax - lmin) * i) / (count - 1)));
}

export function responseCurve(filters: Filter[], count = 96): FrPoint[] {
  return logFrequencies(count).map((hz) => ({ hz, db: chainDb(filters, hz) }));
}

/** Map a frequency to 0..1 across the log axis. */
export function logX(hz: number, min = FR_MIN_HZ, max = FR_MAX_HZ): number {
  return (Math.log10(hz) - Math.log10(min)) / (Math.log10(max) - Math.log10(min));
}
