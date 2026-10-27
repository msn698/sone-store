"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { IconCheck, IconStar, IconStarFilled } from "@/components/icons";
import { Badge, Stars } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { Counter, FieldError, TextAreaField, TextField } from "@/components/ui/field";
import { COLOURWAYS } from "@/lib/catalog/products";
import { ratingSummary } from "@/lib/catalog/reviews";
import type { Product, Review } from "@/lib/catalog/types";
import { formatLongDate } from "@/lib/format";
import { demoLatency } from "@/lib/services";
import { useSessionUser, useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";
import { cn, shortId, sleep } from "@/lib/utils";
import { reviewSchema, type ReviewInput } from "@/lib/validation/schemas";

type Sort = "helpful" | "newest" | "high" | "low";

export function Reviews({ product, seed }: { product: Product; seed: Review[] }) {
  const hydrated = useHydrated();
  const mine = useStore((s) => s.reviews);
  const helpful = useStore((s) => s.helpful);
  const vote = useStore((s) => s.voteHelpful);
  const [stars, setStars] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("helpful");
  const [writing, setWriting] = useState(false);
  const [shown, setShown] = useState(4);

  const all = useMemo(() => [...(hydrated ? mine.filter((r) => r.product === product.slug) : []), ...seed], [hydrated, mine, product.slug, seed]);
  const summary = ratingSummary(all);
  const list = useMemo(() => {
    const l = all.filter((r) => stars === null || r.rating === stars);
    const score = (r: Review) => r.helpful + (helpful[r.id] ? 1 : 0);
    l.sort((a, b) =>
      sort === "newest" ? b.date.localeCompare(a.date) : sort === "high" ? b.rating - a.rating : sort === "low" ? a.rating - b.rating : score(b) - score(a),
    );
    // Your own reviews stay on top so you can see what you posted.
    return [...l.filter((r) => r.id.startsWith("mine-")), ...l.filter((r) => !r.id.startsWith("mine-"))];
  }, [all, stars, sort, helpful]);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 id="reviews-title" className="display-m">
            Reviews
          </h2>
          <div className="mt-6 flex items-end gap-4">
            <span className="display-l leading-none">{summary.average.toFixed(1)}</span>
            <div className="pb-1">
              <Stars value={summary.average} size={16} />
              <p className="mt-1 text-sm text-ink-2">{summary.count} reviews</p>
            </div>
          </div>
          <ul className="mt-6 grid gap-1.5" aria-label="Filter by rating">
            {summary.histogram.map((h) => (
              <li key={h.stars}>
                <button
                  type="button"
                  onClick={() => setStars(stars === h.stars ? null : h.stars)}
                  aria-pressed={stars === h.stars}
                  disabled={!h.count}
                  className={cn("grid w-full grid-cols-[3.5rem_1fr_2rem] items-center gap-3 rounded-md px-2 py-1.5 text-sm -mx-2 disabled:opacity-40", stars === h.stars ? "bg-well" : "hover:bg-well")}
                >
                  <span className="flex items-center gap-1 text-left">
                    {h.stars} <IconStarFilled size={12} />
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${summary.count ? (h.count / summary.count) * 100 : 0}%` }} />
                  </span>
                  <span className="data text-right text-[0.78rem] text-ink-2">{h.count}</span>
                </button>
              </li>
            ))}
          </ul>
          <Button variant="secondary" className="mt-6 w-full" onClick={() => setWriting(true)}>
            Write a review
          </Button>
        </div>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-2" aria-live="polite">
              {stars ? `${list.length} ${stars}-star reviews` : `Showing ${Math.min(shown, list.length)} of ${list.length}`}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-ink-2">Sort</span>
              <select className="ctl min-h-9 w-auto py-1 text-sm" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="helpful">Most helpful</option>
                <option value="newest">Newest</option>
                <option value="high">Highest rating</option>
                <option value="low">Lowest rating</option>
              </select>
            </label>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {list.slice(0, stars ? undefined : shown).map((r) => (
              <li key={r.id} className="py-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} size={14} />
                  <h3 className="font-medium">{r.title}</h3>
                  {r.id.startsWith("mine-") && <Badge tone="trace">Your review</Badge>}
                </div>
                <p className="mt-2 leading-relaxed">{r.body}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.82rem] text-ink-2">
                  <span>
                    {r.author}
                    {r.location && `, ${r.location}`} · {formatLongDate(r.date)}
                  </span>
                  {r.verified && (
                    <span className="inline-flex items-center gap-1 text-ok">
                      <IconCheck size={14} /> Verified purchase
                    </span>
                  )}
                  {r.colourway && <span>Colour: {COLOURWAYS[r.colourway].name}</span>}
                  {!r.id.startsWith("mine-") && (
                    <button
                      type="button"
                      onClick={() => vote(r.id)}
                      aria-pressed={!!helpful[r.id]}
                      className={cn("rounded-full border px-2.5 py-1 transition-colors", helpful[r.id] ? "border-ink text-ink" : "border-line-strong hover:border-ink")}
                    >
                      Helpful · <span className="data">{r.helpful + (helpful[r.id] ? 1 : 0)}</span>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {!stars && list.length > shown && (
            <Button variant="secondary" className="mt-6" onClick={() => setShown((n) => n + 4)}>
              Show more reviews
            </Button>
          )}
        </div>
      </div>

      <Dialog open={writing} onClose={() => setWriting(false)} labelledBy="write-review-title" lightDismiss={false}>
        <DialogHeader id="write-review-title" title={`Review ${product.model}`} onClose={() => setWriting(false)} />
        {writing && <ReviewForm product={product} onDone={() => setWriting(false)} />}
      </Dialog>
    </section>
  );
}

function ReviewForm({ product, onDone }: { product: Product; onDone: () => void }) {
  const user = useSessionUser();
  const addReview = useStore((s) => s.addReview);
  const purchased = useStore((s) => s.orders.some((o) => o.email === user?.email && o.lines.some((l) => l.slug === product.slug)));
  const { register, handleSubmit, control, watch, formState } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    mode: "onTouched",
    defaultValues: { rating: 0, title: "", body: "", author: user?.name ?? "", location: "" },
  });
  const body = watch("body") ?? "";
  const e = formState.errors;

  const submit = handleSubmit(async (v) => {
    await sleep(Math.min(900, demoLatency()));
    addReview({
      id: `mine-${shortId(8)}`,
      product: product.slug,
      author: v.author,
      location: v.location ?? "",
      rating: v.rating as Review["rating"],
      title: v.title,
      body: v.body,
      date: new Date().toISOString().slice(0, 10),
      verified: purchased,
      helpful: 0,
    });
    toast({ title: "Review posted", body: "It's at the top of the list. In a live store it would be checked first." });
    onDone();
  });

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 p-5 sm:p-6">
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Your rating</legend>
            <div className="flex gap-1" role="radiogroup" aria-describedby={e.rating ? "rating-error" : undefined}>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer">
                  <input type="radio" name="rating" value={n} className="peer sr-only" checked={field.value === n} onChange={() => field.onChange(n)} onBlur={field.onBlur} aria-label={`${n} star${n > 1 ? "s" : ""}`} />
                  <span className="block rounded-md p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-trace">
                    {n <= field.value ? <IconStarFilled size={28} /> : <IconStar size={28} className="text-line-strong" />}
                  </span>
                </label>
              ))}
            </div>
            {e.rating && <FieldError id="rating-error">{e.rating.message}</FieldError>}
          </fieldset>
        )}
      />
      <TextField label="Title" placeholder="Sum it up in a few words" error={e.title?.message} {...register("title")} />
      <TextAreaField
        label="Review"
        hint="What did you use it for, and for how long? What would you tell a friend?"
        error={e.body?.message}
        aside={<Counter value={body.length} max={1200} />}
        {...register("body")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name shown" autoComplete="name" error={e.author?.message} {...register("author")} />
        <TextField label="Town or city" optional autoComplete="address-level2" error={e.location?.message} {...register("location")} />
      </div>
      <p className="text-[0.8rem] text-ink-2">{purchased ? "We'll mark this as a verified purchase." : "Reviews from orders placed in this browser get a verified badge."}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={formState.isSubmitting} loadingLabel="Posting">
          Post review
        </Button>
      </div>
    </form>
  );
}
