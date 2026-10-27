"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconCalendarFallback } from "./icons-local";
import { IconCheck, IconCopy, IconGift, IconPrint } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { SummaryRows } from "@/components/bag/summary";
import { COLOURWAYS } from "@/lib/catalog/products";
import { formatMoney } from "@/lib/currency";
import { deliveryIcs, downloadText } from "@/lib/download";
import { formatDayRange, formatLongDate } from "@/lib/format";
import { brandLabel } from "@/lib/payments/card";
import { payInFour } from "@/lib/pricing";
import { countryByCode } from "@/lib/shipping";
import { useSessionUser, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { signUpSchema } from "@/lib/validation/schemas";
import type { Order } from "@/lib/orders/types";

export function Confirmation() {
  const sp = useSearchParams();
  const id = sp.get("order");
  const hydrated = useHydrated();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const reduce = useReducedMotion();

  if (!hydrated) return <div className="skeleton h-96" aria-hidden="true" />;
  if (!order)
    return (
      <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-16 text-center">
        <p className="display-s">We can&rsquo;t find that order on this device</p>
        <p className="mx-auto mt-2 max-w-md text-ink-2">Orders in this demo are stored in your browser. Look it up with your order number and email instead.</p>
        <ButtonLink href="/track/" className="mt-6">
          Track an order
        </ButtonLink>
      </div>
    );

  const country = order.address ? countryByCode(order.address.country) : undefined;
  const first = order.address?.name.split(" ")[0] ?? order.email.split("@")[0];
  const m = (v: number) => formatMoney(v, order.currency, { forceCents: true });
  const pay = order.payment;
  const paidWith =
    pay.method === "card"
      ? `${brandLabel(pay.brand ?? "unknown")} ending ${pay.last4}`
      : pay.method === "wallet"
        ? "Express wallet"
        : pay.method === "paypal"
          ? "PayPal"
          : pay.method === "pay-in-4"
            ? "Pay in 4"
            : pay.method === "cod"
              ? `Cash on delivery: ${m(order.totals.total)} due to the courier`
              : "Gift card";

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
      <div>
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden="true">
            <circle cx="32" cy="32" r="30" fill="none" stroke="var(--line)" strokeWidth="2" />
            <motion.circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              stroke="var(--ok)"
              strokeWidth="2"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
              style={{ rotate: -90, transformOrigin: "50% 50%" }}
            />
            <motion.path
              d="M20 33 L28 41 L45 23"
              fill="none"
              stroke="var(--ok)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: reduce ? 0 : 0.45, duration: 0.4 }}
            />
          </svg>
          <div>
            <p className="text-sm text-ink-2">Order {order.id}</p>
            <h1 className="display-m">Thank you, {first}.</h1>
          </div>
        </div>
        <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">
          Your order is confirmed and a receipt is on its way to <span className="text-ink">{order.email}</span>.{" "}
          {order.deliveryFrom && order.deliveryTo ? (
            <>
              It should arrive <span className="text-ink">{formatDayRange(new Date(order.deliveryFrom), new Date(order.deliveryTo))}</span>.
            </>
          ) : (
            "Gift cards are emailed on the date you chose."
          )}
        </p>

        <div className="no-print mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/track/?order=${order.id}&email=${encodeURIComponent(order.email)}`}>Track this order</ButtonLink>
          {order.deliveryFrom && order.deliveryTo && (
            <Button
              variant="secondary"
              icon={<IconCalendarFallback />}
              onClick={() => downloadText(`sone-${order.id}.ics`, deliveryIcs(order.id, new Date(order.deliveryFrom!), new Date(order.deliveryTo!), order.address?.city), "text/calendar")}
            >
              Add delivery to calendar
            </Button>
          )}
          <Button variant="secondary" icon={<IconPrint size={18} />} onClick={() => window.print()}>
            Print receipt
          </Button>
        </div>

        {order.lines.some((l) => l.giftCode) && <GiftCodes order={order} />}

        <dl className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
          {order.address && (
            <div>
              <dt className="text-sm text-ink-2">Delivering to</dt>
              <dd className="mt-1.5 leading-relaxed">
                {order.address.name}
                <br />
                {order.address.line1}
                {order.address.line2 && (
                  <>
                    <br />
                    {order.address.line2}
                  </>
                )}
                <br />
                {order.address.city}
                {order.address.region && `, ${order.address.region}`} {order.address.postcode}
                <br />
                {country?.name}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-sm text-ink-2">Paid with</dt>
            <dd className="mt-1.5">{paidWith}</dd>
            {pay.method === "pay-in-4" && (
              <dd className="mt-2 grid gap-1 text-sm text-ink-2">
                {payInFour(order.totals.total, new Date(order.createdAt)).map((p, i) => (
                  <span key={i} className="flex justify-between gap-6">
                    <span>{i === 0 ? "Paid today" : formatLongDate(p.date)}</span>
                    <span className="data">{m(p.amount)}</span>
                  </span>
                ))}
              </dd>
            )}
          </div>
          {order.giftMessage && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-ink-2">Gift message</dt>
              <dd className="mt-1.5 italic">&ldquo;{order.giftMessage}&rdquo;</dd>
            </div>
          )}
        </dl>
        <GuestAccount email={order.email} name={order.address?.name ?? ""} />
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Receipt">
        <div className="grid gap-6 rounded-[var(--radius-tile)] bg-surface p-6">
          <h2 className="display-s">Receipt</h2>
          <ul className="grid gap-4">
            {order.lines.map((l) => (
              <li key={l.key} className="flex items-start justify-between gap-4 text-sm">
                <span>
                  <span className="font-medium">{l.name}</span>
                  <span className="block text-ink-2">
                    {l.gift ? `To ${l.gift.recipientEmail}` : [COLOURWAYS[l.colourway].name, l.variantLabel].filter(Boolean).join(" · ")} · Qty {l.qty}
                  </span>
                </span>
                <span className="data shrink-0">{m(l.unit * l.qty)}</span>
              </li>
            ))}
          </ul>
          <SummaryRows totals={order.totals} />
          <p className="text-[0.78rem] text-ink-3">
            Placed {formatLongDate(order.createdAt)} · {order.id}
            {order.promoCode && ` · code ${order.promoCode}`}
          </p>
        </div>
        <p className="no-print mt-4 text-center text-sm">
          <Link href="/shop/" className="underline underline-offset-4">
            Continue shopping
          </Link>
        </p>
      </aside>
    </div>
  );
}

function GiftCodes({ order }: { order: Order }) {
  return (
    <div className="mt-8 grid gap-3 rounded-[var(--radius-tile)] border border-line p-5">
      <p className="flex items-center gap-2 font-medium">
        <IconGift size={18} /> Gift card codes
      </p>
      <p className="text-sm text-ink-2">In a live store these go to the recipients by email on the date you chose. In the demo they work right away: try one at checkout.</p>
      <ul className="grid gap-2">
        {order.lines
          .filter((l) => l.giftCode)
          .map((l) => (
            <li key={l.key} className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-well px-4 py-3 text-sm">
              <span>
                {l.gift?.recipientName} · {formatMoney((l.gift?.amountUsd ?? 0) * 100, "USD")}
              </span>
              <button
                type="button"
                className="data inline-flex items-center gap-2"
                onClick={() => {
                  void navigator.clipboard?.writeText(l.giftCode!);
                  toast({ title: "Gift card code copied", body: l.giftCode });
                }}
              >
                {l.giftCode} <IconCopy size={15} />
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
}

function GuestAccount({ email, name }: { email: string; name: string }) {
  const user = useSessionUser();
  const exists = useStore((s) => s.users.some((u) => u.email === email));
  const signUp = useStore((s) => s.signUp);
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState, setError } = useForm<{ name: string; email: string; password: string }>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",
    defaultValues: { name: name || "", email, password: "" },
  });
  if (user || exists || done) {
    return done ? (
      <p className="no-print mt-10 flex items-center gap-2 rounded-[10px] bg-well px-4 py-3 text-sm" role="status">
        <IconCheck size={16} className="text-ok" /> Account created. This order is in{" "}
        <Link href="/account/" className="underline underline-offset-4">
          your account
        </Link>
        .
      </p>
    ) : null;
  }
  return (
    <form
      noValidate
      className="no-print mt-10 grid gap-4 rounded-[var(--radius-tile)] border border-line p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={handleSubmit((v) => {
        const r = signUp(v);
        if (!r.ok) return setError("password", { message: r.error });
        setDone(true);
      })}
    >
      <div className="sm:col-span-3">
        <p className="font-medium">Save your details for next time</p>
        <p className="text-sm text-ink-2">Add a password to track this order, reorder, and check out faster.</p>
      </div>
      <input type="hidden" {...register("email")} />
      <TextField label="Name" autoComplete="name" error={formState.errors.name?.message} {...register("name")} />
      <TextField label="Password" type="password" autoComplete="new-password" hint="8+ characters, a letter and a number" error={formState.errors.password?.message} {...register("password")} />
      <Button type="submit">Create account</Button>
    </form>
  );
}
