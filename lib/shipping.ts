export type CountryCode = "US" | "GB" | "AE" | "SA" | "DE" | "FR" | "NL" | "CA" | "AU" | "JP";

export interface Country {
  code: CountryCode;
  name: string;
  /** Label and pattern for the postal code, or null where there isn't one. */
  postcode: { label: string; pattern: RegExp; example: string } | null;
  /** Label and choices for the state/region field, or null if not used. */
  region: { label: string; options: string[] } | null;
  /** Tax added at checkout. */
  tax: { label: string; rate: number };
  /** Days added to every shipping speed (distance from the Rotterdam warehouse). */
  extraDays: number;
  nextDay: boolean;
  cashOnDelivery: boolean;
  /** Weekend days, 0 = Sunday. */
  weekend: number[];
  hub: string;
}

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
  "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas",
  "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York",
  "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
  "West Virginia", "Wisconsin", "Wyoming",
];

export const COUNTRIES: Country[] = [
  {
    code: "US",
    name: "United States",
    postcode: { label: "ZIP code", pattern: /^\d{5}(-\d{4})?$/, example: "10001" },
    region: { label: "State", options: US_STATES },
    tax: { label: "Sales tax (est.)", rate: 0.0725 },
    extraDays: 2,
    nextDay: true,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Newark hub",
  },
  {
    code: "GB",
    name: "United Kingdom",
    postcode: { label: "Postcode", pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, example: "EC1V 9HX" },
    region: null,
    tax: { label: "VAT", rate: 0.2 },
    extraDays: 1,
    nextDay: true,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Coventry hub",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    postcode: null,
    region: {
      label: "Emirate",
      options: ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"],
    },
    tax: { label: "VAT", rate: 0.05 },
    extraDays: 1,
    nextDay: true,
    cashOnDelivery: true,
    weekend: [0, 6],
    hub: "Dubai South hub",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    postcode: { label: "Postal code", pattern: /^\d{5}(-\d{4})?$/, example: "12271" },
    region: null,
    tax: { label: "VAT", rate: 0.15 },
    extraDays: 2,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [5, 6],
    hub: "Riyadh hub",
  },
  {
    code: "DE",
    name: "Germany",
    postcode: { label: "Postleitzahl", pattern: /^\d{5}$/, example: "10115" },
    region: null,
    tax: { label: "VAT", rate: 0.19 },
    extraDays: 0,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Leipzig hub",
  },
  {
    code: "FR",
    name: "France",
    postcode: { label: "Code postal", pattern: /^\d{5}$/, example: "75011" },
    region: null,
    tax: { label: "VAT", rate: 0.2 },
    extraDays: 1,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Paris-Nord hub",
  },
  {
    code: "NL",
    name: "Netherlands",
    postcode: { label: "Postcode", pattern: /^\d{4} ?[A-Z]{2}$/i, example: "1012 AB" },
    region: null,
    tax: { label: "VAT", rate: 0.21 },
    extraDays: 0,
    nextDay: true,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Rotterdam warehouse",
  },
  {
    code: "CA",
    name: "Canada",
    postcode: { label: "Postal code", pattern: /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i, example: "M5V 2T6" },
    region: {
      label: "Province",
      options: ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan"],
    },
    tax: { label: "GST/HST (est.)", rate: 0.13 },
    extraDays: 3,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Mississauga hub",
  },
  {
    code: "AU",
    name: "Australia",
    postcode: { label: "Postcode", pattern: /^\d{4}$/, example: "2000" },
    region: {
      label: "State",
      options: ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania", "Australian Capital Territory", "Northern Territory"],
    },
    tax: { label: "GST", rate: 0.1 },
    extraDays: 4,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Sydney hub",
  },
  {
    code: "JP",
    name: "Japan",
    postcode: { label: "Postal code", pattern: /^\d{3}-?\d{4}$/, example: "150-0002" },
    region: null,
    tax: { label: "Consumption tax", rate: 0.1 },
    extraDays: 3,
    nextDay: false,
    cashOnDelivery: false,
    weekend: [0, 6],
    hub: "Narita hub",
  },
];

export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code);

export type ShippingSpeed = "standard" | "express" | "next-day";

export interface ShippingMethod {
  id: ShippingSpeed;
  label: string;
  /** USD cents. Standard is free over the threshold. */
  price: number;
  /** Business days [min, max] before country extra days. */
  days: [number, number];
}

export const FREE_SHIPPING_USD = 15000;

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: "standard", label: "Standard", price: 900, days: [3, 5] },
  { id: "express", label: "Express", price: 1900, days: [1, 2] },
  { id: "next-day", label: "Next business day", price: 2900, days: [1, 1] },
];

export function methodsFor(country: Country): ShippingMethod[] {
  return SHIPPING_METHODS.filter((m) => m.id !== "next-day" || country.nextDay);
}

/** Orders placed before 14:00 leave the same business day. */
export const CUTOFF_HOUR = 14;

function addBusinessDays(start: Date, days: number, weekend: number[]): Date {
  const d = new Date(start);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (!weekend.includes(d.getDay())) added++;
  }
  return d;
}

export function deliveryWindow(method: ShippingMethod, country: Country, now = new Date()): { from: Date; to: Date } {
  let dispatch = new Date(now);
  const isWeekend = country.weekend.includes(dispatch.getDay());
  if (isWeekend || dispatch.getHours() >= CUTOFF_HOUR) dispatch = addBusinessDays(dispatch, 1, country.weekend);
  const extra = method.id === "next-day" ? 0 : country.extraDays;
  return {
    from: addBusinessDays(dispatch, method.days[0] + extra, country.weekend),
    to: addBusinessDays(dispatch, method.days[1] + extra, country.weekend),
  };
}

/** Minutes left until today's dispatch cutoff, or null if it has passed. */
export function minutesToCutoff(now = new Date()): number | null {
  const cutoff = new Date(now);
  cutoff.setHours(CUTOFF_HOUR, 0, 0, 0);
  const diff = Math.round((cutoff.getTime() - now.getTime()) / 60000);
  return diff > 0 ? diff : null;
}
