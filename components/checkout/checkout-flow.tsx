"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { BagLineItem } from "@/components/bag/bag-line";
import { PromoField } from "@/components/bag/promo-field";
import { SummaryRows } from "@/components/bag/summary";
import { IconAlert, IconCard, IconCheck, IconGift, IconLock, IconTruck } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { RadioCard } from "@/components/ui/controls";
import { Checkbox, FieldError, TextField } from "@/components/ui/field";
import { useBag } from "@/lib/bag";
import { convert, CURRENCIES, formatMoney, type Currency } from "@/lib/currency";
import { formatDayRange } from "@/lib/format";
import { buildOrder, giftCardCode } from "@/lib/orders/create";
import type { Address } from "@/lib/orders/types";
import { detectBrand } from "@/lib/payments/card";
import { PAY_IN_4_MAX_USD } from "@/lib/payments/demo-provider";
import type { PaymentMethodId, PaymentResult } from "@/lib/payments/provider";
import { computeTotals, payInFour } from "@/lib/pricing";
import { demoLatency, payments } from "@/lib/services";
import { countryByCode, deliveryWindow, methodsFor, type ShippingSpeed } from "@/lib/shipping";
import { DEMO_ACCOUNT, useSessionUser, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn, sleep } from "@/lib/utils";
import { addressSchema, cardSchema, contactInfoSchema, type AddressInput, type CardFormInput } from "@/lib/validation/schemas";
import { AddressFields } from "./address-fields";
import { CardForm } from "./card-form";
import { ProcessingOverlay, RedirectDialog, ThreeDSDialog, WalletSheet } from "./payment-dialogs";

const DEFAULT_COUNTRY: Record<Currency, string> = { USD: "US", EUR: "DE", GBP: "GB", AED: "AE" };
const WALLET_ADDRESS: Address = {
  name: DEMO_ACCOUNT.name,
  line1: "Office 1204, Al Maryah Tower",
  city: "Abu Dhabi",
  region: "Abu Dhabi",
  country: "AE",
  phone: "+971 50 123 4567",
};

type PayError = { message: string; retryable?: boolean } | null;

// Stable empty list: a fresh [] from a store selector would re-render forever.
const NO_ADDRESSES: (Address & { id: string; isDefault?: boolean })[] = [];

