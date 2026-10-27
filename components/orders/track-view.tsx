"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { IconCopy, IconTruck } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { FieldError, TextField } from "@/components/ui/field";
import { formatDayRange, formatTime } from "@/lib/format";
import { canReturn, currentStage, STAGES, stageIndex, timeline } from "@/lib/orders/timeline";
import { demoLatency } from "@/lib/services";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { useNow } from "@/lib/use-now";
import { cn, sleep } from "@/lib/utils";
import { trackSchema } from "@/lib/validation/schemas";

const normaliseId = (s: string) => {
  const v = s.trim().toUpperCase().replace(/\s+/g, "");
  return v.startsWith("SN-") ? v : v.replace(/^SN/, "SN-");
};

export function TrackView() {
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const [found, setFound] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const { register, handleSubmit, formState, setValue } = useForm<{ orderId: string; email: string }>({ resolver: zodResolver(trackSchema), mode: "onTouched" });

  const lookup = (orderId: string, email: string) => {
    const id = normaliseId(orderId);
    const o = useStore.getState().orders.find((x) => x.id === id && x.email.toLowerCase() === email.trim().toLowerCase());
    setFound(o ? o.id : null);
    setNotFound(!o);
  };

  useEffect(() => {
    if (!hydrated) return;
    const id = sp.get("order");
    const email = sp.get("email");
    if (id && email) {
      setValue("orderId", id);
      setValue("email", email);
      // Deep links from the confirmation page and emails look the order up straight away.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      lookup(id, email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const order = found ? orders.find((o) => o.id === found) : undefined;

  return (
    <div className="grid gap-12 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16">
      <div>
        <form
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit(async (v) => {
            await sleep(Math.min(700, demoLatency()));
            lookup(v.orderId, v.email);
          })}
        >
          <TextField label="Order number" hint="In your confirmation email. Starts with SN-." autoCapitalize="characters" spellCheck={false} error={formState.errors.orderId?.message} {...register("orderId")} />
          <TextField label="Email used for the order" type="email" autoComplete="email" error={formState.errors.email?.message} {...register("email")} />
          {notFound && <FieldError>We couldn&rsquo;t find an order with that number and email. Check both, or contact us and we&rsquo;ll look it up.</FieldError>}
          <Button type="submit" loading={formState.isSubmitting} loadingLabel="Finding your order">
            Find my order
          </Button>
        </form>
        {hydrated && orders.length > 0 && (
          <div className="mt-8">
            <p className="text-sm text-ink-2">Orders on this device</p>
            <ul className="mt-2 grid gap-2">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-line px-3 py-2.5 text-left text-sm hover:border-ink-3"
                    onClick={() => {
                      setValue("orderId", o.id);
                      setValue("email", o.email);
                      lookup(o.id, o.email);
                    }}
                  >
                    <span className="data">{o.id}</span>
                    <span className="truncate text-ink-2">{o.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div aria-live="polite">{order ? <TrackResult id={order.id} /> : <EmptyTracker />}</div>
    </div>
  );
}

function EmptyTracker() {
  return (
    <div className="grid h-full min-h-60 place-items-center rounded-[var(--radius-tile)] border border-dashed border-line-strong p-10 text-center">
      <div>
        <IconTruck className="mx-auto text-ink-3" size={28} />
        <p className="mt-3 text-ink-2">Enter your order number and email to see where it is.</p>
        <p className="mt-1 text-sm text-ink-3">
          Try <span className="data">SN-DEMO01</span> with <span className="data">demo@sone.audio</span>.
        </p>
      </div>
    </div>
  );
}

function TrackResult({ id }: { id: string }) {
  const order = useStore((s) => s.orders.find((o) => o.id === id))!;
  const advance = useStore((s) => s.advanceOrder);
  const now = useNow(2000);
  const reduce = useReducedMotion();
  const events = timeline(order, now);
  const idx = stageIndex(order, now);
  const stage = currentStage(order, now);
  const progress = idx / (STAGES.length - 1);

  if (order.cancelledAt)
    return (
      <div className="rounded-[var(--radius-tile)] border border-line p-6">
        <p className="display-s">Order {order.id} was cancelled</p>
        <p className="mt-2 text-ink-2">The refund went back to the original payment method. It can take 3 business days to appear.</p>
      </div>
    );

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="data text-sm text-ink-2">{order.id}</p>
          <h2 className="display-m mt-1">{STAGES[idx].label}</h2>
          {order.deliveryFrom && order.deliveryTo && stage !== "delivered" && (
            <p className="mt-2 text-ink-2">Expected {formatDayRange(new Date(order.deliveryFrom), new Date(order.deliveryTo))}</p>
          )}
        </div>
        <button
          type="button"
          className="data inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-[0.8rem] hover:border-ink"
          onClick={() => {
            void navigator.clipboard?.writeText(order.tracking);
            toast({ title: "Tracking number copied", body: order.tracking });
          }}
        >
          {order.tracking} <IconCopy size={14} />
        </button>
      </div>

      <div className="relative px-1 pt-2" aria-hidden="true">
        <div className="h-[3px] rounded-full bg-line" />
        <motion.div className="absolute left-1 top-2 h-[3px] rounded-full bg-trace" initial={false} animate={{ width: `calc(${progress * 100}% - 0.5rem)` }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }} />
        <motion.span
          className="absolute -top-2.5 inline-flex size-8 -translate-x-1/2 items-center justify-center rounded-full bg-trace text-trace-ink shadow-lg"
          initial={false}
          animate={{ left: `${progress * 100}%` }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }}
        >
          <IconTruck size={16} />
        </motion.span>
      </div>

      <ol className="grid gap-0">
        {events.map((e) => (
          <li key={e.stage} className="grid grid-cols-[24px_1fr] gap-4">
            <span className="flex flex-col items-center">
              <span className={cn("mt-1.5 size-3 rounded-full border-2", e.done ? "border-trace bg-trace" : "border-line-strong bg-bg", e.current && "ring-4 ring-trace/20")} />
              <span className="w-px flex-1 bg-line" />
            </span>
            <div className={cn("pb-6", !e.done && "text-ink-3")}>
              <p className="font-medium">
                {e.label}
                {e.current && <span className="sr-only"> (current)</span>}
              </p>
              <p className="text-sm text-ink-2">{e.done ? `${e.detail}${e.place ? ` ${e.place}.` : ""}` : "Pending"}</p>
              {e.done && <p className="data mt-0.5 text-[0.75rem] text-ink-3">{formatTime(e.at)}</p>}
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-tile)] bg-surface p-4 text-sm">
        <p className="flex-1 text-ink-2">Demo clock: each stage takes two minutes. Skip ahead to see the next one.</p>
        <Button size="sm" variant="secondary" disabled={stage === "delivered"} onClick={() => advance(order.id)}>
          Advance one stage
        </Button>
        {canReturn(order, now) && !order.returns.length && (
          <ButtonLink size="sm" href={`/returns/?order=${order.id}&email=${encodeURIComponent(order.email)}`}>
            Start a return
          </ButtonLink>
        )}
      </div>
      <p className="text-sm text-ink-2">
        Something wrong with the delivery?{" "}
        <Link href={`/contact/?topic=order&order=${order.id}`} className="underline underline-offset-4">
          Tell us
        </Link>
        .
      </p>
    </div>
  );
}
