"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Slider } from "radix-ui";
import { useMemo, useState, useTransition } from "react";
import { IconClose, IconSliders } from "@/components/icons";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { CATEGORIES, COLOURWAYS, FEATURE_LABELS, PRODUCTS } from "@/lib/catalog/products";
import { ratingSummary, REVIEWS } from "@/lib/catalog/reviews";
import type { Category, ColourwayId, Feature, Product } from "@/lib/catalog/types";
import { convert, formatMoney } from "@/lib/currency";
import { useCurrency } from "@/lib/money";
import { impulse } from "@/lib/motion";
import { cn, pluralise } from "@/lib/utils";

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "rating", label: "Highest rated" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const PRICE_MIN = 0;
const PRICE_MAX = 1000;
const ALL_COLOURS = Object.keys(COLOURWAYS) as ColourwayId[];

const lowestPrice = (p: Product) => (p.variants ? Math.min(...p.variants.options.map((o) => o.price)) : p.price);
const rating = (slug: string) => ratingSummary(REVIEWS.filter((r) => r.product === slug)).average;

interface Filters {
  q: string;
  colours: ColourwayId[];
  features: Feature[];
  inStock: boolean;
  min: number;
  max: number;
  sort: SortId;
}

function readFilters(sp: URLSearchParams): Filters {
  const list = <T extends string>(k: string) => (sp.get(k)?.split(",").filter(Boolean) ?? []) as T[];
  return {
    q: sp.get("q") ?? "",
    colours: list<ColourwayId>("colour"),
    features: list<Feature>("feature"),
    inStock: sp.get("stock") === "1",
    min: Number(sp.get("min") ?? PRICE_MIN),
    max: Number(sp.get("max") ?? PRICE_MAX),
    sort: (sp.get("sort") as SortId) ?? "featured",
  };
}

