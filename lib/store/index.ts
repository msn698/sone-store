"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ColourwayId, Review } from "@/lib/catalog/types";
import type { Currency } from "@/lib/currency";
import type { Address, GiftCardDetails, Order, ReturnRequest } from "@/lib/orders/types";
import { advanceBy } from "@/lib/orders/timeline";
import { shortId } from "@/lib/utils";

/* ------------------------------------------------------------------ types */

export interface BagLine {
  key: string;
  slug: string;
  colourway: ColourwayId;
  variantId?: string;
  qty: number;
  gift?: GiftCardDetails;
  addedAt: number;
}

export interface DemoUser {
  name: string;
  email: string;
  /** Demo only. A real store never keeps passwords in the browser. */
  passwordHash: string;
  createdAt: string;
}

export interface SavedCard {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  name: string;
}

export interface SavedAddress extends Address {
  id: string;
  isDefault?: boolean;
}

export type Theme = "system" | "light" | "dark";

interface State {
  // settings
  currency: Currency;
  theme: Theme;
  cookieConsent: null | "essential" | "all";
  welcomeOfferSeen: boolean;
  // bag
  bag: BagLine[];
  saved: BagLine[];
  promoCode: string | null;
  giftWrap: boolean;
  giftMessage: string;
  // people
  users: DemoUser[];
  session: string | null;
  addresses: Record<string, SavedAddress[]>;
  cards: Record<string, SavedCard[]>;
  prefs: Record<string, { newsletter: boolean; orderSms: boolean }>;
  resetTokens: Record<string, string>;
  // orders and money
  orders: Order[];
  giftCards: Record<string, { balanceUsd: number; issuedTo?: string }>;
  // lists
  wishlist: string[];
  compare: string[];
  recent: string[];
  reviews: Review[];
  helpful: Record<string, boolean>;
  notify: { slug: string; colourway: ColourwayId; email: string }[];
  newsletter: string[];
  // demo switches
  demo: { slowNetwork: boolean; forcePaymentFail: boolean; forceContactFail: boolean };
  seeded: boolean;
}

interface Actions {
  setCurrency(c: Currency): void;
  setTheme(t: Theme): void;
  setCookieConsent(c: "essential" | "all"): void;
  markWelcomeSeen(): void;

  addToBag(line: Omit<BagLine, "key" | "addedAt">): BagLine;
  setQty(key: string, qty: number): void;
  removeLine(key: string): BagLine | undefined;
  restoreLine(line: BagLine): void;
  saveForLater(key: string): void;
  moveToBag(key: string): void;
  removeSaved(key: string): void;
  setPromo(code: string | null): void;
  setGiftWrap(on: boolean, message?: string): void;
  clearBag(): void;

  signUp(u: { name: string; email: string; password: string }): { ok: true } | { ok: false; error: string };
  signIn(email: string, password: string): { ok: true } | { ok: false; error: string };
  signOut(): void;
  requestReset(email: string): string | null;
  resetPassword(token: string, password: string): boolean;
  saveAddress(email: string, a: Omit<SavedAddress, "id"> & { id?: string }): void;
  deleteAddress(email: string, id: string): void;
  setDefaultAddress(email: string, id: string): void;
  saveCard(email: string, c: Omit<SavedCard, "id">): void;
  deleteCard(email: string, id: string): void;
  setPrefs(email: string, p: { newsletter: boolean; orderSms: boolean }): void;

  placeOrder(o: Order): void;
  cancelOrder(id: string): void;
  advanceOrder(id: string): void;
  addReturn(id: string, r: ReturnRequest): void;
  issueGiftCard(code: string, balanceUsd: number, issuedTo?: string): void;
  spendGiftCard(code: string, usd: number): void;

  toggleWishlist(slug: string): boolean;
  toggleCompare(slug: string): { ok: boolean; full?: boolean };
  clearCompare(): void;
  viewed(slug: string): void;
  addReview(r: Review): void;
  voteHelpful(id: string): void;
  subscribeNotify(n: { slug: string; colourway: ColourwayId; email: string }): void;
  subscribeNewsletter(email: string): boolean;

