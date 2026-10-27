"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { IconBox, IconCheck, IconClock, IconCompare, IconHeart, IconHeartFilled, IconReturn, IconShield, IconTruck } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { QuantityStepper, RadioCard, Stars, SwatchGroup } from "@/components/ui/controls";
import { FieldError } from "@/components/ui/field";
import { Price } from "@/components/ui/price";
import { useAddToBag } from "@/lib/bag-actions";
import { COLOURWAYS, LOW_STOCK, priceFor, stockFor } from "@/lib/catalog/products";
import type { ColourwayId, Product } from "@/lib/catalog/types";
import { formatDayRange } from "@/lib/format";
import { useMoney } from "@/lib/money";
import { outSoft } from "@/lib/motion";
import { demoLatency } from "@/lib/services";
import { COUNTRIES, countryByCode, deliveryWindow, methodsFor, minutesToCutoff, FREE_SHIPPING_USD } from "@/lib/shipping";
import { MAX_QTY, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { cn, sleep } from "@/lib/utils";
import { notifySchema } from "@/lib/validation/schemas";

export interface Selection {
  colourway: ColourwayId;
  variantId?: string;
  qty: number;
}

export function BuyBox({
  product,
  sel,
  setSel,
  rating,
  addRef,
}: {
  product: Product;
  sel: Selection;
  setSel: (s: Selection) => void;
  rating: { average: number; count: number };
  addRef: React.RefObject<HTMLDivElement | null>;
}) {
  const router = useRouter();
  const addToBag = useAddToBag();
  const hydrated = useHydrated();
  const wished = useStore((s) => s.wishlist.includes(product.slug));
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const comparing = useStore((s) => s.compare.includes(product.slug));
  const compareCount = useStore((s) => s.compare.length);
  const toggleCompare = useStore((s) => s.toggleCompare);
  const stock = stockFor(product, sel.colourway);
  const price = priceFor(product, sel.variantId);
  const soldOut = stock === 0;
  const media = useRef<HTMLDivElement>(null);

  const add = (buyNow = false) => {
    addToBag({ slug: product.slug, colourway: sel.colourway, variantId: sel.variantId, qty: sel.qty }, media.current ?? addRef.current, { openBag: false });
    if (buyNow) router.push("/checkout/");
  };

  return (
    <div className="grid gap-7">
      <div>
        <nav aria-label="Breadcrumb" className="mb-4 text-[0.82rem] text-ink-3">
          <ol className="flex flex-wrap gap-1.5">
            <li>
              <Link href="/shop/" className="hover:text-ink">
                Shop
              </Link>{" "}
              /
            </li>
            <li>
              <Link href={`/shop/${product.category}/`} className="capitalize hover:text-ink">
                {product.category}
              </Link>{" "}
              /
            </li>
            <li aria-current="page" className="text-ink-2">
              {product.model}
            </li>
          </ol>
        </nav>
        <h1>
          <span className="display-l block">{product.model}</span>
          <span className="mt-2 block text-lg text-ink-2">{product.name.replace(product.model, "").trim() || product.name}</span>
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Price usd={price} className="text-xl" />
          {rating.count > 0 && (
            <a href="#reviews" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink">
              <Stars value={rating.average} size={14} />
              <span className="data">{rating.average.toFixed(1)}</span>
              <span className="underline underline-offset-4">{rating.count} reviews</span>
            </a>
          )}
        </div>
        <p className="mt-4 text-[1.05rem] leading-relaxed">{product.tagline}</p>
      </div>

      {product.colourways.length > 1 && (
        <SwatchGroup
          value={sel.colourway}
          onChange={(c) => setSel({ ...sel, colourway: c })}
          options={product.colourways.map((c) => c.id)}
          soldOut={product.colourways.filter((c) => c.stock === 0).map((c) => c.id)}
          legend={
            <>
              Colour: <span className="font-medium">{COLOURWAYS[sel.colourway].name}</span> <span className="text-ink-3">· {COLOURWAYS[sel.colourway].note}</span>
            </>
          }
        />
      )}

      {product.variants && (
        <fieldset>
          <legend className="mb-2.5 text-sm">{product.variants.name}</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {product.variants.options.map((o) => (
              <RadioCard key={o.id} name="variant" value={o.id} checked={(sel.variantId ?? product.variants!.options[0].id) === o.id} onChange={(v) => setSel({ ...sel, variantId: v })}>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{o.label}</span>
                  <Price usd={o.price} className="text-sm" />
                </span>
                {o.note && <span className="mt-0.5 block text-[0.8rem] text-ink-2">{o.note}</span>}
              </RadioCard>
            ))}
          </div>
        </fieldset>
      )}

      <StockNote stock={stock} colour={COLOURWAYS[sel.colourway].name} />

      <AnimatePresence mode="wait" initial={false}>
        {soldOut ? (
          <motion.div key="notify" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={outSoft}>
            <NotifyForm key={sel.colourway} product={product} colourway={sel.colourway} />
          </motion.div>
        ) : (
          <motion.div key="buy" ref={addRef} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={outSoft} className="grid gap-3">
            <div className="flex gap-3" ref={media}>
              <QuantityStepper value={sel.qty} onChange={(qty) => setSel({ ...sel, qty })} max={Math.min(MAX_QTY, stock)} />
              <Button size="md" className="flex-1" onClick={() => add()}>
                Add to bag · <Price usd={price * sel.qty} className="text-act-ink" />
              </Button>
            </div>
            <Button variant="secondary" onClick={() => add(true)}>
              Buy now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <button
          type="button"
          aria-pressed={hydrated && wished}
          onClick={() => {
            const added = toggleWishlist(product.slug);
            toast({ title: added ? "Saved to your wishlist" : "Removed from your wishlist", body: product.name, action: added ? { label: "View", onClick: () => router.push("/wishlist/") } : undefined });
          }}
          className="inline-flex items-center gap-2 text-ink-2 hover:text-ink"
        >
          {hydrated && wished ? <IconHeartFilled size={18} className="text-trace" /> : <IconHeart size={18} />}
          {hydrated && wished ? "Saved" : "Save for later"}
        </button>
        {product.tuning.length > 0 && (
          <button
            type="button"
            aria-pressed={hydrated && comparing}
            onClick={() => {
              const r = toggleCompare(product.slug);
              if (!r.ok) toast({ title: "You can compare three at a time", body: "Remove one from the compare page first.", tone: "error", action: { label: "Open compare", onClick: () => router.push("/compare/") } });
              else if (!comparing) toast({ title: `Added ${product.model} to compare`, action: { label: "Compare now", onClick: () => router.push("/compare/") } });
            }}
            className="inline-flex items-center gap-2 text-ink-2 hover:text-ink"
          >
            <IconCompare size={18} />
            {hydrated && comparing ? `Comparing (${compareCount})` : "Compare"}
          </button>
        )}
      </div>

      <DeliveryEstimator price={price * sel.qty} />

      <ul className="grid gap-3 border-t border-line pt-6 text-sm text-ink-2">
        <li className="flex gap-3">
          <IconReturn size={18} className="shrink-0 text-ink" /> 30 days to return it, opened or not. We send the label.
        </li>
        <li className="flex gap-3">
          <IconShield size={18} className="shrink-0 text-ink" /> Two-year warranty. Register it for a third.
        </li>
        <li className="flex gap-3">
          <IconBox size={18} className="shrink-0 text-ink" /> In the box: {product.inTheBox.join(", ").toLowerCase()}.
        </li>
      </ul>
    </div>
  );
}

function StockNote({ stock, colour }: { stock: number; colour: string }) {
  if (stock === 0)
    return (
      <p className="flex items-center gap-2 text-sm text-fault">
        <span className="size-2 rounded-full bg-fault" aria-hidden="true" /> {colour} is sold out. More arrive in late November.
      </p>
    );
  if (stock <= LOW_STOCK)
    return (
      <p className="flex items-center gap-2 text-sm text-fault">
        <span className="size-2 animate-pulse rounded-full bg-fault motion-reduce:animate-none" aria-hidden="true" /> Only {stock} left in {colour}.
      </p>
    );
  return (
    <p className="flex items-center gap-2 text-sm text-ok">
      <span className="size-2 rounded-full bg-ok" aria-hidden="true" /> In stock, ships from Rotterdam.
    </p>
  );
}

function NotifyForm({ product, colourway }: { product: Product; colourway: ColourwayId }) {
  const subscribe = useStore((s) => s.subscribeNotify);
  const session = useStore((s) => s.session);
  const [done, setDone] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<{ email: string }>({
    resolver: zodResolver(notifySchema),
    mode: "onTouched",
    defaultValues: { email: session ?? "" },
  });
  if (done)
    return (
      <p role="status" className="flex items-start gap-3 rounded-[10px] border border-line bg-surface p-4 text-sm">
        <IconCheck size={18} className="mt-0.5 shrink-0 text-ok" />
        We&rsquo;ll email {done} once when {product.model} in {COLOURWAYS[colourway].name} is back, and not again.
      </p>
    );
  const error = formState.errors.email?.message;
  return (
    <form
      noValidate
      className="grid gap-2.5 rounded-[10px] border border-line bg-surface p-4"
      onSubmit={handleSubmit(async ({ email }) => {
        await sleep(Math.min(800, demoLatency()));
        subscribe({ slug: product.slug, colourway, email });
        setDone(email);
      })}
    >
      <label htmlFor="notify-email" className="text-sm font-medium">
        Email me when {COLOURWAYS[colourway].name} is back
      </label>
      <div className="flex gap-2">
        <input
          id="notify-email"
          type="email"
          autoComplete="email"
          className="ctl"
          placeholder="name@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "notify-error" : undefined}
          {...register("email")}
        />
        <Button type="submit" loading={formState.isSubmitting}>
          Notify me
        </Button>
      </div>
      {error && <FieldError id="notify-error">{error}</FieldError>}
    </form>
  );
}

function DeliveryEstimator({ price }: { price: number }) {
  const money = useMoney();
  const [code, setCode] = useState("AE");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  const country = countryByCode(code)!;
  const methods = useMemo(() => methodsFor(country), [country]);
  if (!now) return <div className="skeleton h-24" aria-hidden="true" />;
  const cutoff = minutesToCutoff(now);
  const free = price >= FREE_SHIPPING_USD;
  return (
    <div className="grid gap-3 rounded-[10px] border border-line p-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-medium">
          <IconTruck size={18} /> Delivery to
        </span>
        <label htmlFor="estimate-country" className="sr-only">
          Country
        </label>
        <select id="estimate-country" value={code} onChange={(e) => setCode(e.target.value)} className="ctl min-h-9 w-auto max-w-[60%] py-1 text-sm">
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <ul className="grid gap-1.5">
        {methods.map((m) => {
          const w = deliveryWindow(m, country, now);
          return (
            <li key={m.id} className="flex items-baseline justify-between gap-3">
              <span>
                {m.label} <span className="text-ink-2">· {formatDayRange(w.from, w.to)}</span>
              </span>
              <span className={cn("data shrink-0", m.id === "standard" && free && "text-ok")}>{m.id === "standard" && free ? "Free" : money(m.price)}</span>
            </li>
          );
        })}
      </ul>
      {cutoff !== null && (
        <p className="flex items-center gap-2 text-ink-2">
          <IconClock size={16} /> Order in the next{" "}
          <span className="data text-ink">
            {Math.floor(cutoff / 60)} h {cutoff % 60} min
          </span>{" "}
          and it leaves today.
        </p>
      )}
    </div>
  );
}
