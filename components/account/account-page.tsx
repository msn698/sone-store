"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { AddressFields } from "@/components/checkout/address-fields";
import { IconBox, IconCard, IconPin, IconPlus, IconTrash } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/controls";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/field";
import { COLOURWAYS } from "@/lib/catalog/products";
import { formatMoney } from "@/lib/currency";
import { formatLongDate } from "@/lib/format";
import { canCancel, canReturn } from "@/lib/orders/timeline";
import type { Order } from "@/lib/orders/types";
import { brandLabel, type CardBrand } from "@/lib/payments/card";
import { countryByCode } from "@/lib/shipping";
import { useSessionUser, useStore, type SavedAddress } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";
import { addressSchema, type AddressInput } from "@/lib/validation/schemas";
import { ForgotForm, SignInForm, SignUpForm } from "./auth-forms";
import { OrderStatus } from "./order-status";

const TABS = [
  { id: "orders", label: "Orders", Icon: IconBox },
  { id: "addresses", label: "Addresses", Icon: IconPin },
  { id: "cards", label: "Payment methods", Icon: IconCard },
  { id: "prefs", label: "Preferences", Icon: IconPlus },
] as const;
type Tab = (typeof TABS)[number]["id"];

const NONE: never[] = [];

export function AccountPage() {
  const hydrated = useHydrated();
  const user = useSessionUser();
  const [forgot, setForgot] = useState(false);
  if (!hydrated) return <div className="skeleton h-80" aria-hidden="true" />;
  if (!user)
    return (
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="rounded-[var(--radius-tile)] bg-surface p-6 sm:p-8">{forgot ? <ForgotForm onBack={() => setForgot(false)} /> : <SignInForm onForgot={() => setForgot(true)} />}</div>
        <div className="p-2 sm:p-8">
          <SignUpForm />
        </div>
      </div>
    );
  return <Dashboard />;
}

function Dashboard() {
  const user = useSessionUser()!;
  const signOut = useStore((s) => s.signOut);
  const [tab, setTab] = useState<Tab>("orders");

  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const choose = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
      <div>
        <p className="text-sm text-ink-2">Signed in as</p>
        <p className="font-medium">{user.name}</p>
        <p className="text-sm text-ink-2">{user.email}</p>
        <div role="tablist" aria-label="Account sections" className="mt-6 flex gap-1 overflow-x-auto lg:flex-col">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => choose(t.id)}
              className={cn("shrink-0 rounded-md px-3 py-2 text-left text-sm transition-colors", tab === t.id ? "bg-act text-act-ink" : "hover:bg-well")}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Button
          variant="quiet"
          className="mt-6"
          onClick={() => {
            signOut();
            toast({ title: "Signed out" });
          }}
        >
          Sign out
        </Button>
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "orders" && <Orders email={user.email} />}
        {tab === "addresses" && <Addresses email={user.email} />}
        {tab === "cards" && <Cards email={user.email} />}
        {tab === "prefs" && <Prefs email={user.email} />}
      </div>
    </div>
  );
}