  setDemo(patch: Partial<State["demo"]>): void;
  resetAll(): void;
  seed(): void;
}

/* ---------------------------------------------------------------- helpers */

/** FNV-1a. Demo only: just enough that the stored value isn't the password. */
export function demoHash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

export const lineKey = (l: Pick<BagLine, "slug" | "colourway" | "variantId" | "gift">) =>
  l.gift ? `gift:${shortId(8)}` : `${l.slug}:${l.colourway}:${l.variantId ?? ""}`;

export const MAX_QTY = 10;
export const DEMO_ACCOUNT = { email: "demo@sone.audio", password: "listen123", name: "Rami Haddad" };
export const DEMO_ORDER_ID = "SN-DEMO01";
export const DEMO_GIFT_CARD = "SONE-GIFT-0050";

const initial: State = {
  currency: "USD",
  theme: "system",
  cookieConsent: null,
  welcomeOfferSeen: false,
  bag: [],
  saved: [],
  promoCode: null,
  giftWrap: false,
  giftMessage: "",
  users: [],
  session: null,
  addresses: {},
  cards: {},
  prefs: {},
  resetTokens: {},
  orders: [],
  giftCards: {},
  wishlist: [],
  compare: [],
  recent: [],
  reviews: [],
  helpful: {},
  notify: [],
  newsletter: [],
  demo: { slowNetwork: false, forcePaymentFail: false, forceContactFail: false },
  seeded: false,
};

/** A delivered order and an account, so tracking, returns and sign-in work on first visit. */
function seedData(): Partial<State> {
  const created = new Date(Date.now() - 26 * 60 * 60 * 1000);
  const address: Address = {
    name: DEMO_ACCOUNT.name,
    line1: "Office 1204, Al Maryah Tower",
    city: "Abu Dhabi",
    region: "Abu Dhabi",
    country: "AE",
    phone: "+971 50 123 4567",
  };
  const order: Order = {
    id: DEMO_ORDER_ID,
    createdAt: created.toISOString(),
    email: DEMO_ACCOUNT.email,
    address,
    method: "express",
    deliveryFrom: new Date(created.getTime() + 864e5).toISOString(),
    deliveryTo: new Date(created.getTime() + 2 * 864e5).toISOString(),
    payment: { method: "card", brand: "visa", last4: "4242", paymentId: "pay_demo" },
    currency: "USD",
    totals: {
      currency: "USD",
      subtotal: 50800,
      discount: 0,
      shipping: 1900,
      shippingList: 1900,
      giftWrap: 0,
      codFee: 0,
      tax: 2635,
      taxLabel: "VAT",
      giftCard: 0,
      total: 55335,
      freeShippingThreshold: 15000,
      toFreeShipping: 0,
      itemCount: 2,
      hasPhysical: true,
    },
    lines: [
      { key: "h40:sage:", slug: "h40", name: "H/40 Closed-back", model: "H/40", colourway: "sage", qty: 1, unit: 44900 },
      { key: "h40-pads:clay:", slug: "h40-pads", name: "Ear pads for H/40", model: "Pads", colourway: "clay", qty: 1, unit: 5900 },
    ],
    tracking: "SNX 4471 9920 31",
    clockOffsetMs: 0,
    returns: [],
  };
  return {
    users: [{ name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email, passwordHash: demoHash(DEMO_ACCOUNT.password), createdAt: created.toISOString() }],
    addresses: { [DEMO_ACCOUNT.email]: [{ ...address, id: "addr-demo", isDefault: true }] },
    cards: { [DEMO_ACCOUNT.email]: [{ id: "card-demo", brand: "visa", last4: "4242", expiry: "12 / 29", name: DEMO_ACCOUNT.name }] },
    prefs: { [DEMO_ACCOUNT.email]: { newsletter: true, orderSms: false } },
    orders: [order],
    giftCards: { [DEMO_GIFT_CARD]: { balanceUsd: 5000 } },
    seeded: true,
  };
}

