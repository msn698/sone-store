"use client";

import { useCallback } from "react";
import { convert, formatMoney, type Currency } from "./currency";
import { useStore } from "./store";
import { useHydrated } from "./store/hydration";

/** The visitor's currency; USD until local settings have loaded. */
export function useCurrency(): Currency {
  const hydrated = useHydrated();
  const currency = useStore((s) => s.currency);
  return hydrated ? currency : "USD";
}

/** Format a USD-cent price in the visitor's currency. */
export function useMoney() {
  const currency = useCurrency();
  return useCallback((usdCents: number) => formatMoney(convert(usdCents, currency), currency), [currency]);
}
