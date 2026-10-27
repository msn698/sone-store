"use client";

import { create } from "zustand";

type Panel = "bag" | "search" | "demo" | "menu" | "chat" | null;

interface UiState {
  panel: Panel;
  open(p: Exclude<Panel, null>): void;
  close(): void;
  /** Screen position the add-to-bag thumbnail flies from. */
  fly: { src: string; from: DOMRect; id: number } | null;
  launchFly(src: string, from: DOMRect): void;
  clearFly(): void;
}

export const useUi = create<UiState>((set) => ({
  panel: null,
  open: (panel) => set({ panel }),
  close: () => set({ panel: null }),
  fly: null,
  launchFly: (src, from) => set({ fly: { src, from, id: Date.now() } }),
  clearFly: () => set({ fly: null }),
}));
