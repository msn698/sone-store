import type { Filter } from "@/lib/audio/response";

export type Category = "headphones" | "earbuds" | "speakers" | "accessories" | "gift-cards";

export type ColourwayId = "sage" | "clay" | "ink" | "ice";

export type Feature =
  | "wireless"
  | "wired"
  | "noise-cancelling"
  | "open-back"
  | "closed-back"
  | "water-resistant"
  | "portable";

export type ModelKind =
  | "h40"
  | "h40-open"
  | "h28"
  | "e12"
  | "s80"
  | "s120"
  | "pads"
  | "cable"
  | "case"
  | "stand"
  | "gift";

export interface Colourway {
  id: ColourwayId;
  /** Units left. 0 = sold out (shows the back-in-stock form). */
  stock: number;
}

export interface VariantOption {
  id: string;
  label: string;
  /** Price in USD cents for this option. */
  price: number;
  note?: string;
}

export interface Highlight {
  title: string;
  body: string;
  /** Optional measured value shown in the data face, e.g. "60 h". */
  figure?: string;
}

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  /** Model number set in the display face, e.g. "H/40". */
  model: string;
  name: string;
  category: Category;
  /** USD cents. */
  price: number;
  tagline: string;
  description: string[];
  highlights: Highlight[];
  colourways: Colourway[];
  variants?: { name: string; options: VariantOption[] };
  specs: Spec[];
  inTheBox: string[];
  features: Feature[];
  /** Tuning applied on the listening bench; the FR chart is computed from it. */
  tuning: Filter[];
  tuningNote?: string;
  kind: ModelKind;
  /** Short line in product cards. */
  cardNote: string;
  related: string[];
  /** Shown on product cards and the rail. */
  badge?: string;
  /** Has a hero-quality 3D model for the live viewer. */
  viewer3d?: boolean;
  weightGrams?: number;
}

export interface Review {
  id: string;
  product: string;
  author: string;
  location: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  helpful: number;
  colourway?: ColourwayId;
}

export interface Question {
  product: string;
  q: string;
  a: string;
  askedBy: string;
  date: string;
}
