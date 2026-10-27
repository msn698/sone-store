"use client";

import Link from "next/link";
import { useState } from "react";
import { IconLock } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { Checkbox, Counter, TextAreaField } from "@/components/ui/field";
import { ProductCard } from "@/components/product/product-card";
import { useBag, resolveLine, type ResolvedLine } from "@/lib/bag";
import { COLOURWAYS, productBySlug } from "@/lib/catalog/products";
import { convert, formatMoney } from "@/lib/currency";
import { GIFT_WRAP_USD } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { BagLineItem } from "./bag-line";
import { PromoField } from "./promo-field";
import { FreeShippingMeter, SummaryRows } from "./summary";

export function BagPage() {
  const hydrated = useHydrated();
  const { lines, totals, currency } = useBag();
  const saved = useStore((s) => s.saved);
  const moveToBag = useStore((s) => s.moveToBag);
  const removeSaved = useStore((s) => s.removeSaved);
  const giftWrap = useStore((s) => s.giftWrap);
  const giftMessage = useStore((s) => s.giftMessage);
  const setGiftWrap = useStore((s) => s.setGiftWrap);
  const [msg, setMsg] = useState(giftMessage);

  if (!hydrated) return <div className="skeleton h-64" aria-hidden="true" />;

  const savedLines = saved.map(resolveLine).filter(Boolean) as ResolvedLine[];

  if (!lines.length)
    return (
      <div>
        <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-16 text-center">
          <p className="display-s">Your bag is empty</p>
          <p className="mx-auto mt-2 max-w-sm text-ink-2">Anything you add stays here on this device, even if you close the tab.</p>
          <ButtonLink href="/shop/" className="mt-6">
            Shop everything
          </ButtonLink>
        </div>
        <SavedList lines={savedLines} onMove={moveToBag} onRemove={removeSaved} />
        <section className="mt-16">
          <h2 className="display-s mb-6">Most picked first</h2>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {["h40", "e12", "s80-field", "h28"].map((s) => (
              <li key={s}>
                <ProductCard product={productBySlug(s)!} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    );

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
      <div>
        <FreeShippingMeter totals={totals} />
        <ul className="mt-8 grid gap-8 border-t border-line pt-8">
          {lines.map((l) => (
            <BagLineItem key={l.key} line={l} currency={currency} />
          ))}
        </ul>

        {totals.hasPhysical && (
          <div className="mt-10 grid gap-4 rounded-[var(--radius-tile)] border border-line p-5">
            <Checkbox
              label={`Gift wrap the order · ${formatMoney(convert(GIFT_WRAP_USD, currency), currency)}`}
              description="Recycled paper, cotton ribbon, and no prices on the packing slip."
              checked={giftWrap}
              onChange={(e) => setGiftWrap(e.target.checked, msg)}
            />
            {giftWrap && (
              <TextAreaField
                label="Gift message"
                optional
                hint="Printed on a card inside the box."
                maxLength={200}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                onBlur={() => setGiftWrap(true, msg)}
                aside={<Counter value={msg.length} max={200} />}
                className="[&_textarea]:min-h-24"
              />
            )}
          </div>
        )}
        <SavedList lines={savedLines} onMove={moveToBag} onRemove={removeSaved} />
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
        <div className="grid gap-6 rounded-[var(--radius-tile)] bg-surface p-6">
          <h2 className="display-s">Summary</h2>
          <SummaryRows totals={totals} />
          <PromoField lines={lines} />
          <ButtonLink href="/checkout/" size="lg" className="w-full" icon={<IconLock size={16} />}>
            Check out
          </ButtonLink>
          <p className="text-center text-[0.78rem] text-ink-3">Card, express wallets, PayPal, pay in 4, and cash on delivery in the UAE.</p>
        </div>
        <p className="mt-4 text-center text-sm text-ink-2">
          <Link href="/shop/" className="underline underline-offset-4">
            Keep shopping
          </Link>
        </p>
      </aside>
    </div>
  );
}

function SavedList({ lines, onMove, onRemove }: { lines: ResolvedLine[]; onMove: (k: string) => void; onRemove: (k: string) => void }) {
  if (!lines.length) return null;
  return (
    <section className="mt-12" aria-labelledby="saved-title">
      <h2 id="saved-title" className="mb-4 font-medium">
        Saved for later ({lines.length})
      </h2>
      <ul className="grid gap-3">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-4 rounded-[10px] border border-line p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/products/${l.slug}/${l.colourway}-a-sm.webp`} alt="" className="size-14 rounded-md bg-surface object-contain" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{l.product.name}</p>
              <p className="text-[0.8rem] text-ink-2">
                {COLOURWAYS[l.colourway].name}
                {l.variantLabel && ` · ${l.variantLabel}`}
              </p>
            </div>
            <button type="button" onClick={() => onMove(l.key)} className="text-sm font-medium underline underline-offset-4">
              Move to bag
            </button>
            <button type="button" onClick={() => onRemove(l.key)} className="text-sm text-ink-2 hover:text-fault">
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
