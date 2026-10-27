"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconCopy } from "@/components/icons";
import { NAV, Wordmark } from "@/components/layout/header";
import { CurrencySelect, ThemeSwitch } from "@/components/layout/preferences";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { CATEGORIES, productsIn } from "@/lib/catalog/products";
import { ownOrders, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { useUi } from "@/lib/ui";

/** Essential storage only by default; analytics stays off unless allowed. */
export function CookieBanner() {
  const hydrated = useHydrated();
  const consent = useStore((s) => s.cookieConsent);
  const set = useStore((s) => s.setCookieConsent);
  return (
    <AnimatePresence>
      {hydrated && consent === null && (
        <motion.div
          role="region"
          aria-label="Cookie choices"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="no-print fixed inset-x-4 bottom-20 z-40 rounded-2xl border border-line bg-surface p-5 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.4)] sm:inset-x-auto sm:bottom-20 sm:left-6 sm:max-w-sm"
        >
          <p className="font-medium">Your bag lives on this device</p>
          <p className="mt-1.5 text-sm text-ink-2">
            We use essential storage for your bag, account and settings. Analytics stays off unless you allow it.{" "}
            <Link href="/legal/cookies/" className="underline underline-offset-4">
              Cookie notice
            </Link>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button size="sm" variant="secondary" onClick={() => set("essential")}>
              Essential only
            </Button>
            <Button
              size="sm"
              onClick={() => {
                set("all");
                toast({ title: "Analytics allowed", body: "Demo: no analytics script is loaded either way." });
              }}
            >
              Allow analytics
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** One-time first-order offer: after 25 s, or halfway down the home page. Never over other dialogs. */
export function WelcomeOffer() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const seen = useStore((s) => s.welcomeOfferSeen);
  const consent = useStore((s) => s.cookieConsent);
  const hasOrders = useStore((s) => ownOrders(s).length > 0);
  const markSeen = useStore((s) => s.markWelcomeSeen);
  const panel = useUi((s) => s.panel);
  const [open, setOpen] = useState(false);

  const eligible = hydrated && !seen && consent !== null && !hasOrders && !pathname.startsWith("/checkout");

  useEffect(() => {
    if (!eligible) return;
    const show = () => {
      if (useUi.getState().panel === null) setOpen(true);
    };
    const t = setTimeout(show, 25_000);
    const onScroll = () => {
      if (pathname === "/" && window.scrollY > document.body.scrollHeight * 0.55) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, [eligible, pathname]);

  const dismiss = () => {
    setOpen(false);
    markSeen();
  };

  return (
    <Dialog open={open && panel === null} onClose={dismiss} labelledBy="welcome-title">
      <div className="on-chamber grid w-[min(460px,92vw)] overflow-hidden">
        <div className="wedges grid h-36 place-items-center text-chamber-ink">
          <p className="data text-5xl">−15%</p>
        </div>
        <div className="grid gap-4 p-6">
          <h2 id="welcome-title" className="display-s">
            15% off your first order
          </h2>
          <p className="text-sm text-ink-2">On orders over $100, once per customer. Use it at checkout within 30 days.</p>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText("WELCOME15");
              toast({ title: "Code copied", body: "WELCOME15" });
            }}
            className="data flex h-12 items-center justify-between rounded-[var(--radius-ctl)] border border-dashed border-ink px-4 text-lg"
          >
            WELCOME15 <IconCopy size={18} />
          </button>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={dismiss}>
              No thanks
            </Button>
            <Button
              onClick={() => {
                void navigator.clipboard?.writeText("WELCOME15");
                dismiss();
                toast({ title: "WELCOME15 copied", body: "Paste it in your bag or at checkout." });
              }}
            >
              Copy and keep shopping
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}

export function MobileMenu() {
  const open = useUi((s) => s.panel === "menu");
  const close = useUi((s) => s.close);
  const pathname = usePathname();
  useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return (
    <Dialog open={open} onClose={close} variant="drawer-left" labelledBy="menu-title">
      <DialogHeader id="menu-title" title={<Wordmark className="text-[1.6rem]" />} onClose={close} />
      <nav aria-label="Mobile" className="grid gap-8 p-5">
        <ul className="grid gap-1">
          {CATEGORIES.filter((c) => c.id !== "gift-cards").map((c) => {
            const p = productsIn(c.id)[0];
            return (
              <li key={c.id}>
                <Link href={`/shop/${c.id}/`} onClick={close} className="flex items-center gap-4 rounded-xl p-2 hover:bg-well">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/products/${p.slug}/${p.colourways[0].id}-a-sm.webp`} alt="" className="size-14 rounded-lg bg-surface object-contain" />
                  <span>
                    <span className="display-s block">{c.label}</span>
                    <span className="text-sm text-ink-2">{c.blurb}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="grid gap-3 text-[1.05rem]">
          {[...NAV.filter((n) => n.href === "/journal/"), { href: "/gift-cards/", label: "Gift cards" }, { href: "/track/", label: "Track an order" }, { href: "/support/", label: "Help centre" }, { href: "/contact/", label: "Contact" }, { href: "/account/", label: "Account" }].map((n) => (
            <li key={n.href}>
              <Link href={n.href} onClick={close}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="grid gap-5 border-t border-line pt-6">
          <CurrencySelect id="menu-currency" />
          <ThemeSwitch />
        </div>
      </nav>
    </Dialog>
  );
}