function Orders({ email }: { email: string }) {
  const allOrders = useStore((s) => s.orders);
  const orders = allOrders.filter((o) => o.email === email);
  const now = useNow(4000);
  const cancelOrder = useStore((s) => s.cancelOrder);
  const addToBag = useStore((s) => s.addToBag);
  const router = useRouter();
  const [confirm, setConfirm] = useState<Order | null>(null);

  if (!orders.length)
    return (
      <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong p-10 text-center">
        <p className="display-s">No orders yet</p>
        <p className="mt-2 text-ink-2">Orders you place while signed in, or with this email, show up here.</p>
        <ButtonLink href="/shop/" className="mt-6">
          Start shopping
        </ButtonLink>
      </div>
    );

  return (
    <>
      <h2 className="display-s mb-6">Orders</h2>
      <ul className="grid gap-4">
        {orders.map((o) => (
          <li key={o.id} className="rounded-[var(--radius-tile)] border border-line p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="data font-medium">{o.id}</p>
                <p className="text-sm text-ink-2">
                  {formatLongDate(o.createdAt)} · {formatMoney(o.totals.total, o.currency, { forceCents: true })}
                </p>
              </div>
              <OrderStatus order={o} now={now} />
            </div>
            <ul className="mt-4 flex gap-2">
              {o.lines.map((l) => (
                <li key={l.key} className="size-14 overflow-hidden rounded-lg bg-surface" title={l.name}>
                  {!l.gift && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/products/${l.slug}/${l.colourway}-a-sm.webp`} alt={`${l.name}, ${COLOURWAYS[l.colourway].name}`} className="h-full w-full object-contain" />
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href={`/track/?order=${o.id}&email=${encodeURIComponent(o.email)}`} size="sm" variant="secondary">
                Track
              </ButtonLink>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  o.lines.filter((l) => !l.gift).forEach((l) => addToBag({ slug: l.slug, colourway: l.colourway, variantId: l.variantId, qty: l.qty }));
                  toast({ title: "Added to your bag", body: `Everything from ${o.id}`, action: { label: "Check out", onClick: () => router.push("/checkout/") } });
                }}
              >
                Buy again
              </Button>
              {canReturn(o, now) && !o.returns.length && (
                <ButtonLink href={`/returns/?order=${o.id}&email=${encodeURIComponent(o.email)}`} size="sm" variant="secondary">
                  Start a return
                </ButtonLink>
              )}
              {o.returns.map((r) => (
                <Badge key={r.rma}>Return {r.rma}</Badge>
              ))}
              {canCancel(o, now) && (
                <Button size="sm" variant="ghost" onClick={() => setConfirm(o)}>
                  Cancel order
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={!!confirm} onClose={() => setConfirm(null)} labelledBy="cancel-title">
        <div className="grid gap-4 p-6">
          <h2 id="cancel-title" className="display-s">
            Cancel {confirm?.id}?
          </h2>
          <p className="text-sm text-ink-2">It hasn&rsquo;t been packed yet, so nothing has shipped. We&rsquo;ll refund the full amount to the original payment method within 3 business days.</p>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setConfirm(null)} autoFocus>
              Keep the order
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!confirm) return;
                if (!canCancel(confirm)) {
                  toast({ title: "Too late to cancel", body: "It's been packed. You can return it once it arrives.", tone: "error" });
                } else {
                  cancelOrder(confirm.id);
                  toast({ title: `Order ${confirm.id} cancelled`, body: "Refund on its way." });
                }
                setConfirm(null);
              }}
            >
              Cancel order
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function Addresses({ email }: { email: string }) {
  const list = useStore((s) => s.addresses[email] ?? NONE) as SavedAddress[];
  const remove = useStore((s) => s.deleteAddress);
  const setDefault = useStore((s) => s.setDefaultAddress);
  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="display-s">Addresses</h2>
        <Button size="sm" onClick={() => setEditing("new")} icon={<IconPlus size={16} />}>
          Add address
        </Button>
      </div>
      {list.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((a) => (
            <li key={a.id} className="grid gap-3 rounded-[var(--radius-tile)] border border-line p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">{a.name}</p>
                {a.isDefault && <Badge>Default</Badge>}
              </div>
              <p className="text-sm leading-relaxed text-ink-2">
                {a.line1}
                {a.line2 && `, ${a.line2}`}
                <br />
                {a.city}
                {a.region && `, ${a.region}`} {a.postcode}
                <br />
                {countryByCode(a.country)?.name} · {a.phone}
              </p>
              <div className="flex flex-wrap gap-3 text-sm">
                <button type="button" className="underline underline-offset-4" onClick={() => setEditing(a)}>
                  Edit
                </button>
                {!a.isDefault && (
                  <button type="button" className="underline underline-offset-4" onClick={() => setDefault(email, a.id)}>
                    Make default
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-ink-2 hover:text-fault"
                  onClick={() => {
                    remove(email, a.id);
                    toast({ title: "Address removed" });
                  }}
                >
                  <IconTrash size={14} /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">No saved addresses. Add one here, or tick &ldquo;Save this address&rdquo; at checkout.</p>
      )}
      <Dialog open={!!editing} onClose={() => setEditing(null)} labelledBy="address-title" lightDismiss={false}>
        <DialogHeader id="address-title" title={editing === "new" ? "Add an address" : "Edit address"} onClose={() => setEditing(null)} />
        {editing && <AddressEditor email={email} address={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
      </Dialog>
    </>
  );
}

function AddressEditor({ email, address, onDone }: { email: string; address: SavedAddress | null; onDone: () => void }) {
  const save = useStore((s) => s.saveAddress);
  const form = useForm<AddressInput>({ resolver: zodResolver(addressSchema), mode: "onTouched", defaultValues: address ?? { country: "AE", line2: "", region: "", postcode: "" } });
  return (
    <form
      noValidate
      className="grid gap-5 p-5 sm:p-6"
      onSubmit={form.handleSubmit((v) => {
        save(email, { ...v, country: v.country as SavedAddress["country"], id: address?.id });
        toast({ title: address ? "Address updated" : "Address saved" });
        onDone();
      })}
    >
      <AddressFields register={form.register} errors={form.formState.errors} watch={form.watch} idPrefix="acct" />
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">Save address</Button>
      </div>
    </form>
  );
}

function Cards({ email }: { email: string }) {
  const cards = useStore((s) => s.cards[email] ?? NONE);
  const remove = useStore((s) => s.deleteCard);
  return (
    <>
      <h2 className="display-s mb-2">Payment methods</h2>
      <p className="mb-6 text-sm text-ink-2">Cards are saved at checkout. We keep the brand, last four digits and expiry, never the full number or security code.</p>
      {cards.length ? (
        <ul className="grid gap-3">
          {cards.map((c) => (
            <li key={c.id} className="flex items-center gap-4 rounded-[var(--radius-tile)] border border-line p-4">
              <span className="flex h-9 w-14 items-center justify-center rounded-md bg-chamber text-[0.65rem] uppercase tracking-wide text-chamber-ink">{c.brand}</span>
              <div className="flex-1">
                <p className="font-medium">
                  {brandLabel(c.brand as CardBrand)} ending <span className="data">{c.last4}</span>
                </p>
                <p className="text-sm text-ink-2">
                  Expires <span className="data">{c.expiry}</span> · {c.name}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-fault"
                onClick={() => {
                  remove(email, c.id);
                  toast({ title: "Card removed" });
                }}
              >
                <IconTrash size={14} /> Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-2">No saved cards.</p>
      )}
    </>
  );
}

function Prefs({ email }: { email: string }) {
  const prefs = useStore((s) => s.prefs[email]) ?? { newsletter: false, orderSms: false };
  const setPrefs = useStore((s) => s.setPrefs);
  const update = (p: Partial<typeof prefs>) => {
    setPrefs(email, { ...prefs, ...p });
    toast({ title: "Preferences saved" });
  };
  return (
    <>
      <h2 className="display-s mb-6">Preferences</h2>
      <div className="grid max-w-lg gap-5">
        <Checkbox label="Monthly newsletter" description="New products, measurements, and the occasional discount." checked={prefs.newsletter} onChange={(e) => update({ newsletter: e.target.checked })} />
        <Checkbox label="Delivery updates by text" description="Out for delivery and delivered messages to the phone on your order." checked={prefs.orderSms} onChange={(e) => update({ orderSms: e.target.checked })} />
        <p className="text-sm text-ink-2">
          Want your data removed? <Link href="/contact/?topic=order" className="underline underline-offset-4">Contact us</Link> and a person handles it within 30 days.
        </p>
      </div>
    </>
  );
}
