"use client";

import Link from "next/link";
import { IconGift, IconTrash } from "@/components/icons";
import { QuantityStepper } from "@/components/ui/controls";
import { COLOURWAYS, imageFor, LOW_STOCK, stockFor } from "@/lib/catalog/products";
import { convert, formatMoney, type Currency } from "@/lib/currency";
import type { ResolvedLine } from "@/lib/bag";
import { MAX_QTY, useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function BagLineItem({ line, currency, compact, onNavigate, showSave = true }: { line: ResolvedLine; currency: Currency; compact?: boolean; onNavigate?: () => void; showSave?: boolean }) {
  const setQty = useStore((s) => s.setQty);
  const removeLine = useStore((s) => s.removeLine);
  const restoreLine = useStore((s) => s.restoreLine);
  const saveForLater = useStore((s) => s.saveForLater);
  const p = line.product;
  const stock = line.gift ? MAX_QTY : stockFor(p, line.colourway);
  const unit = convert(line.unitUsd, currency);
  const href = line.gift ? "/gift-cards/" : `/product/${p.slug}/?colour=${line.colourway}`;

  const remove = () => {
    const removed = removeLine(line.key);
    if (removed) toast({ title: "Removed from your bag", body: p.name, action: { label: "Undo", onClick: () => restoreLine(removed) } });
  };

  return (
    <li className={cn("grid grid-cols-[72px_minmax(0,1fr)] gap-4", !compact && "sm:grid-cols-[96px_minmax(0,1fr)]")}>
      <Link href={href} onClick={onNavigate} className={cn("relative block aspect-[4/5] overflow-hidden rounded-[10px] bg-surface", compact ? "w-[72px]" : "w-[72px] sm:w-24")} tabIndex={-1} aria-hidden="true">
        {line.gift ? (
          <span className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,#3355ff,#1a2a8a)] text-white">
            <IconGift />
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageFor(p, line.colourway).replace(".webp", "-sm.webp")} alt="" className="h-full w-full object-contain" />
        )}
      </Link>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={href} onClick={onNavigate} className="font-medium hover:underline">
              {line.gift ? `Gift card for ${line.gift.recipientName}` : p.name}
            </Link>
            <p className="mt-0.5 text-[0.82rem] text-ink-2">
              {line.gift
                ? `Emailed to ${line.gift.recipientEmail} on ${new Date(line.gift.sendOn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
                : [p.colourways.length > 1 ? COLOURWAYS[line.colourway].name : null, line.variantLabel].filter(Boolean).join(" · ")}
            </p>
            {!line.gift && stock > 0 && stock <= LOW_STOCK && <p className="mt-1 text-[0.8rem] text-fault">Only {stock} left</p>}
          </div>
          <p className="data shrink-0 text-[0.92rem]">{formatMoney(unit * line.qty, currency)}</p>
        </div>
        {!compact ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {line.gift ? (
              <span className="text-[0.82rem] text-ink-2">Qty 1</span>
            ) : (
              <QuantityStepper size="sm" value={line.qty} max={Math.min(MAX_QTY, stock)} onChange={(q) => setQty(line.key, q)} label={`Quantity of ${p.model}`} />
            )}
            {showSave && !line.gift && (
              <button
                type="button"
                className="text-[0.82rem] text-ink-2 underline underline-offset-4 hover:text-ink"
                onClick={() => {
                  saveForLater(line.key);
                  toast({ title: "Saved for later", body: `${p.name} is below your bag.` });
                }}
              >
                Save for later
              </button>
            )}
            <button type="button" onClick={remove} className="inline-flex items-center gap-1 text-[0.82rem] text-ink-2 hover:text-fault" aria-label={`Remove ${p.name}`}>
              <IconTrash size={15} /> Remove
            </button>
          </div>
        ) : (
          <p className="mt-1 text-[0.8rem] text-ink-2">Qty {line.qty}</p>
        )}
      </div>
    </li>
  );
}
