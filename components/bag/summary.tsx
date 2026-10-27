"use client";

import type { ReactNode } from "react";
import { SegmentMeter } from "@/components/ui/controls";
import { formatMoney } from "@/lib/currency";
import type { Totals } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function FreeShippingMeter({ totals }: { totals: Totals }) {
  if (!totals.hasPhysical) return null;
  const reached = totals.toFreeShipping === 0;
  const progress = 1 - totals.toFreeShipping / totals.freeShippingThreshold;
  return (
    <div className="grid gap-2">
      <p className="text-sm" aria-live="polite">
        {reached ? (
          <>Standard shipping is on us.</>
        ) : (
          <>
            Add <span className="data">{formatMoney(totals.toFreeShipping, totals.currency)}</span> more for free standard shipping.
          </>
        )}
      </p>
      <SegmentMeter value={progress} label="Progress to free shipping" />
    </div>
  );
}

export function SummaryRows({ totals, shippingLabel, showShipping = true }: { totals: Totals; shippingLabel?: ReactNode; showShipping?: boolean }) {
  const m = (v: number) => formatMoney(v, totals.currency, { forceCents: totals.currency === "USD" });
  return (
    <dl className="grid gap-2.5 text-[0.92rem]">
      <Row label="Subtotal" value={m(totals.subtotal)} />
      {totals.discount > 0 && <Row label="Discount" value={`−${m(totals.discount)}`} tone="ok" />}
      {showShipping && totals.hasPhysical && (
        <Row
          label="Shipping"
          value={shippingLabel ?? (totals.shipping === 0 && totals.shippingList > 0 ? <span className="text-ok">Free</span> : totals.shippingList ? m(totals.shipping) : <span className="text-ink-2">At checkout</span>)}
        />
      )}
      {totals.giftWrap > 0 && <Row label="Gift wrap" value={m(totals.giftWrap)} />}
      {totals.codFee > 0 && <Row label="Cash on delivery fee" value={m(totals.codFee)} />}
      {totals.tax > 0 && <Row label={totals.taxLabel} value={m(totals.tax)} />}
      {totals.giftCard > 0 && <Row label="Gift card" value={`−${m(totals.giftCard)}`} tone="ok" />}
      <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
        <dt className="font-medium">Total</dt>
        <dd className="data text-lg">{m(totals.total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value, tone }: { label: ReactNode; value: ReactNode; tone?: "ok" }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-2">{label}</dt>
      <dd className={cn("data", tone === "ok" && "text-ok")}>{value}</dd>
    </div>
  );
}
