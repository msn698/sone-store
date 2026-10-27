"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { IconCheck, IconLock, IconShield } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { formatMoney, type Currency } from "@/lib/currency";
import { THREE_DS_CODE } from "@/lib/payments/demo-provider";
import { cn } from "@/lib/utils";

/** Full-screen "talking to the bank" state: a trace sweeps, then resolves into a check mark. */
export function ProcessingOverlay({ state, label }: { state: "idle" | "working" | "done"; label: string }) {
  const reduce = useReducedMotion();
  return (
    <Dialog open={state !== "idle"} onClose={() => {}} lightDismiss={false} label={label} className="!bg-transparent !shadow-none">
      <div className="on-chamber grid w-[min(360px,90vw)] place-items-center gap-5 rounded-2xl bg-chamber px-8 py-10 text-center text-chamber-ink" role="status" aria-live="assertive">
        <svg viewBox="0 0 120 60" className="h-16 w-32" aria-hidden="true">
          {state === "done" ? (
            <motion.path
              d="M30 32 L52 50 L92 12"
              fill="none"
              stroke="#7088ff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
            />
          ) : (
            <motion.path
              d="M0 30 C 10 30, 15 10, 25 10 S 40 50, 50 50 S 65 10, 75 10 S 90 50, 100 50 S 115 30, 120 30"
              fill="none"
              stroke="#7088ff"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0.2, pathOffset: 0 }}
              animate={reduce ? { pathLength: 1 } : { pathOffset: [0, 0.8, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </svg>
        <p className="display-s">{state === "done" ? "Payment approved" : label}</p>
        <p className="text-sm text-chamber-ink-2">{state === "done" ? "Placing your order…" : "This takes a moment. Please keep this page open."}</p>
      </div>
    </Dialog>
  );
}

/** A bank's 3-D Secure check, styled as a neutral bank page (no real bank's look). */
export function ThreeDSDialog({
  open,
  amount,
  currency,
  last4,
  onSubmit,
  onCancel,
}: {
  open: boolean;
  amount: number;
  currency: Currency;
  last4?: string;
  onSubmit: (code: string) => Promise<string | null>;
  onCancel: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode("");
    setError(null);
  }, [open]);
  return (
    <Dialog open={open} onClose={onCancel} lightDismiss={false} labelledBy="tds-title">
      <div className="w-[min(420px,92vw)]">
        <div className="flex items-center justify-between border-b border-line bg-well px-5 py-3 text-sm">
          <span className="inline-flex items-center gap-2 font-medium">
            <IconShield size={18} /> Demo Bank secure check
          </span>
          <span className="text-ink-2">Card ending {last4 ?? "3155"}</span>
        </div>
        <form
          className="grid gap-4 p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!/^\d{6}$/.test(code)) {
              setError("Enter the 6-digit code.");
              input.current?.focus();
              return;
            }
            setBusy(true);
            const err = await onSubmit(code);
            setBusy(false);
            if (err) setError(err);
          }}
        >
          <h2 id="tds-title" className="display-s">
            Confirm it&rsquo;s you
          </h2>
          <p className="text-sm text-ink-2">
            We sent a code by text to the phone ending 67 to approve <span className="data text-ink">{formatMoney(amount, currency, { forceCents: true })}</span> to Sone Audio.
          </p>
          <div className="grid gap-1.5">
            <label htmlFor="tds-code" className="text-sm font-medium">
              6-digit code
            </label>
            <p id="tds-hint" className="text-[0.8rem] text-ink-2">
              Demo: <span className="data">{THREE_DS_CODE}</span> approves, anything else fails.
            </p>
            <input
              ref={input}
              id="tds-code"
              className="ctl data text-center text-lg tracking-[0.5em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "tds-hint tds-error" : "tds-hint"}
              autoFocus
            />
            {error && <FieldError id="tds-error">{error}</FieldError>}
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onCancel} disabled={busy}>
              Cancel payment
            </Button>
            <Button type="submit" loading={busy} loadingLabel="Checking">
              Approve
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}

/**
 * Express wallet sheet. In a live store this is Apple Pay or Google Pay's own
 * sheet; the demo uses Sone's design so it never imitates either.
 */
export function WalletSheet({
  open,
  amount,
  currency,
  onApprove,
  onCancel,
}: {
  open: boolean;
  amount: number;
  currency: Currency;
  onApprove: () => void;
  onCancel: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHolding(false);
      setDone(false);
    }
  }, [open]);
  return (
    <Dialog open={open} onClose={onCancel} labelledBy="wallet-title" className="sm:!max-w-[420px]">
      <DialogHeader id="wallet-title" title="Express wallet" onClose={onCancel}>
        <p className="mt-1 text-[0.8rem] text-ink-2">Demo of an Apple Pay or Google Pay sheet. Nothing is charged.</p>
      </DialogHeader>
      <dl className="grid gap-3 p-5 text-sm">
        {[
          ["Pay with", "Wallet card •••• 4242"],
          ["Ship to", "Rami Haddad, Office 1204, Al Maryah Tower, Abu Dhabi, UAE"],
          ["Contact", "demo@sone.audio · +971 50 123 4567"],
          ["Speed", "Express"],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[88px_1fr] gap-3 border-b border-line pb-3">
            <dt className="text-ink-2">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-medium">Pay Sone Audio</dt>
          <dd className="data text-lg">{formatMoney(amount, currency, { forceCents: true })}</dd>
        </div>
      </dl>
      <div className="p-5 pt-0">
        <button
          type="button"
          disabled={done}
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onClick={() => {
            setDone(true);
            setTimeout(onApprove, reduce ? 0 : 650);
          }}
          className={cn(
            "relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-act font-medium text-act-ink transition-[scale]",
            holding && "scale-[0.98]",
          )}
        >
          {done ? <IconCheck /> : <IconLock size={18} />}
          {done ? "Approved" : "Confirm with your device"}
        </button>
      </div>
    </Dialog>
  );
}

/** Redirect-based method (PayPal in a live store): explains the hand-off and lets you pick the outcome. */
export function RedirectDialog({
  open,
  provider,
  amount,
  currency,
  onApprove,
  onCancel,
}: {
  open: boolean;
  provider: string;
  amount: number;
  currency: Currency;
  onApprove: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog open={open} onClose={onCancel} labelledBy="redirect-title" lightDismiss={false}>
      <div className="grid w-[min(440px,92vw)] gap-4 p-6">
        <h2 id="redirect-title" className="display-s">
          Continue to {provider}
        </h2>
        <p className="text-sm text-ink-2">
          In a live store you&rsquo;d now leave this page, log in to {provider} and approve{" "}
          <span className="data text-ink">{formatMoney(amount, currency, { forceCents: true })}</span>, then come straight back here. In this demo, choose what {provider} answers.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button onClick={onApprove}>Approve payment</Button>
          <Button variant="secondary" onClick={onCancel}>
            Cancel on {provider}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
