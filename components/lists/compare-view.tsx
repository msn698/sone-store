"use client";

import Link from "next/link";
import { FrChart } from "@/components/charts/fr-chart";
import { IconClose } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/ui/controls";
import { Price } from "@/components/ui/price";
import { AUDITION_PRODUCTS, FEATURE_LABELS, imageFor, productBySlug } from "@/lib/catalog/products";
import { ratingSummary, reviewsFor } from "@/lib/catalog/reviews";
import type { Product } from "@/lib/catalog/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";

const ROWS = ["Driver", "Drivers", "Woofer", "Frequency response", "Battery", "Bluetooth", "Weight", "Water resistance", "Sealing", "Impedance"];

export function CompareView() {
  const hydrated = useHydrated();
  const slugs = useStore((s) => s.compare);
  const toggle = useStore((s) => s.toggleCompare);
  const clear = useStore((s) => s.clearCompare);
  const items = slugs.map(productBySlug).filter(Boolean) as Product[];
  const candidates = AUDITION_PRODUCTS.filter((p) => !slugs.includes(p.slug));

  if (!hydrated) return <div className="skeleton h-80" aria-hidden="true" />;

  const addSelect = items.length < 3 && (
    <label className="grid gap-1.5 text-sm">
      <span className="text-ink-2">Add a product</span>
      <select
        className="ctl"
        value=""
        onChange={(e) => {
          if (!e.target.value) return;
          toggle(e.target.value);
          toast({ title: `Added ${productBySlug(e.target.value)?.model} to compare` });
        }}
      >
        <option value="">Choose…</option>
        {candidates.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );

  if (items.length < 2)
    return (
      <div className="grid gap-8">
        <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="display-s">{items.length ? `Add one more to compare with ${items[0].model}` : "Pick two or three to compare"}</p>
          <p className="mx-auto mt-2 max-w-md text-ink-2">Specs side by side, and the frequency responses on one chart.</p>
          <div className="mx-auto mt-6 grid max-w-xs">{addSelect}</div>
          {!items.length && (
            <Button
              variant="quiet"
              className="mt-4"
              onClick={() => {
                toggle("h40");
                toggle("h40-open");
              }}
            >
              Or start with H/40 versus H/40 Open
            </Button>
          )}
        </div>
      </div>
    );

  const specs = (p: Product, label: string) => p.specs.find((s) => s.label === label)?.value ?? "—";
  const rows = ROWS.filter((r) => items.some((p) => p.specs.some((s) => s.label === r)));

  return (
    <div className="grid gap-12">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-sm">
          <caption className="sr-only">Comparison of {items.map((p) => p.model).join(", ")}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-44 align-bottom">
                <div className="grid gap-3 pb-4">
                  {addSelect}
                  <button type="button" onClick={clear} className="w-fit text-ink-2 underline underline-offset-4">
                    Clear all
                  </button>
                </div>
              </th>
              {items.map((p, i) => (
                <th key={p.slug} scope="col" className="px-3 pb-4 align-bottom font-normal">
                  <div className="relative">
                    <button type="button" onClick={() => toggle(p.slug)} aria-label={`Remove ${p.model} from compare`} className="absolute right-0 top-0 rounded-full p-1.5 hover:bg-well">
                      <IconClose size={16} />
                    </button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageFor(p, p.colourways[0].id).replace(".webp", "-sm.webp")} alt="" className="mx-auto aspect-[4/5] w-full max-w-[180px] rounded-xl bg-surface object-contain" />
                    <p className="mt-3 flex items-center gap-2">
                      <span className="inline-block h-[2px] w-4 rounded-full" style={{ background: `var(--series-${i + 1})` }} aria-hidden="true" />
                      <Link href={`/product/${p.slug}/`} className="display-s hover:underline">
                        {p.model}
                      </Link>
                    </p>
                    <p className="text-ink-2">{p.name.replace(p.model, "").trim()}</p>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row label="Price">{items.map((p) => <Price key={p.slug} usd={p.variants ? p.variants.options[0].price : p.price} />)}</Row>
            <Row label="Rating">
              {items.map((p) => {
                const r = ratingSummary(reviewsFor(p.slug));
                return (
                  <span key={p.slug} className="inline-flex items-center gap-2">
                    <Stars value={r.average} size={13} /> <span className="data text-ink-2">{r.average.toFixed(1)}</span>
                  </span>
                );
              })}
            </Row>
            <Row label="Features">{items.map((p) => <span key={p.slug}>{p.features.map((f) => FEATURE_LABELS[f]).join(", ")}</span>)}</Row>
            {rows.map((r) => (
              <Row key={r} label={r}>
                {items.map((p) => (
                  <span key={p.slug} className="data text-[0.82rem]">
                    {specs(p, r)}
                  </span>
                ))}
              </Row>
            ))}
            <Row label="Tuning">{items.map((p) => <span key={p.slug} className="text-ink-2">{p.tuningNote}</span>)}</Row>
          </tbody>
        </table>
      </div>
      <section className="rounded-[var(--radius-tile)] bg-surface p-5 sm:p-6" aria-labelledby="compare-fr">
        <h2 id="compare-fr" className="display-s mb-4">
          Frequency response
        </h2>
        <FrChart title={`Frequency response of ${items.map((p) => p.model).join(", ")}`} series={items.map((p, i) => ({ id: p.slug, label: p.model, filters: p.tuning, slot: (i + 1) as 1 | 2 | 3 }))} />
      </section>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode[] }) {
  return (
    <tr>
      <th scope="row" className="border-t border-line py-3 pr-4 align-top font-normal text-ink-2">
        {label}
      </th>
      {children.map((c, i) => (
        <td key={i} className="border-t border-line px-3 py-3 align-top">
          {c}
        </td>
      ))}
    </tr>
  );
}