/* ------------------------------------------------------------------ store */

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      setCurrency: (currency) => set({ currency }),
      setTheme: (theme) => set({ theme }),
      setCookieConsent: (cookieConsent) => set({ cookieConsent }),
      markWelcomeSeen: () => set({ welcomeOfferSeen: true }),

      addToBag(input) {
        const key = lineKey(input);
        const existing = get().bag.find((l) => l.key === key);
        if (existing) {
          const updated = { ...existing, qty: Math.min(MAX_QTY, existing.qty + input.qty) };
          set({ bag: get().bag.map((l) => (l.key === key ? updated : l)) });
          return updated;
        }
        const line: BagLine = { ...input, key, qty: Math.min(MAX_QTY, input.qty), addedAt: Date.now() };
        set({ bag: [...get().bag, line] });
        return line;
      },
      setQty: (key, qty) =>
        set({ bag: get().bag.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)) }),
      removeLine(key) {
        const line = get().bag.find((l) => l.key === key);
        set({ bag: get().bag.filter((l) => l.key !== key) });
        return line;
      },
      restoreLine: (line) => set({ bag: [...get().bag.filter((l) => l.key !== line.key), line].sort((a, b) => a.addedAt - b.addedAt) }),
      saveForLater(key) {
        const line = get().bag.find((l) => l.key === key);
        if (!line || line.gift) return;
        set({ bag: get().bag.filter((l) => l.key !== key), saved: [line, ...get().saved.filter((l) => l.key !== key)] });
      },
      moveToBag(key) {
        const line = get().saved.find((l) => l.key === key);
        if (!line) return;
        set({ saved: get().saved.filter((l) => l.key !== key) });
        get().addToBag({ slug: line.slug, colourway: line.colourway, variantId: line.variantId, qty: line.qty });
      },
      removeSaved: (key) => set({ saved: get().saved.filter((l) => l.key !== key) }),
      setPromo: (promoCode) => set({ promoCode }),
      setGiftWrap: (giftWrap, giftMessage) => set({ giftWrap, giftMessage: giftMessage ?? get().giftMessage }),
      clearBag: () => set({ bag: [], promoCode: null, giftWrap: false, giftMessage: "" }),

      signUp({ name, email, password }) {
        const e = email.trim().toLowerCase();
        if (get().users.some((u) => u.email === e)) return { ok: false, error: "There's already an account with that email. Sign in instead." };
        set({
          users: [...get().users, { name, email: e, passwordHash: demoHash(password), createdAt: new Date().toISOString() }],
          session: e,
          prefs: { ...get().prefs, [e]: { newsletter: false, orderSms: false } },
        });
        return { ok: true };
      },
      signIn(email, password) {
        const e = email.trim().toLowerCase();
        const user = get().users.find((u) => u.email === e);
        if (!user) return { ok: false, error: "No account uses that email. Check it, or create an account." };
        if (user.passwordHash !== demoHash(password)) return { ok: false, error: "That password doesn't match. Try again or reset it." };
        set({ session: e });
        return { ok: true };
      },
      signOut: () => set({ session: null }),
      requestReset(email) {
        const e = email.trim().toLowerCase();
        if (!get().users.some((u) => u.email === e)) return null;
        const token = shortId(16).toLowerCase();
        set({ resetTokens: { ...get().resetTokens, [token]: e } });
        return token;
      },
      resetPassword(token, password) {
        const e = get().resetTokens[token];
        if (!e) return false;
        const { [token]: _used, ...rest } = get().resetTokens;
        void _used;
        set({
          users: get().users.map((u) => (u.email === e ? { ...u, passwordHash: demoHash(password) } : u)),
          resetTokens: rest,
          session: e,
        });
        return true;
      },
      saveAddress(email, a) {
        const list = get().addresses[email] ?? [];
        const id = a.id ?? `addr-${shortId(6).toLowerCase()}`;
        const next = list.some((x) => x.id === id) ? list.map((x) => (x.id === id ? { ...x, ...a, id } : x)) : [...list, { ...a, id, isDefault: list.length === 0 }];
        set({ addresses: { ...get().addresses, [email]: next } });
      },
      deleteAddress(email, id) {
        const list = (get().addresses[email] ?? []).filter((a) => a.id !== id);
        if (list.length && !list.some((a) => a.isDefault)) list[0] = { ...list[0], isDefault: true };
        set({ addresses: { ...get().addresses, [email]: list } });
      },
      setDefaultAddress: (email, id) =>
        set({ addresses: { ...get().addresses, [email]: (get().addresses[email] ?? []).map((a) => ({ ...a, isDefault: a.id === id })) } }),
      saveCard(email, c) {
        const list = get().cards[email] ?? [];
        if (list.some((x) => x.last4 === c.last4 && x.expiry === c.expiry)) return;
        set({ cards: { ...get().cards, [email]: [...list, { ...c, id: `card-${shortId(6).toLowerCase()}` }] } });
      },
      deleteCard: (email, id) => set({ cards: { ...get().cards, [email]: (get().cards[email] ?? []).filter((c) => c.id !== id) } }),
      setPrefs: (email, p) => set({ prefs: { ...get().prefs, [email]: p } }),

      placeOrder: (o) => set({ orders: [o, ...get().orders] }),
      cancelOrder: (id) => set({ orders: get().orders.map((o) => (o.id === id ? { ...o, cancelledAt: new Date().toISOString() } : o)) }),
      advanceOrder: (id) =>
        set({ orders: get().orders.map((o) => (o.id === id ? { ...o, clockOffsetMs: o.clockOffsetMs + advanceBy(o) } : o)) }),
      addReturn: (id, r) => set({ orders: get().orders.map((o) => (o.id === id ? { ...o, returns: [...o.returns, r] } : o)) }),
      issueGiftCard: (code, balanceUsd, issuedTo) => set({ giftCards: { ...get().giftCards, [code]: { balanceUsd, issuedTo } } }),
      spendGiftCard(code, usd) {
        const card = get().giftCards[code];
        if (!card) return;
        set({ giftCards: { ...get().giftCards, [code]: { ...card, balanceUsd: Math.max(0, card.balanceUsd - usd) } } });
      },

      toggleWishlist(slug) {
        const has = get().wishlist.includes(slug);
        set({ wishlist: has ? get().wishlist.filter((s) => s !== slug) : [slug, ...get().wishlist] });
        return !has;
      },
      toggleCompare(slug) {
        const list = get().compare;
        if (list.includes(slug)) {
          set({ compare: list.filter((s) => s !== slug) });
          return { ok: true };
        }
        if (list.length >= 3) return { ok: false, full: true };
        set({ compare: [...list, slug] });
        return { ok: true };
      },
      clearCompare: () => set({ compare: [] }),
      viewed: (slug) => set({ recent: [slug, ...get().recent.filter((s) => s !== slug)].slice(0, 8) }),
      addReview: (r) => set({ reviews: [r, ...get().reviews] }),
      voteHelpful: (id) => set({ helpful: { ...get().helpful, [id]: !get().helpful[id] } }),
      subscribeNotify: (n) =>
        set({ notify: [...get().notify.filter((x) => !(x.slug === n.slug && x.colourway === n.colourway && x.email === n.email)), n] }),
      subscribeNewsletter(email) {
        const e = email.trim().toLowerCase();
        if (get().newsletter.includes(e)) return false;
        set({ newsletter: [...get().newsletter, e] });
        return true;
      },

      setDemo: (patch) => set({ demo: { ...get().demo, ...patch } }),
      resetAll: () => set({ ...initial, ...seedData() }),
      seed() {
        if (!get().seeded) set(seedData());
      },
    }),
    {
      name: "sone-store-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Hydrate after mount so the server HTML and first client render match.
      skipHydration: true,
    },
  ),
);

/* -------------------------------------------------------------- selectors */

export const useSessionUser = () =>
  useStore((s) => (s.session ? s.users.find((u) => u.email === s.session) ?? null : null));

export const bagCount = (s: State) => s.bag.reduce((n, l) => n + l.qty, 0);

/** Orders a visitor placed here, not counting the seeded demo order. */
export const ownOrders = (s: State) => s.orders.filter((o) => o.id !== DEMO_ORDER_ID);

/** Read-only snapshot for non-React code (payment/contact adapters). */
export const demoFlags = () => useStore.getState().demo;
