"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { IconPrint } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { QuantityStepper, RadioCard } from "@/components/ui/controls";
import { FieldError, SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { code128Widths } from "@/lib/barcode";
import { COLOURWAYS } from "@/lib/catalog/products";
import { CURRENCIES, formatMoney } from "@/lib/currency";
import { formatLongDate } from "@/lib/format";
import { giftCardCode } from "@/lib/orders/create";
import { canReturn, currentStage } from "@/lib/orders/timeline";
import type { Order, ReturnReason, ReturnRequest } from "@/lib/orders/types";
import { demoLatency } from "@/lib/services";
import { countryByCode } from "@/lib/shipping";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn, shortId, sleep } from "@/lib/utils";
import { trackSchema } from "@/lib/validation/schemas";

const REASONS: { id: ReturnReason; label: string }[] = [
  { id: "changed-mind", label: "Changed my mind" },
  { id: "fit", label: "Doesn't fit or isn't comfortable" },
  { id: "fault", label: "It's faulty" },
  { id: "arrived-damaged", label: "Arrived damaged" },
  { id: "wrong-item", label: "Wrong item or colour" },
  { id: "other", label: "Something else" },
];

export function ReturnsView() {
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const [orderId, setOrderId] = useState<string | null>(null);
  const order = useStore((s) => s.orders.find((o) => o.id === orderId));
  const [rma, setRma] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const id = sp.get("order");
    const email = sp.get("email");
    const o = useStore.getState().orders.find((x) => x.id === id && x.email === email);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (o) setOrderId(o.id);
  }, [hydrated, sp]);

  if (!hydrated) return <div className="skeleton h-80" aria-hidden="true" />;
  if (order && rma) return <ReturnLabel order={order} rma={rma} />;
  if (order) return <ReturnForm order={order} onDone={setRma} onBack={() => setOrderId(null)} />;
  return <FindOrder onFound={setOrderId} />;
}

function FindOrder({ onFound }: { onFound: (id: string) => void }) {
  const orders = useStore((s) => s.orders);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<{ orderId: string; email: string }>({ resolver: zodResolver(trackSchema), mode: "onTouched" });
  return (
    <div className="grid gap-12 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16">
      <form
        noValidate
        className="grid content-start gap-4"
        onSubmit={handleSubmit(async (v) => {
          setError(null);
          await sleep(Math.min(700, demoLatency()));
          const id = v.orderId.trim().toUpperCase().replace(/^SN(?!-)/, "SN-");
          const o = orders.find((x) => x.id === id && x.email.toLowerCase() === v.email.trim().toLowerCase());
          if (!o) return setError("We couldn't find an order with that number and email.");
          if (o.cancelledAt) return setError("That order was cancelled and already refunded.");
          if (o.returns.length) return setError(`There's already a return for ${o.id}. Its label is in your account.`);
          if (!canReturn(o)) return setError(`${o.id} is ${currentStage(o).replace(/-/g, " ")}. You can start a return once it's delivered.`);
          onFound(o.id);
        })}
      >
        <h2 className="display-s">Find your order</h2>
        <TextField label="Order number" autoCapitalize="characters" spellCheck={false} error={formState.errors.orderId?.message} {...register("orderId")} />
        <TextField label="Email used for the order" type="email" autoComplete="email" error={formState.errors.email?.message} {...register("email")} />
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" loading={formState.isSubmitting}>
          Continue
        </Button>
        <p className="text-sm text-ink-2">
          Not delivered yet? Use{" "}
          <Link href="/track/" className="underline underline-offset-4">
            tracking
          </Link>{" "}
          to advance the demo clock first.
        </p>
      </form>
      <div className="rounded-[var(--radius-tile)] bg-surface p-6 text-sm leading-relaxed">
        <h2 className="font-medium">How returns work</h2>
        <ol className="mt-3 grid gap-2 text-ink-2">
          <li>1. Pick the items and tell us why. Anything within 30 days, opened or not.</li>
          <li>2. Print the label we make for you, or show the code at a drop-off point.</li>
          <li>3. Once it reaches Rotterdam we refund you within 3 business days.</li>
        </ol>
        <p className="mt-4 text-ink-3">
          Demo: <span className="data">SN-DEMO01</span> with <span className="data">demo@sone.audio</span> is already delivered.
        </p>
      </div>
    </div>
  );
}

