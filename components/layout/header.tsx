"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconBag, IconHeart, IconMenu, IconSearch, IconUser } from "@/components/icons";
import { Kbd, Odometer } from "@/components/ui/controls";
import { impulse } from "@/lib/motion";
import { bagCount, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { useUi } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "/shop/headphones/", label: "Headphones" },
  { href: "/shop/earbuds/", label: "Earbuds" },
  { href: "/shop/speakers/", label: "Speakers" },
  { href: "/shop/accessories/", label: "Accessories" },
  { href: "/journal/", label: "Journal" },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.03em] wdth-150", className)}>
      sone
    </span>
  );
}

/** Sections marked data-header-tone="dark" flip the header to light-on-dark while under it. */
function useHeaderTone() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const targets = document.querySelectorAll("[data-header-tone='dark']");
    if (!targets.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDark(false);
      return;
    }
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        setDark([...seen.values()].some(Boolean));
      },
      { rootMargin: `0px 0px -${Math.max(0, window.innerHeight - 72)}px 0px` },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);
  return dark;
}

export function Header() {
  const pathname = usePathname();
  const dark = useHeaderTone();
  const hydrated = useHydrated();
  const count = useStore(bagCount);
  const wishCount = useStore((s) => s.wishlist.length);
  const open = useUi((s) => s.open);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open("search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      data-tone={dark ? "dark" : "light"}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,color,border-color,backdrop-filter] duration-300",
        dark
          ? "border-b border-transparent bg-transparent text-chamber-ink"
          : cn("border-b text-ink", scrolled ? "border-line bg-bg/90 backdrop-blur-md" : "border-transparent bg-bg"),
      )}
    >
      <div className="shell flex h-16 items-center gap-2 lg:gap-8">
        <button
          type="button"
          className="-ml-2 inline-flex size-10 items-center justify-center rounded-full hover:bg-current/10 lg:hidden"
          aria-label="Open menu"
          onClick={() => open("menu")}
        >
          <IconMenu />
        </button>
        <Link href="/" className="rounded-md px-1" aria-label="Sone home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = pathname.startsWith(n.href);
              return (
                <li key={n.href} className="relative">
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("block rounded-md px-3 py-2 text-[0.92rem] transition-opacity", active ? "opacity-100" : "opacity-75 hover:opacity-100")}
                  >
                    {n.label}
                  </Link>
                  {active && (
                    <motion.span layoutId="nav-active" transition={impulse} className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-current" />
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => open("search")}
            className="inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-[0.92rem] opacity-85 hover:bg-current/10 hover:opacity-100 xl:pr-2"
            aria-label="Search products"
          >
            <IconSearch />
            <span className="hidden xl:inline">Search</span>
            <span className="hidden xl:inline-flex">
              <Kbd>⌘K</Kbd>
            </span>
          </button>
          <Link href="/account/" className="hidden size-10 items-center justify-center rounded-full hover:bg-current/10 sm:inline-flex" aria-label="Account">
            <IconUser />
          </Link>
          <Link href="/wishlist/" className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-current/10" aria-label={`Wishlist${hydrated && wishCount ? `, ${wishCount} items` : ""}`}>
            <IconHeart />
            {hydrated && wishCount > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-trace" aria-hidden="true" />}
          </Link>
          <button
            id="bag-target"
            type="button"
            onClick={() => open("bag")}
            className="relative inline-flex h-10 items-center gap-1.5 rounded-full pl-2.5 pr-3 hover:bg-current/10"
            aria-label={`Bag, ${hydrated ? count : 0} ${count === 1 ? "item" : "items"}`}
          >
            <IconBag />
            <span className="data min-w-[1ch] text-sm">
              <Odometer value={hydrated ? count : 0} />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function DemoBanner() {
  const open = useUi((s) => s.open);
  return (
    <div className="no-print bg-chamber text-chamber-ink">
      <p className="shell flex min-h-9 flex-wrap items-center justify-center gap-x-2 py-1.5 text-center text-[0.8rem] leading-snug">
        <span>Demo store. No real payments are taken.</span>
        <button type="button" onClick={() => open("demo")} className="underline decoration-chamber-ink-2 underline-offset-4 hover:decoration-chamber-ink">
          Test cards and codes
        </button>
      </p>
    </div>
  );
}
