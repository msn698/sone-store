"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { GiftCardArt } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { RadioCard } from "@/components/ui/controls";
import { Counter, FieldError, TextAreaField, TextField } from "@/components/ui/field";
import { useAddToBag } from "@/lib/bag-actions";
import { convert, formatMoney } from "@/lib/currency";
import { localDateString } from "@/lib/format";
import { useCurrency } from "@/lib/money";
import { demoLatency } from "@/lib/services";
import { useStore } from "@/lib/store";
import { cn, sleep } from "@/lib/utils";
import { giftCardSchema, type GiftCardInput } from "@/lib/validation/schemas";

const AMOUNTS = [50, 100, 250, 500];
const DESIGNS = [
  { id: "trace", label: "Trace" },
  { id: "chamber", label: "Chamber" },
  { id: "sage", label: "Sage" },
  { id: "clay", label: "Clay" },
];

export function GiftCardBuilder() {
  const currency = useCurrency();
  const add = useAddToBag();
  const [custom, setCustom] = useState(false);
  const { register, handleSubmit, control, watch, formState, setValue, reset } = useForm<GiftCardInput>({
    resolver: zodResolver(giftCardSchema),
    mode: "onTouched",
    defaultValues: { amountUsd: 100, design: "trace", recipientName: "", recipientEmail: "", sendOn: localDateString(), message: "" },
  });
  const amount = watch("amountUsd");
  const design = watch("design");
  const message = watch("message") ?? "";
  const fmt = (usd: number) => formatMoney(convert(usd * 100, currency), currency);
  const e = formState.errors;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-tile)] bg-surface">
          <GiftCardArt amount={Number.isFinite(amount) && amount > 0 ? fmt(amount) : undefined} design={design} />
        </div>
        <p className="mt-3 text-sm text-ink-2">Works on everything in the store. Never expires. Delivered by email with your message.</p>
      </div>
      <form
        noValidate
        className="grid content-start gap-7"
        onSubmit={handleSubmit(async (v) => {
          await sleep(Math.min(500, demoLatency()));
          add({ slug: "gift-card", colourway: "ink", gift: { amountUsd: v.amountUsd, design: v.design, recipientName: v.recipientName, recipientEmail: v.recipientEmail, sendOn: v.sendOn, message: v.message } }, null);
          reset({ ...v, recipientName: "", recipientEmail: "", message: "" });
        })}
      >
        <fieldset>
          <legend className="mb-3 text-sm font-medium">Amount</legend>
          <div className="flex flex-wrap gap-2">
            {AMOUNTS.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={!custom && amount === a}
                onClick={() => {
                  setCustom(false);
                  setValue("amountUsd", a, { shouldValidate: true });
                }}
                className={cn("data h-11 rounded-[var(--radius-ctl)] border px-4 text-sm transition-colors", !custom && amount === a ? "border-ink bg-act text-act-ink" : "border-line-strong hover:border-ink")}
              >
                {fmt(a)}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={custom}
              onClick={() => setCustom(true)}
              className={cn("h-11 rounded-[var(--radius-ctl)] border px-4 text-sm transition-colors", custom ? "border-ink bg-act text-act-ink" : "border-line-strong hover:border-ink")}
            >
              Other amount
            </button>
          </div>
          {custom && (
            <TextField
              className="mt-3 max-w-xs"
              label="Amount in US dollars"
              hint="Between $50 and $1,000, whole dollars."
              type="number"
              inputMode="numeric"
              min={50}
              max={1000}
              autoFocus
              error={e.amountUsd?.message}
              {...register("amountUsd", { valueAsNumber: true })}
            />
          )}
          {!custom && e.amountUsd && <FieldError>{e.amountUsd.message}</FieldError>}
        </fieldset>

        <Controller
          control={control}
          name="design"
          render={({ field }) => (
            <fieldset>
              <legend className="mb-3 text-sm font-medium">Design</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {DESIGNS.map((d) => (
                  <RadioCard key={d.id} name="design" value={d.id} checked={field.value === d.id} onChange={field.onChange} className="p-3">
                    <span className="text-sm">{d.label}</span>
                  </RadioCard>
                ))}
              </div>
            </fieldset>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Recipient's name" autoComplete="off" error={e.recipientName?.message} {...register("recipientName")} />
          <TextField label="Recipient's email" type="email" autoComplete="off" error={e.recipientEmail?.message} {...register("recipientEmail")} />
          <TextField label="Send on" type="date" min={localDateString()} hint="We email it that morning, 08:00 their time." error={e.sendOn?.message} {...register("sendOn")} className="sm:col-span-2 sm:max-w-xs" />
        </div>
        <TextAreaField label="Message" optional maxLength={200} aside={<Counter value={message.length} max={200} />} error={e.message?.message} className="[&_textarea]:min-h-24" {...register("message")} />
        <Button type="submit" size="lg" loading={formState.isSubmitting}>
          Add gift card to bag{Number.isFinite(amount) && amount >= 50 && amount <= 1000 ? ` · ${fmt(amount)}` : ""}
        </Button>
        <BalanceCheck />
      </form>
    </div>
  );
}

function BalanceCheck() {
  const cards = useStore((s) => s.giftCards);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const currency = useCurrency();
  return (
    <details className="rounded-[10px] border border-line p-4 text-sm">
      <summary className="cursor-pointer font-medium">Check a gift card balance</summary>
      <div className="mt-3 flex gap-2">
        <label htmlFor="balance-code" className="sr-only">
          Gift card code
        </label>
        <input id="balance-code" className="ctl data uppercase" placeholder="SONE-GIFT-0050" value={code} onChange={(e) => setCode(e.target.value)} />
        <Button
          variant="secondary"
          onClick={() => {
            const c = cards[code.trim().toUpperCase()];
            setResult(c ? `Balance: ${formatMoney(convert(c.balanceUsd, currency), currency)}` : "We can't find that code. It starts with SONE-.");
          }}
        >
          Check
        </Button>
      </div>
      {result && (
        <p className="mt-2 text-ink-2" role="status">
          {result}
        </p>
      )}
    </details>
  );
}
