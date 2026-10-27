"use client";

import { useSyncExternalStore } from "react";
import { useStore } from "./index";

let hydrated = false;
const listeners = new Set<() => void>();

/** Called once from the root provider, after the first render. */
export async function hydrateStore() {
  if (hydrated) return;
  await useStore.persist.rehydrate();
  useStore.getState().seed();
  hydrated = true;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** False on the server and the first client render; true once localStorage is loaded. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => hydrated, () => false);
}
