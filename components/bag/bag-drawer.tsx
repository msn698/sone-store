"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { ProductCard } from "@/components/product/product-card";
import { useBag } from "@/lib/bag";
import { productBySlug } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";
import { useHydrated } from "@/lib/store/hydration";
import { useUi } from "@/lib/ui";
import { BagLineItem } from "./bag-line";
import { FreeShippingMeter, SummaryRows } from "./summary";

const SUGGESTIONS = ["h40", "e12", "s80-field"];

export function BagDrawer() {
  const open = useUi((s) => s.panel === "bag");
  const close = useUi((s) => s.close);
  const hydrated = useHydrated();
  const router = useRouter();
  const { lines, totals, currency } = useBag();
  const count = totals.itemCount;
  const crossSell = (["h40-pads", "braided-cable", "hard-case", "desk-stand"].map(productBySlug) as Product[]).filter(
    (p) => !lines.some((l) => l.slug === p.slug) && lines.some((l) => l.product.related.includes(p.slug)),
  );

  return (
    <Dialog open={open} onClose={close} variant="drawer" labelledBy="bag-title">
      <div className="flex h-full flex-col">
        <DialogHeader id="bag-title" title={count ? `Your bag (${count})` : "Your bag"} onClose={close} />
        {!hydrated || !lines.length ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            <p className="display-s">Nothing in here yet</p>
            <p className="mt-2 text-ink-2">Start with the one most people pick first.</p>
            <ul className="mt-6 grid grid-cols-2 gap-4">
              {SUGGESTIONS.slice(0, 2).map((s) => (
                <li key={s} onClick={close}>
                  <ProductCard product={productBySlug(s)!} sizes="200px" />
                </li>
              ))}
            </ul>
            <ButtonLink href="/shop/" variant="secondary" className="mt-6 w-full" onClick={close}>
              Browse everything
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <FreeShippingMeter totals={totals} />
              <ul className="mt-6 grid gap-6">
                {lines.map((l) => (
                  <BagLineItem key={l.key} line={l} currency={currency} onNavigate={close} showSave={false} />
                ))}
              </ul>
              {crossSell.length > 0 && (
                <div className="mt-10">
                  <h3 className="mb-3 text-sm font-medium text-ink-2">Often added</h3>
                  <ul className="grid gap-3">
                    {crossSell.slice(0, 2).map((p) => (
                      <li key={p.slug}>
                        <Link href={`/product/${p.slug}/`} onClick={close} className="flex items-center gap-3 rounded-[10px] border border-line p-2 pr-4 hover:border-ink-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/products/${p.slug}/${p.colourways[0].id}-a-sm.webp`} alt="" className="size-14 rounded-md bg-surface object-contain" />
                          <span className="flex-1 text-sm">{p.name}</span>
                          <span className="text-sm text-ink-2">View</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="border-t border-line bg-surface px-5 py-5 sm:px-6">
              <SummaryRows totals={totals} />
              <p className="mt-2 text-[0.78rem] text-ink-3">Tax and any shipping are added at checkout. Have a code? Add it on the next page.</p>
              <div className="mt-4 grid grid-cols-[1fr_1.4fr] gap-3">
                <ButtonLink href="/bag/" variant="secondary" onClick={close}>
                  View bag
                </ButtonLink>
                <Button
                  onClick={() => {
                    close();
                    router.push("/checkout/");
                  }}
                >
                  Checkout
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
