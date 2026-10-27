"use client";

import { useState } from "react";
import { IconClose } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { checkPromo } from "@/lib/promo";
import { demoLatency } from "@/lib/services";
import { ownOrders, useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { sleep } from "@/lib/utils";
import type { ResolvedLine } from "@/lib/bag";

export function PromoField({ lines }: { lines: ResolvedLine[] }) {
  const promoCode = useStore((s) => s.promoCode);
  const setPromo = useStore((s) => s.setPromo);
  const hasOrders = useStore((s) => ownOrders(s).length > 0);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  if (promoCode)
    return (
      <div className="flex items-center justify-between gap-3 text-sm">
        <span>
          Code <span className="data rounded bg-well px-1.5 py-0.5">{promoCode}</span> applied
        </span>
        <button type="button" onClick={() => setPromo(null)} className="inline-flex items-center gap-1 text-ink-2 hover:text-ink" aria-label={`Remove code ${promoCode}`}>
          <IconClose size={14} /> Remove
        </button>
      </div>
    );

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-fit text-sm text-ink-2 underline underline-offset-4 hover:text-ink">
        Add a discount code
      </button>
    );

  const apply = async () => {
    setBusy(true);
    setError(null);
    await sleep(Math.min(700, demoLatency()));
    const subtotalUsd = lines.filter((l) => !l.gift).reduce((s, l) => s + l.unitUsd * l.qty, 0);
    const r = checkPromo(value, { subtotalUsd, hasPreviousOrders: hasOrders });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setPromo(r.promo.code);
    setValue("");
    toast({ title: `${r.promo.code} applied`, body: r.promo.label });
  };

  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void apply();
      }}
      noValidate
    >
      <label htmlFor="promo" className="text-sm font-medium">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id="promo"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="go"
          className="ctl data uppercase"
          placeholder="SONE10"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "promo-error" : undefined}
          autoFocus
        />
        <Button type="submit" variant="secondary" loading={busy} disabled={!value.trim()}>
          Apply
        </Button>
      </div>
      {error && <FieldError id="promo-error">{error}</FieldError>}
    </form>
  );
}