function ReturnForm({ order, onDone, onBack }: { order: Order; onDone: (rma: string) => void; onBack: () => void }) {
  const addReturn = useStore((s) => s.addReturn);
  const issueGiftCard = useStore((s) => s.issueGiftCard);
  const items = order.lines.filter((l) => !l.gift);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [reason, setReason] = useState<ReturnReason | "">("");
  const [note, setNote] = useState("");
  const [refundTo, setRefundTo] = useState<"original" | "store-credit">("original");
  const [errors, setErrors] = useState<{ items?: string; reason?: string; note?: string }>({});
  const [busy, setBusy] = useState(false);

  const subtotal = useMemo(() => items.reduce((s, l) => s + (picked[l.key] ?? 0) * l.unit, 0), [items, picked]);
  const refund = refundTo === "store-credit" ? Math.round(subtotal * 1.1) : subtotal;
  const m = (v: number) => formatMoney(v, order.currency, { forceCents: true });

  const submit = async () => {
    const e: typeof errors = {};
    if (!Object.values(picked).some((q) => q > 0)) e.items = "Choose at least one item to return.";
    if (!reason) e.reason = "Choose a reason. It helps us fix what went wrong.";
    if ((reason === "fault" || reason === "arrived-damaged" || reason === "other") && note.trim().length < 10) e.note = "Tell us a little about what happened (at least 10 characters).";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await sleep(Math.min(1000, demoLatency()));
    const rma = `RMA-${shortId(6)}`;
    const creditCode = refundTo === "store-credit" ? giftCardCode() : undefined;
    const request: ReturnRequest = {
      rma,
      createdAt: new Date().toISOString(),
      lines: Object.entries(picked)
        .filter(([, q]) => q > 0)
        .map(([key, qty]) => ({ key, qty })),
      reason: reason as ReturnReason,
      note: note.trim() || undefined,
      refundTo,
      refund,
      creditCode,
    };
    addReturn(order.id, request);
    if (creditCode) issueGiftCard(creditCode, Math.round(refund / CURRENCIES[order.currency].rate), order.email);
    setBusy(false);
    onDone(rma);
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
      <div className="grid content-start gap-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="display-s">
            Return items from <span className="data">{order.id}</span>
          </h2>
          <button type="button" onClick={onBack} className="text-sm underline underline-offset-4">
            Different order
          </button>
        </div>
        <fieldset className="grid gap-3" aria-describedby={errors.items ? "items-error" : undefined}>
          <legend className="mb-1 text-sm font-medium">What are you sending back?</legend>
          {items.map((l) => {
            const q = picked[l.key] ?? 0;
            return (
              <div key={l.key} className={cn("flex flex-wrap items-center gap-4 rounded-[10px] border p-3", q ? "border-ink" : "border-line")}>
                <label className="flex flex-1 cursor-pointer items-center gap-4">
                  <input
                    type="checkbox"
                    className="size-5 accent-[var(--ink)]"
                    checked={q > 0}
                    onChange={(e) => setPicked({ ...picked, [l.key]: e.target.checked ? l.qty : 0 })}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/products/${l.slug}/${l.colourway}-a-sm.webp`} alt="" className="size-14 rounded-md bg-surface object-contain" />
                  <span>
                    <span className="block font-medium">{l.name}</span>
                    <span className="text-sm text-ink-2">
                      {COLOURWAYS[l.colourway].name}
                      {l.variantLabel && ` · ${l.variantLabel}`} · {m(l.unit)}
                    </span>
                  </span>
                </label>
                {l.qty > 1 && q > 0 && <QuantityStepper size="sm" value={q} min={1} max={l.qty} onChange={(v) => setPicked({ ...picked, [l.key]: v })} label={`Quantity of ${l.model} to return`} />}
              </div>
            );
          })}
          {errors.items && <FieldError id="items-error">{errors.items}</FieldError>}
        </fieldset>
        <SelectField label="Reason" value={reason} onChange={(e) => setReason(e.target.value as ReturnReason)} error={errors.reason}>
          <option value="">Choose a reason…</option>
          {REASONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </SelectField>
        <TextAreaField
          label="Anything we should know?"
          optional={!(reason === "fault" || reason === "arrived-damaged" || reason === "other")}
          hint={reason === "fault" ? "What happens, and when? E.g. “Left cup crackles above half volume.”" : undefined}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          error={errors.note}
          className="[&_textarea]:min-h-24"
        />
        <fieldset className="grid gap-2.5">
          <legend className="mb-1 text-sm font-medium">Refund to</legend>
          <RadioCard name="refund" value="original" checked={refundTo === "original"} onChange={() => setRefundTo("original")}>
            <span className="font-medium">Original payment method</span>
            <span className="mt-0.5 block text-[0.82rem] text-ink-2">3 business days after it reaches us.</span>
          </RadioCard>
          <RadioCard name="refund" value="store-credit" checked={refundTo === "store-credit"} onChange={() => setRefundTo("store-credit")}>
            <span className="font-medium">Sone credit, plus 10%</span>
            <span className="mt-0.5 block text-[0.82rem] text-ink-2">Issued as a gift card code as soon as you print the label.</span>
          </RadioCard>
        </fieldset>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="grid gap-4 rounded-[var(--radius-tile)] bg-surface p-6">
          <h2 className="font-medium">Your refund</h2>
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-2">Items</dt>
              <dd className="data">{m(subtotal)}</dd>
            </div>
            {refundTo === "store-credit" && (
              <div className="flex justify-between text-ok">
                <dt>Credit bonus</dt>
                <dd className="data">+{m(refund - subtotal)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-3 font-medium">
              <dt>Refund</dt>
              <dd className="data">{m(refund)}</dd>
            </div>
          </dl>
          <p className="text-[0.8rem] text-ink-3">Return shipping is free. Original shipping isn&rsquo;t refunded unless the item was faulty.</p>
          <Button onClick={() => void submit()} loading={busy} loadingLabel="Creating your label">
            Create return label
          </Button>
        </div>
      </aside>
    </div>
  );
}

function ReturnLabel({ order, rma }: { order: Order; rma: string }) {
  const request = order.returns.find((r) => r.rma === rma)!;
  const { bars, total } = useMemo(() => {
    const widths = code128Widths(rma);
    const out: { x: number; w: number }[] = [];
    let x = 10;
    widths.forEach((w, i) => {
      if (i % 2 === 0) out.push({ x, w });
      x += w;
    });
    return { bars: out, total: x - 10 };
  }, [rma]);
  const from = order.address;
  return (
    <div className="grid gap-8">
      <div className="no-print">
        <h2 className="display-m">Return {rma} is ready</h2>
        <p className="mt-2 max-w-xl text-ink-2">
          Print the label and tape it over the old one, or show the barcode at any courier drop-off point. Refund: {formatMoney(request.refund, order.currency, { forceCents: true })}
          {request.creditCode ? (
            <>
              {" "}
              as Sone credit. Your code is <span className="data text-ink">{request.creditCode}</span>; it works at checkout right away.
            </>
          ) : (
            " to your original payment method."
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button icon={<IconPrint size={18} />} onClick={() => window.print()}>
            Print label
          </Button>
          <ButtonLink href="/account/" variant="secondary">
            Back to your account
          </ButtonLink>
        </div>
      </div>
      <div className="print-label w-full max-w-[560px] rounded-[var(--radius-tile)] border-2 border-dashed border-ink bg-white p-6 text-[#131518]">
        <div className="flex items-start justify-between gap-6 border-b-2 border-[#131518] pb-4">
          <div>
            <p className="text-[0.7rem] uppercase tracking-wider">From</p>
            <p className="text-sm leading-snug">
              {from?.name}
              <br />
              {from?.line1}
              <br />
              {from?.city} {from?.postcode}
              <br />
              {from ? countryByCode(from.country)?.name : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-extrabold wdth-150">sone</p>
            <p className="data text-[0.7rem]">RETURN · PREPAID</p>
          </div>
        </div>
        <div className="py-4">
          <p className="text-[0.7rem] uppercase tracking-wider">To</p>
          <p className="text-lg font-medium leading-snug">
            Sone Returns, Dock 4
            <br />
            Van Nelleweg 1
            <br />
            3044 BC Rotterdam, Netherlands
          </p>
        </div>
        <svg viewBox={`0 0 ${total + 20} 70`} className="h-20 w-full" role="img" aria-label={`Barcode for ${rma}`} preserveAspectRatio="none" shapeRendering="crispEdges">
          {bars.map((b) => (
            <rect key={b.x} x={b.x} y={0} width={b.w} height={70} fill="#131518" />
          ))}
        </svg>
        <div className="mt-2 flex justify-between">
          <span className="data text-lg tracking-widest">{rma}</span>
          <span className="data text-sm">
            {order.id} · {formatLongDate(request.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
