"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { IconCopy } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { STAGES, stageIndex } from "@/lib/orders/timeline";
import { TEST_CARDS, THREE_DS_CODE } from "@/lib/payments/demo-provider";
import { PROMO_CODES } from "@/lib/promo";
import { DEMO_ACCOUNT, DEMO_GIFT_CARD, DEMO_ORDER_ID, useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { useUi } from "@/lib/ui";
import { useNow } from "@/lib/use-now";

function Copy({ value, label }: { value: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(value.replace(/\s/g, label === "card" ? "" : " "));
        toast({ title: "Copied", body: value });
      }}
      className="data inline-flex items-center gap-1.5 rounded-md bg-well px-2 py-1 text-[0.78rem] hover:bg-line"
      aria-label={`Copy ${value}`}
    >
      {value}
      <IconCopy size={13} />
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-line px-5 py-5 sm:px-6">
      <h3 className="text-[0.8rem] font-medium text-ink-2">{title}</h3>
      {children}
    </section>
  );
}

function Switch({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="text-sm">
        {label}
        <span className="block text-[0.78rem] text-ink-2">{description}</span>
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative mt-0.5 h-6 w-10 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-surface after:shadow after:transition-[translate] peer-checked:bg-trace peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-trace" aria-hidden="true" />
    </label>
  );
}

/** Everything a reviewer needs to try every scenario: test data, failure switches, the order clock, reset. */
export function DemoPanel() {
  const open = useUi((s) => s.panel === "demo");
  const openPanel = useUi((s) => s.open);
  const close = useUi((s) => s.close);
  const demo = useStore((s) => s.demo);
  const setDemo = useStore((s) => s.setDemo);
  const orders = useStore((s) => s.orders);
  const advance = useStore((s) => s.advanceOrder);
  const signIn = useStore((s) => s.signIn);
  const resetAll = useStore((s) => s.resetAll);
  const [confirmReset, setConfirmReset] = useState(false);
  const now = useNow(3000);

  return (
    <>
      <button
        type="button"
        onClick={() => openPanel("demo")}
        className="no-print fixed bottom-4 left-4 z-40 inline-flex h-10 items-center gap-2 rounded-full bg-vu px-4 text-sm font-medium text-graphite shadow-[0_10px_24px_-10px_rgb(0_0_0/0.45)] transition-[scale] hover:scale-[1.03] active:scale-95 sm:bottom-6 sm:left-6"
        style={{ color: "#131518" }}
      >
        <span className="size-2 rounded-full bg-[#131518]" aria-hidden="true" /> Demo
      </button>
      <Dialog open={open} onClose={close} variant="drawer-left" labelledBy="demo-title">
        <DialogHeader id="demo-title" title="Demo panel" onClose={close}>
          <p className="mt-1 text-[0.82rem] text-ink-2">Everything runs in your browser. Nothing is sent, charged or emailed.</p>
        </DialogHeader>
        <div className="pb-8">
          <Section title="Test cards (any future expiry, any name)">
            <ul className="grid gap-2">
              {TEST_CARDS.map((c) => (
                <li key={c.number} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <Copy value={c.number} label="card" />
                  <span className="text-ink-2">{c.outcome}</span>
                </li>
              ))}
            </ul>
            <p className="text-[0.8rem] text-ink-2">
              3-D Secure code: <Copy value={THREE_DS_CODE} />. Security code: any 3 digits (4 for Amex).
            </p>
          </Section>

          <Section title="Discount and gift card codes">
            <ul className="grid gap-2">
              {PROMO_CODES.map((p) => (
                <li key={p.code} className="flex items-center justify-between gap-2 text-sm">
                  <Copy value={p.code} />
                  <span className="text-right text-ink-2">
                    {p.label}
                    {p.expires ? " (expired)" : ""}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-2 text-sm">
                <Copy value={DEMO_GIFT_CARD} />
                <span className="text-ink-2">Gift card, $50 balance</span>
              </li>
            </ul>
          </Section>

          <Section title="Account and order">
            <p className="text-sm">
              <Copy value={DEMO_ACCOUNT.email} /> <Copy value={DEMO_ACCOUNT.password} />
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  signIn(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
                  toast({ title: `Signed in as ${DEMO_ACCOUNT.name}` });
                }}
              >
                Sign in as demo customer
              </Button>
            </div>
            <p className="text-[0.82rem] text-ink-2">
              Delivered demo order <Copy value={DEMO_ORDER_ID} /> is ready to{" "}
              <Link href={`/track/?order=${DEMO_ORDER_ID}&email=${DEMO_ACCOUNT.email}`} onClick={close} className="underline underline-offset-4">
                track
              </Link>{" "}
              or{" "}
              <Link href={`/returns/?order=${DEMO_ORDER_ID}&email=${DEMO_ACCOUNT.email}`} onClick={close} className="underline underline-offset-4">
                return
              </Link>
              .
            </p>
          </Section>

          {orders.length > 0 && (
            <Section title="Order clock (each stage takes 2 minutes)">
              <ul className="grid gap-2">
                {orders.slice(0, 6).map((o) => {
                  const i = stageIndex(o, now);
                  return (
                    <li key={o.id} className="flex items-center justify-between gap-2 text-sm">
                      <span>
                        <span className="data">{o.id}</span> <span className="text-ink-2">· {o.cancelledAt ? "Cancelled" : STAGES[i].label}</span>
                      </span>
                      <Button size="sm" variant="ghost" disabled={!!o.cancelledAt || i === STAGES.length - 1} onClick={() => advance(o.id)}>
                        Advance
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

          <Section title="Simulate problems">
            <Switch label="Slow network" description="Every request takes about 3.5 seconds, so you can see loading states." checked={demo.slowNetwork} onChange={(v) => setDemo({ slowNetwork: v })} />
            <Switch label="Force payment failure" description="Every payment is declined, whatever the card." checked={demo.forcePaymentFail} onChange={(v) => setDemo({ forcePaymentFail: v })} />
            <Switch label="Force contact failure" description="Contact forms and chat hand-offs fail to send." checked={demo.forceContactFail} onChange={(v) => setDemo({ forceContactFail: v })} />
            <p className="text-[0.8rem] text-ink-2">
              Contact form: an email containing <span className="data">+fail@</span> always fails to send; a fourth message within a minute hits the rate limit.
            </p>
          </Section>

          <Section title="Reset">
            {confirmReset ? (
              <div className="grid gap-3">
                <p className="text-sm">This clears your bag, orders, accounts, reviews and settings on this device, and restores the demo data.</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      resetAll();
                      setConfirmReset(false);
                      close();
                      toast({ title: "Demo data reset" });
                    }}
                  >
                    Reset everything
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setConfirmReset(false)} autoFocus>
                    Keep my data
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setConfirmReset(true)}>
                Reset all demo data
              </Button>
            )}
          </Section>
        </div>
      </Dialog>
    </>
  );
}
