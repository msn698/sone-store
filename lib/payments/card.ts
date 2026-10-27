export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown";

interface BrandRule {
  brand: Exclude<CardBrand, "unknown">;
  label: string;
  pattern: RegExp;
  lengths: number[];
  cvc: number;
  /** Digit groups for display: 4-4-4-4 or Amex 4-6-5. */
  gaps: number[];
}

const BRANDS: BrandRule[] = [
  { brand: "amex", label: "American Express", pattern: /^3[47]/, lengths: [15], cvc: 4, gaps: [4, 6, 5] },
  { brand: "visa", label: "Visa", pattern: /^4/, lengths: [13, 16, 19], cvc: 3, gaps: [4, 4, 4, 4, 3] },
  {
    brand: "mastercard",
    label: "Mastercard",
    pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
    lengths: [16],
    cvc: 3,
    gaps: [4, 4, 4, 4],
  },
  { brand: "discover", label: "Discover", pattern: /^(6011|65|64[4-9])/, lengths: [16, 19], cvc: 3, gaps: [4, 4, 4, 4, 3] },
];

export const digitsOnly = (s: string) => s.replace(/\D/g, "");

export function brandRule(number: string): BrandRule | undefined {
  const d = digitsOnly(number);
  return BRANDS.find((b) => b.pattern.test(d));
}

export function detectBrand(number: string): CardBrand {
  return brandRule(number)?.brand ?? "unknown";
}

export function brandLabel(brand: CardBrand) {
  return BRANDS.find((b) => b.brand === brand)?.label ?? "Card";
}

export function cvcLength(number: string) {
  return brandRule(number)?.cvc ?? 3;
}

export function luhn(number: string): boolean {
  const d = digitsOnly(number);
  if (d.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** Group digits the way they're printed on the card. */
export function formatCardNumber(input: string): string {
  const d = digitsOnly(input).slice(0, 19);
  const gaps = brandRule(d)?.gaps ?? [4, 4, 4, 4, 3];
  const parts: string[] = [];
  let i = 0;
  for (const g of gaps) {
    if (i >= d.length) break;
    parts.push(d.slice(i, i + g));
    i += g;
  }
  return parts.join(" ");
}

export function validCardNumber(number: string): boolean {
  const d = digitsOnly(number);
  const rule = brandRule(d);
  const lengthOk = rule ? rule.lengths.includes(d.length) : d.length >= 13 && d.length <= 19;
  return lengthOk && luhn(d);
}

/** Turns "1", "12", "122", "1228" into "1", "12 / ", "12 / 2", "12 / 28". */
export function formatExpiry(input: string, previous = ""): string {
  let d = digitsOnly(input).slice(0, 4);
  if (d.length === 1 && Number(d) > 1) d = `0${d}`;
  const deleting = input.length < previous.length;
  if (d.length < 2) return d;
  if (d.length === 2) return deleting ? d : `${d} / `;
  return `${d.slice(0, 2)} / ${d.slice(2)}`;
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const d = digitsOnly(value);
  if (d.length !== 4) return null;
  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return null;
  return { month, year };
}

export type ExpiryCheck = "ok" | "invalid" | "past";

export function checkExpiry(value: string, now = new Date()): ExpiryCheck {
  const e = parseExpiry(value);
  if (!e) return "invalid";
  // Valid through the last day of the expiry month.
  const end = new Date(e.year, e.month, 1);
  if (end <= now) return "past";
  if (e.year > now.getFullYear() + 20) return "invalid";
  return "ok";
}

export const last4 = (number: string) => digitsOnly(number).slice(-4);