function writeFilters(f: Filters): string {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.colours.length) sp.set("colour", f.colours.join(","));
  if (f.features.length) sp.set("feature", f.features.join(","));
  if (f.inStock) sp.set("stock", "1");
  if (f.min > PRICE_MIN) sp.set("min", String(f.min));
  if (f.max < PRICE_MAX) sp.set("max", String(f.max));
  if (f.sort !== "featured") sp.set("sort", f.sort);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function ShopView({ category }: { category?: Category }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const filters = readFilters(new URLSearchParams(sp.toString()));
  const [drawer, setDrawer] = useState(false);
  const reduce = useReducedMotion();

  const update = (patch: Partial<Filters>) => {
    startTransition(() => router.replace(`${pathname}${writeFilters({ ...filters, ...patch })}`, { scroll: false }));
  };

  const base = useMemo(() => PRODUCTS.filter((p) => (category ? p.category === category : p.category !== "gift-cards")), [category]);
  const features = useMemo(() => [...new Set(base.flatMap((p) => p.features))], [base]);
  const colours = useMemo(() => ALL_COLOURS.filter((c) => base.some((p) => p.colourways.some((x) => x.id === c))), [base]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const list = base.filter((p) => {
      if (q && !`${p.name} ${p.model} ${p.tagline} ${p.category}`.toLowerCase().includes(q)) return false;
      if (filters.colours.length && !p.colourways.some((c) => filters.colours.includes(c.id))) return false;
      if (filters.features.length && !filters.features.every((f) => p.features.includes(f))) return false;
      if (filters.inStock && !p.colourways.some((c) => c.stock > 0 && (!filters.colours.length || filters.colours.includes(c.id)))) return false;
      const price = lowestPrice(p) / 100;
      return price >= filters.min && price <= filters.max;
    });
    const sorted = [...list];
    if (filters.sort === "price-asc") sorted.sort((a, b) => lowestPrice(a) - lowestPrice(b));
    if (filters.sort === "price-desc") sorted.sort((a, b) => lowestPrice(b) - lowestPrice(a));
    if (filters.sort === "rating") sorted.sort((a, b) => rating(b.slug) - rating(a.slug));
    return sorted;
  }, [base, filters.q, filters.colours, filters.features, filters.inStock, filters.min, filters.max, filters.sort]);

  const activeCount =
    filters.colours.length + filters.features.length + (filters.inStock ? 1 : 0) + (filters.min > PRICE_MIN || filters.max < PRICE_MAX ? 1 : 0) + (filters.q ? 1 : 0);
  const clear = () => update({ q: "", colours: [], features: [], inStock: false, min: PRICE_MIN, max: PRICE_MAX });

  const panel = (
    <FilterPanel
      filters={filters}
      update={update}
      colours={colours}
      features={features}
      category={category}
    />
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-24">{panel}</div>
      </aside>

      <div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-ink-2" aria-live="polite">
            {pluralise(results.length, "product")}
            {filters.q && (
              <>
                {" "}
                for <span className="text-ink">&ldquo;{filters.q}&rdquo;</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setDrawer(true)} icon={<IconSliders size={16} />}>
              Filters{activeCount ? ` (${activeCount})` : ""}
            </Button>
            <label htmlFor="sort" className="sr-only">
              Sort by
            </label>
            <select id="sort" className="ctl min-h-9 w-auto py-1.5 text-sm" value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortId })}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeCount > 0 && (
          <ul className="-mt-4 mb-8 flex flex-wrap gap-2" aria-label="Active filters">
            {filters.q && <Chip label={`“${filters.q}”`} onRemove={() => update({ q: "" })} />}
            {filters.colours.map((c) => (
              <Chip key={c} label={COLOURWAYS[c].name} onRemove={() => update({ colours: filters.colours.filter((x) => x !== c) })} />
            ))}
            {filters.features.map((f) => (
              <Chip key={f} label={FEATURE_LABELS[f]} onRemove={() => update({ features: filters.features.filter((x) => x !== f) })} />
            ))}
            {filters.inStock && <Chip label="In stock" onRemove={() => update({ inStock: false })} />}
            {(filters.min > PRICE_MIN || filters.max < PRICE_MAX) && <Chip label={`$${filters.min} – $${filters.max}`} onRemove={() => update({ min: PRICE_MIN, max: PRICE_MAX })} />}
            <li>
              <button type="button" onClick={clear} className="h-8 px-2 text-sm text-ink-2 underline underline-offset-4 hover:text-ink">
                Clear all
              </button>
            </li>
          </ul>
        )}

        {results.length ? (
          <ul className="grid grid-cols-1 gap-x-6 gap-y-12 min-[460px]:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {results.map((p, i) => (
                <motion.li
                  key={p.slug}
                  layout={!reduce}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={impulse}
                >
                  <ProductCard product={p} morph priority={i < 3} sizes="(min-width: 1280px) 25vw, (min-width: 460px) 45vw, 92vw" />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-16 text-center">
            <p className="display-s">Nothing matches those filters</p>
            <p className="mx-auto mt-2 max-w-sm text-ink-2">Remove a filter or two, or search across every category instead.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={clear}>Clear filters</Button>
              {category && (
                <Link href={`/shop/${writeFilters({ ...filters, colours: [], features: [] })}`} className="inline-flex h-12 items-center px-4 text-sm underline underline-offset-4">
                  Search all products
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      <Dialog open={drawer} onClose={() => setDrawer(false)} variant="drawer-left" labelledBy="filters-title">
        <DialogHeader id="filters-title" title="Filters" onClose={() => setDrawer(false)} />
        <div className="p-5">{panel}</div>
        <div className="sticky bottom-0 border-t border-line bg-surface p-4">
          <Button className="w-full" onClick={() => setDrawer(false)}>
            Show {pluralise(results.length, "product")}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <li>
      <button type="button" onClick={onRemove} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-well pl-3 pr-2 text-sm hover:bg-line" aria-label={`Remove filter: ${label}`}>
        {label}
        <IconClose size={14} />
      </button>
    </li>
  );
}

function FilterPanel({
  filters,
  update,
  colours,
  features,
  category,
}: {
  filters: Filters;
  update: (p: Partial<Filters>) => void;
  colours: ColourwayId[];
  features: Feature[];
  category?: Category;
}) {
  const currency = useCurrency();
  const [range, setRange] = useState<[number, number]>([filters.min, filters.max]);
  const fmt = (usd: number) => formatMoney(convert(usd * 100, currency), currency);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <div className="grid gap-8 text-[0.92rem]">
      <nav aria-label="Categories">
        <h2 className="mb-3 text-[0.8rem] font-medium text-ink-2">Category</h2>
        <ul className="grid gap-1">
          <li>
            <Link href="/shop/" aria-current={!category ? "page" : undefined} className={cn("block rounded-md px-2 py-1.5 -mx-2 hover:bg-well", !category && "font-medium")}>
              Everything
            </Link>
          </li>
          {CATEGORIES.filter((c) => c.id !== "gift-cards").map((c) => (
            <li key={c.id}>
              <Link href={`/shop/${c.id}/`} aria-current={category === c.id ? "page" : undefined} className={cn("block rounded-md px-2 py-1.5 -mx-2 hover:bg-well", category === c.id && "font-medium")}>
                {c.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/gift-cards/" className="-mx-2 block rounded-md px-2 py-1.5 hover:bg-well">
              Gift cards
            </Link>
          </li>
        </ul>
      </nav>

      {colours.length > 1 && (
        <fieldset>
          <legend className="mb-3 text-[0.8rem] font-medium text-ink-2">Colour</legend>
          <div className="grid gap-2">
            {colours.map((c) => (
              <label key={c} className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" className="peer sr-only" checked={filters.colours.includes(c)} onChange={() => update({ colours: toggle(filters.colours, c) })} />
                <span
                  className="size-5 rounded-full border border-black/10 outline-offset-2 peer-checked:outline-[1.5px] peer-checked:outline-ink peer-focus-visible:outline-2 peer-focus-visible:outline-trace"
                  style={{ background: COLOURWAYS[c].hex }}
                  aria-hidden="true"
                />
                {COLOURWAYS[c].name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {features.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-[0.8rem] font-medium text-ink-2">Features</legend>
          <div className="grid gap-2">
            {features.map((f) => (
              <label key={f} className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={filters.features.includes(f)} onChange={() => update({ features: toggle(filters.features, f) })} />
                {FEATURE_LABELS[f]}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-4 text-[0.8rem] font-medium text-ink-2">Price</legend>
        <Slider.Root
          className="relative flex h-5 touch-none select-none items-center"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={10}
          minStepsBetweenThumbs={5}
          value={range}
          onValueChange={(v) => setRange([v[0], v[1]])}
          onValueCommit={(v) => update({ min: v[0], max: v[1] })}
        >
          <Slider.Track className="relative h-[3px] grow rounded-full bg-line">
            <Slider.Range className="absolute h-full rounded-full bg-ink" />
          </Slider.Track>
          {["Minimum price", "Maximum price"].map((l) => (
            <Slider.Thumb key={l} aria-label={l} className="block size-5 rounded-full border-2 border-ink bg-surface shadow transition-[scale] hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trace" />
          ))}
        </Slider.Root>
        <p className="data mt-3 flex justify-between text-[0.78rem] text-ink-2">
          <span>{fmt(range[0])}</span>
          <span>{range[1] >= PRICE_MAX ? `${fmt(PRICE_MAX)}+` : fmt(range[1])}</span>
        </p>
      </fieldset>

      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span>In stock only</span>
        <input type="checkbox" role="switch" className="peer sr-only" checked={filters.inStock} onChange={(e) => update({ inStock: e.target.checked })} />
        <span className="relative h-6 w-10 rounded-full bg-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-surface after:shadow after:transition-[translate] peer-checked:bg-ink peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-trace" aria-hidden="true" />
      </label>
    </div>
  );
}
