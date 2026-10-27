"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { hydrateStore, useHydrated } from "@/lib/store/hydration";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

function useThemeAttribute() {
  const theme = useStore((s) => s.theme);
  const hydrated = useHydrated();
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
      root.dataset.theme = dark ? "dark" : "light";
    };
    apply();
    if (theme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, hydrated]);
}

/** Smooth scroll, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock. Off for reduced motion. */
function useSmoothScroll() {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.12, wheelMultiplier: 0.9, anchors: true });
    l.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(l);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
    };
  }, []);
  return lenis;
}

function useScrollReset(lenis: Lenis | null) {
  const pathname = usePathname();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
    ScrollTrigger.refresh();
  }, [pathname, lenis]);
}

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void hydrateStore();
  }, []);
  useThemeAttribute();
  const lenis = useSmoothScroll();
  useScrollReset(lenis);
  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