export function CheckoutFlow() {
  const hydrated = useHydrated();
  const router = useRouter();
  const reduce = useReducedMotion();
  const user = useSessionUser();
  const savedAddresses = useStore((s) => (s.session ? s.addresses[s.session] ?? NO_ADDRESSES : NO_ADDRESSES));
  const store = useStore;

  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState<AddressInput | null>(null);
  const [speed, setSpeed] = useState<ShippingSpeed>("standard");
  const [payMethod, setPayMethod] = useState<PaymentMethodId>("card");
  const [giftCard, setGiftCard] = useState<{ code: string; balanceUsd: number } | null>(null);
  const [payError, setPayError] = useState<PayError>(null);
  const [processing, setProcessing] = useState<"idle" | "working" | "done">("idle");
  const [challenge, setChallenge] = useState<{ id: string; last4?: string } | null>(null);
  const [wallet, setWallet] = useState<null | "checkout" | "express">(null);
  const [redirect, setRedirect] = useState<null | "checkout" | "express">(null);
  const [saveCard, setSaveCard] = useState(true);
  const [saveAddress, setSaveAddress] = useState(true);
  const [placed, setPlaced] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const country = address ? countryByCode(address.country) ?? null : null;
  const methods = country ? methodsFor(country) : [];
  const method = methods.find((m) => m.id === speed) ?? methods[0] ?? null;
  const { lines, totals, currency, promo } = useBag({ method, country, cod: payMethod === "cod", giftCardUsd: giftCard?.balanceUsd });
  const giftMessage = useStore((s) => s.giftMessage);
  const giftWrap = useStore((s) => s.giftWrap);

  // Prefill from the signed-in account.
  useEffect(() => {
    if (!hydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user && !email) setEmail(user.email);
  }, [hydrated, user, email]);

  // A gift card that covers everything makes the gift card the payment method.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (totals.total === 0 && giftCard) setPayMethod("gift-card");
    else if (payMethod === "gift-card") setPayMethod("card");
  }, [totals.total, giftCard, payMethod]);

  const cardForm = useForm<CardFormInput>({ resolver: zodResolver(cardSchema), mode: "onTouched", defaultValues: { number: "", expiry: "", cvc: "", name: "" } });

  if (!hydrated) return <div className="skeleton h-96" aria-hidden="true" />;

  if (!lines.length && !placed)
    return (
      <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-16 text-center">
        <p className="display-s">There&rsquo;s nothing to check out</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-2">Your bag is empty. Add something first, then come back here.</p>
        <ButtonLink href="/shop/" className="mt-6">
          Shop everything
        </ButtonLink>
      </div>
    );

  const eta = method && country ? deliveryWindow(method, country) : undefined;

  // Express checkout ships to the wallet's address by express, so it has its own totals.
  const expressCountry = countryByCode(WALLET_ADDRESS.country)!;
  const expressTotals = computeTotals({
    lines: lines.map((l) => ({ unitUsd: l.unitUsd, qty: l.qty, digital: !!l.gift })),
    currency,
    promo,
    method: methodsFor(expressCountry).find((m) => m.id === "express"),
    country: expressCountry,
    giftWrap,
  });

  /* ------------------------------------------------------------ payment */

  const finalize = async (res: Extract<PaymentResult, { status: "succeeded" }>, override?: { method: PaymentMethodId; address: Address; email: string }) => {
    setProcessing("done");
    setPlaced(true);
    const addr = override?.address ?? (address as Address);
    const c = countryByCode(addr.country)!;
    const m = override ? methodsFor(c).find((x) => x.id === "express")! : method!;
    const s = store.getState();
    const t = override ? expressTotals : totals;
    const order = buildOrder({
      email: override?.email ?? email,
      address: addr,
      method: m.id,
      window: deliveryWindow(m, c),
      payment: { method: override?.method ?? payMethod, paymentId: res.paymentId, brand: res.brand, last4: res.last4 },
      lines,
      totals: t,
      currency,
      promoCode: promo?.code,
      giftWrap,
      giftMessage,
    });
    // Purchased gift cards become redeemable codes right away.
    order.lines = order.lines.map((l) => {
      if (!l.gift) return l;
      const code = giftCardCode();
      s.issueGiftCard(code, l.gift.amountUsd * 100, l.gift.recipientEmail);
      return { ...l, giftCode: code };
    });
    s.placeOrder(order);
    if (giftCard && !override) s.spendGiftCard(giftCard.code, Math.round(t.giftCard / CURRENCIES[currency].rate));
    if (user && saveAddress && !override && !savedAddresses.some((a) => a.line1 === addr.line1 && a.postcode === addr.postcode)) s.saveAddress(user.email, addr);
    if (user && saveCard && payMethod === "card" && res.last4) {
      const v = cardForm.getValues();
      s.saveCard(user.email, { brand: res.brand ?? detectBrand(v.number), last4: res.last4, expiry: v.expiry, name: v.name });
    }
    await sleep(reduce ? 200 : 1100);
    s.clearBag();
    router.push(`/checkout/confirmation/?order=${order.id}`);
  };

  const handle = (res: PaymentResult, override?: Parameters<typeof finalize>[1]) => {
    if (res.status === "requires_action") {
      setProcessing("idle");
      setChallenge({ id: res.challengeId, last4: res.last4 });
      return;
    }
    if (res.status === "failed") {
      setProcessing("idle");
      setPayError({ message: res.message, retryable: res.retryable });
      if (res.field) cardForm.setError(res.field, { message: res.message });
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    void finalize(res, override);
  };

  const authorize = async (m: PaymentMethodId, override?: Parameters<typeof finalize>[1]) => {
    setPayError(null);
    setProcessing("working");
    const res = await payments.authorize({
      method: m,
      amount: override ? expressTotals.total : totals.total,
      currency,
      card: m === "card" ? cardForm.getValues() : undefined,
      country: override?.address.country ?? address?.country,
    });
    handle(res, override);
  };

  const pay = async () => {
    setPayError(null);
    if (payMethod === "card") {
      const ok = await cardForm.trigger();
      if (!ok) return;
    }
    if (payMethod === "wallet") return setWallet("checkout");
    if (payMethod === "paypal") return setRedirect("checkout");
    await authorize(payMethod);
  };

  const express = (m: "wallet" | "paypal") => {
    const override = { method: m, address: WALLET_ADDRESS, email: user?.email ?? DEMO_ACCOUNT.email };
    return () => authorize(m, override);
  };

  const payLabel =
    payMethod === "cod"
      ? `Place order · pay ${formatMoney(totals.total, currency)} on delivery`
      : payMethod === "paypal"
        ? "Continue to PayPal"
        : payMethod === "wallet"
          ? "Pay with express wallet"
          : payMethod === "gift-card"
            ? "Place order"
            : payMethod === "pay-in-4"
              ? `Pay ${formatMoney(payInFour(totals.total)[0].amount, currency, { forceCents: true })} today`
              : `Pay ${formatMoney(totals.total, currency, { forceCents: true })}`;

  /* --------------------------------------------------------------- view */

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16">
      <div className="grid content-start gap-6">
        {step === 0 && (
          <section aria-labelledby="express-title" className="grid gap-3 rounded-[var(--radius-tile)] border border-line p-5">
            <h2 id="express-title" className="text-sm font-medium">
              Express checkout
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setWallet("express")} className="flex h-12 items-center justify-center gap-2 rounded-[var(--radius-ctl)] bg-act font-medium text-act-ink hover:bg-act-hover">
                <IconLock size={16} /> Express wallet
              </button>
              <button type="button" onClick={() => setRedirect("express")} className="flex h-12 items-center justify-center rounded-[var(--radius-ctl)] border border-line-strong font-medium hover:border-ink">
                PayPal
              </button>
            </div>
            <p className="text-[0.78rem] text-ink-3">Uses the address and card saved in your wallet. In this demo, a sample address in Abu Dhabi.</p>
          </section>
        )}

        <Step n={1} title="Contact" active={step === 0} done={step > 0} summary={email} onEdit={() => setStep(0)}>
          <ContactStep
            defaultEmail={email}
            onDone={(v) => {
              setEmail(v);
              setStep(1);
            }}
          />
        </Step>

        <Step
          n={2}
          title={totals.hasPhysical ? "Delivery" : "Billing address"}
          active={step === 1}
          done={step > 1}
          summary={
            address && (
              <>
                {address.name}, {address.line1}, {address.city}
                {address.postcode ? ` ${address.postcode}` : ""}, {countryByCode(address.country)?.name}
                {totals.hasPhysical && method && eta && (
                  <span className="mt-1 block">
                    {method.label} · {formatDayRange(eta.from, eta.to)}
                  </span>
                )}
              </>
            )
          }
          onEdit={() => setStep(1)}
        >
          <DeliveryStep
            initial={address ?? savedAddresses.find((a) => a.isDefault) ?? { country: DEFAULT_COUNTRY[currency] }}
            saved={savedAddresses}
            physical={totals.hasPhysical}
            speed={speed}
            setSpeed={setSpeed}
            currency={currency}
            signedIn={!!user}
            saveAddress={saveAddress}
            setSaveAddress={setSaveAddress}
            freeStandard={totals.toFreeShipping === 0}
            freeAll={promo?.effect.kind === "free-shipping"}
            onDone={(a) => {
              setAddress(a);
              if (payMethod === "cod" && a.country !== "AE") setPayMethod("card");
              setStep(2);
            }}
          />
        </Step>

        <Step n={3} title="Payment" active={step === 2} done={false}>
          <div className="grid gap-6">
            <GiftCardField applied={giftCard} onApply={setGiftCard} />
            {totals.total > 0 ? (
              <fieldset className="grid gap-2.5">
                <legend className="mb-1 text-sm font-medium">How would you like to pay?</legend>
                {(
                  [
                    { id: "card", label: "Card", note: "Visa, Mastercard, Amex, Discover", Icon: IconCard },
                    { id: "wallet", label: "Express wallet", note: "Apple Pay or Google Pay in a live store" },
                    { id: "paypal", label: "PayPal", note: "You approve it on PayPal, then come back" },
                    { id: "pay-in-4", label: "Pay in 4", note: "Four interest-free payments, two weeks apart" },
                    { id: "cod", label: "Cash on delivery", note: country?.code === "AE" ? `Pay the courier in cash or by card. ${formatMoney(convert(300, currency), currency)} fee.` : "UAE addresses only" },
                  ] as { id: PaymentMethodId; label: string; note: string }[]
                ).map((m) => {
                  const disabled = (m.id === "cod" && country?.code !== "AE") || (m.id === "pay-in-4" && totals.total > convert(PAY_IN_4_MAX_USD, currency));
                  return (
                    <RadioCard key={m.id} name="pay-method" value={m.id} checked={payMethod === m.id} onChange={(v) => setPayMethod(v as PaymentMethodId)} disabled={disabled}>
                      <span className="font-medium">{m.label}</span>
                      <span className="mt-0.5 block text-[0.82rem] text-ink-2">{m.id === "pay-in-4" && disabled ? "Orders up to $3,000" : m.note}</span>
                    </RadioCard>
                  );
                })}
              </fieldset>
            ) : (
              <p className="flex items-center gap-2 rounded-[10px] bg-well p-4 text-sm">
                <IconGift size={18} /> Your gift card covers the whole order.
              </p>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={payMethod} initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                {payMethod === "card" && (
                  <div className="grid gap-4">
                    <CardForm register={cardForm.register} errors={cardForm.formState.errors} watch={cardForm.watch} setValue={cardForm.setValue} />
                    {user && <Checkbox label="Save this card to my account" description="We keep the last four digits and expiry, never the full number." checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} />}
                  </div>
                )}
                {payMethod === "pay-in-4" && (
                  <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {payInFour(totals.total).map((p, i) => (
                      <li key={i} className="rounded-[10px] border border-line p-3 text-sm">
                        <span className="text-ink-2">{i === 0 ? "Today" : p.date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                        <span className="data mt-1 block">{formatMoney(p.amount, currency, { forceCents: true })}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </motion.div>
            </AnimatePresence>

            {payError && (
              <div ref={errorRef} tabIndex={-1} role="alert" className="flex items-start gap-3 rounded-[10px] border border-fault/30 bg-fault-wash p-4 text-sm text-fault outline-none">
                <IconAlert size={18} className="mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">Payment didn&rsquo;t go through</p>
                  <p className="mt-0.5">{payError.message}</p>
                </div>
                {payError.retryable && (
                  <Button size="sm" variant="secondary" onClick={() => void pay()}>
                    Try again
                  </Button>
                )}
              </div>
            )}

            <Button size="lg" onClick={() => void pay()} loading={processing === "working"} icon={payMethod === "card" ? <IconLock size={16} /> : undefined}>
              {payLabel}
            </Button>
            <p className="text-center text-[0.78rem] text-ink-3">
              By placing your order you agree to our{" "}
              <Link href="/legal/terms/" className="underline underline-offset-2">
                terms of sale
              </Link>
              . Demo store: no money moves.
            </p>
          </div>
        </Step>
      </div>

      <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start" aria-label="Order summary">
        <details className="group rounded-[var(--radius-tile)] bg-surface lg:open:bg-surface" open>
          <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-medium lg:pointer-events-none [&::-webkit-details-marker]:hidden">
            Order summary
            <span className="data">{formatMoney(totals.total, currency, { forceCents: true })}</span>
          </summary>
          <div className="grid gap-6 px-5 pb-6">
            <ul className="grid gap-5">
              {lines.map((l) => (
                <BagLineItem key={l.key} line={l} currency={currency} compact />
              ))}
            </ul>
            <PromoField lines={lines} />
            <SummaryRows totals={totals} shippingLabel={!address && totals.hasPhysical ? <span className="text-ink-2">Next step</span> : undefined} />
            <p className="flex items-center gap-2 text-[0.78rem] text-ink-3">
              <IconTruck size={16} /> Ships from Rotterdam. 30-day returns.
            </p>
          </div>
        </details>
      </aside>

      <ProcessingOverlay state={processing} label="Talking to your bank" />
      <ThreeDSDialog
        open={!!challenge}
        amount={totals.total}
        currency={currency}
        last4={challenge?.last4}
        onCancel={() => {
          if (!challenge) return;
          const id = challenge.id;
          setChallenge(null);
          void payments.confirmChallenge(id, "").then((r) => handle(r));
        }}
        onSubmit={async (code) => {
          if (!challenge) return null;
          const r = await payments.confirmChallenge(challenge.id, code);
          setChallenge(null);
          if (r.status === "succeeded") setProcessing("working");
          handle(r);
          return null;
        }}
      />
      <WalletSheet
        open={!!wallet}
        amount={wallet === "express" ? expressTotals.total : totals.total}
        currency={currency}
        onCancel={() => setWallet(null)}
        onApprove={() => {
          const mode = wallet;
          setWallet(null);
          void (mode === "express" ? express("wallet")() : authorize("wallet"));
        }}
      />
      <RedirectDialog
        open={!!redirect}
        provider="PayPal"
        amount={redirect === "express" ? expressTotals.total : totals.total}
        currency={currency}
        onCancel={() => {
          setRedirect(null);
          setPayError({ message: "You cancelled on PayPal, so nothing was charged. Choose another way to pay, or try PayPal again." });
        }}
        onApprove={() => {
          const mode = redirect;
          setRedirect(null);
          void (mode === "express" ? express("paypal")() : authorize("paypal"));
        }}
      />
    </div>
  );
}

/* --------------------------------------------------------------- steps */

function Step({ n, title, active, done, summary, onEdit, children }: { n: number; title: string; active: boolean; done: boolean; summary?: ReactNode; onEdit?: () => void; children: ReactNode }) {
  const reduce = useReducedMotion();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active && n > 1) heading.current?.focus();
  }, [active, n]);
  return (
    <section className={cn("rounded-[var(--radius-tile)] border p-5 transition-colors sm:p-6", active ? "border-ink" : "border-line")} aria-labelledby={`step-${n}`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={`step-${n}`} ref={heading} tabIndex={-1} className="flex items-center gap-3 outline-none">
          <span
            className={cn(
              "data inline-flex size-7 items-center justify-center rounded-full text-[0.8rem]",
              done ? "bg-ok text-white" : active ? "bg-act text-act-ink" : "bg-well text-ink-2",
            )}
            aria-hidden="true"
          >
            {done ? <IconCheck size={14} strokeWidth={2.2} /> : n}
          </span>
          <span className={cn("display-s", !active && !done && "text-ink-3")}>{title}</span>
          {done && <span className="sr-only">(completed)</span>}
        </h2>
        {done && onEdit && (
          <button type="button" onClick={onEdit} className="text-sm underline underline-offset-4">
            Change<span className="sr-only"> {title.toLowerCase()}</span>
          </button>
        )}
      </div>
      {done && summary && <p className="ml-10 mt-2 text-sm text-ink-2">{summary}</p>}
      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="pt-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ContactStep({ defaultEmail, onDone }: { defaultEmail: string; onDone: (email: string) => void }) {
  const user = useSessionUser();
  const signIn = useStore((s) => s.signIn);
  const signOut = useStore((s) => s.signOut);
  const subscribe = useStore((s) => s.subscribeNewsletter);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const { register, handleSubmit, formState, setValue } = useForm<{ email: string; marketing?: boolean }>({
    resolver: zodResolver(contactInfoSchema),
    mode: "onTouched",
    defaultValues: { email: defaultEmail, marketing: false },
  });
  useEffect(() => {
    if (user) setValue("email", user.email);
  }, [user, setValue]);

  if (signingIn)
    return (
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const r = signIn(String(f.get("email")), String(f.get("password")));
          if (!r.ok) return setAuthError(r.error);
          setSigningIn(false);
        }}
      >
        <TextField label="Email" name="email" type="email" autoComplete="username" defaultValue={DEMO_ACCOUNT.email} />
        <TextField label="Password" name="password" type="password" autoComplete="current-password" hint={`Demo account: ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}`} defaultValue="" />
        {authError && <FieldError>{authError}</FieldError>}
        <div className="flex gap-3">
          <Button type="submit">Sign in</Button>
          <Button variant="ghost" onClick={() => setSigningIn(false)}>
            Check out as a guest
          </Button>
        </div>
      </form>
    );

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={handleSubmit(async (v) => {
        await sleep(Math.min(400, demoLatency()));
        if (v.marketing) subscribe(v.email);
        onDone(v.email);
      })}
    >
      {user ? (
        <p className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-well px-4 py-3 text-sm">
          <span>
            Signed in as <span className="font-medium">{user.email}</span>
          </span>
          <button type="button" onClick={signOut} className="underline underline-offset-4">
            Sign out
          </button>
        </p>
      ) : (
        <p className="text-sm text-ink-2">
          Have an account?{" "}
          <button type="button" onClick={() => setSigningIn(true)} className="font-medium text-ink underline underline-offset-4">
            Sign in
          </button>{" "}
          for saved addresses and cards.
        </p>
      )}
      <TextField label="Email" type="email" autoComplete="email" inputMode="email" enterKeyHint="next" hint="For your receipt and delivery updates." error={formState.errors.email?.message} readOnly={!!user} {...register("email")} />
      <Checkbox label="Email me about new products and offers" {...register("marketing")} />
      <Button type="submit" loading={formState.isSubmitting} className="w-full sm:w-fit">
        Continue to delivery
      </Button>
    </form>
  );
}

function DeliveryStep({
  initial,
  saved,
  physical,
  speed,
  setSpeed,
  currency,
  signedIn,
  saveAddress,
  setSaveAddress,
  freeStandard,
  freeAll,
  onDone,
}: {
  initial: Partial<AddressInput>;
  saved: (Address & { id: string; isDefault?: boolean })[];
  physical: boolean;
  speed: ShippingSpeed;
  setSpeed: (s: ShippingSpeed) => void;
  currency: Currency;
  signedIn: boolean;
  saveAddress: boolean;
  setSaveAddress: (v: boolean) => void;
  freeStandard: boolean;
  freeAll: boolean;
  onDone: (a: AddressInput) => void;
}) {
  const [useSaved, setUseSaved] = useState<string | null>(saved.find((a) => a.isDefault)?.id ?? null);
  const form = useForm<AddressInput>({ resolver: zodResolver(addressSchema), mode: "onTouched", defaultValues: { line2: "", region: "", postcode: "", ...initial } });
  const watchedCountry = form.watch("country");
  const chosen = saved.find((a) => a.id === useSaved);
  const country = countryByCode(chosen?.country ?? watchedCountry) ?? null;
  const methods = useMemo(() => (country ? methodsFor(country) : []), [country]);

  useEffect(() => {
    if (methods.length && !methods.some((m) => m.id === speed)) setSpeed(methods[0].id);
  }, [methods, speed, setSpeed]);

  // Region and postcode rules change with the country, so clear them on change.
  const prevCountry = useRef(watchedCountry);
  useEffect(() => {
    if (prevCountry.current !== watchedCountry) {
      form.setValue("region", "");
      form.setValue("postcode", "");
      form.clearErrors(["region", "postcode"]);
      prevCountry.current = watchedCountry;
    }
  }, [watchedCountry, form]);

  const submit = async () => {
    if (chosen) return onDone(chosen as AddressInput);
    await form.handleSubmit(async (v) => {
      await sleep(Math.min(400, demoLatency()));
      onDone(v);
    })();
  };

  return (
    <div className="grid gap-6">
      {saved.length > 0 && (
        <fieldset className="grid gap-2.5">
          <legend className="mb-1 text-sm font-medium">Saved addresses</legend>
          {saved.map((a) => (
            <RadioCard key={a.id} name="saved-address" value={a.id} checked={useSaved === a.id} onChange={() => setUseSaved(a.id)}>
              <span className="font-medium">{a.name}</span>
              <span className="mt-0.5 block text-[0.85rem] text-ink-2">
                {a.line1}, {a.city}, {countryByCode(a.country)?.name}
              </span>
            </RadioCard>
          ))}
          <RadioCard name="saved-address" value="new" checked={useSaved === null} onChange={() => setUseSaved(null)}>
            <span className="font-medium">Use a new address</span>
          </RadioCard>
        </fieldset>
      )}

      {!chosen && (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="grid gap-4"
        >
          <AddressFields register={form.register} errors={form.formState.errors} watch={form.watch} section={physical ? "shipping" : "billing"} />
          {signedIn && <Checkbox label="Save this address to my account" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
        </form>
      )}

      {physical && country && (
        <fieldset className="grid gap-2.5">
          <legend className="mb-1 text-sm font-medium">Delivery speed to {country.name}</legend>
          {methods.map((m) => {
            const w = deliveryWindow(m, country);
            const free = freeAll || (m.id === "standard" && freeStandard);
            return (
              <RadioCard key={m.id} name="speed" value={m.id} checked={speed === m.id} onChange={(v) => setSpeed(v as ShippingSpeed)}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{m.label}</span>
                  <span className={cn("data text-sm", free && "text-ok")}>{free ? "Free" : formatMoney(convert(m.price, currency), currency)}</span>
                </span>
                <span className="mt-0.5 block text-[0.85rem] text-ink-2">Arrives {formatDayRange(w.from, w.to)}</span>
              </RadioCard>
            );
          })}
        </fieldset>
      )}

      <Button onClick={() => void submit()} loading={form.formState.isSubmitting} className="w-full sm:w-fit">
        Continue to payment
      </Button>
    </div>
  );
}

function GiftCardField({ applied, onApply }: { applied: { code: string; balanceUsd: number } | null; onApply: (g: { code: string; balanceUsd: number } | null) => void }) {
  const cards = useStore((s) => s.giftCards);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (applied)
    return (
      <p className="flex items-center justify-between gap-3 rounded-[10px] bg-well px-4 py-3 text-sm">
        <span className="flex items-center gap-2">
          <IconGift size={18} /> Gift card <span className="data">{applied.code}</span> applied
        </span>
        <button type="button" onClick={() => onApply(null)} className="underline underline-offset-4">
          Remove
        </button>
      </p>
    );
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex w-fit items-center gap-2 text-sm underline underline-offset-4">
        <IconGift size={16} /> Use a gift card
      </button>
    );
  return (
    <form
      noValidate
      className="grid gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await sleep(Math.min(700, demoLatency()));
        setBusy(false);
        const code = value.trim().toUpperCase();
        const card = cards[code];
        if (!card) return setError("We can't find that gift card. Check the code in your email; it starts with SONE-.");
        if (card.balanceUsd <= 0) return setError("That gift card has been fully used.");
        onApply({ code, balanceUsd: card.balanceUsd });
      }}
    >
      <label htmlFor="gift-code" className="text-sm font-medium">
        Gift card code
      </label>
      <div className="flex gap-2">
        <input
          id="gift-code"
          className="ctl data uppercase"
          autoComplete="off"
          spellCheck={false}
          placeholder="SONE-GIFT-0050"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "gift-error" : undefined}
          autoFocus
        />
        <Button type="submit" variant="secondary" loading={busy} disabled={!value.trim()}>
          Apply
        </Button>
      </div>
      {error && <FieldError id="gift-error">{error}</FieldError>}
    </form>
  );
}

