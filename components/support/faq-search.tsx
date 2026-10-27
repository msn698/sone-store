"use client";

import { useMemo, useState } from "react";
import { IconSearch } from "@/components/icons";
import { FAQS, type Faq } from "@/lib/catalog/faq";
import { cn } from "@/lib/utils";

const TOPICS = ["All", ...new Set(FAQS.map((f) => f.topic))] as const;

function highlight(text: string, q: string) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-trace/15 px-0.5 text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function FaqSearch() {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("All");
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return FAQS.filter((f: Faq) => (topic === "All" || f.topic === topic) && words.every((w) => `${f.q} ${f.a}`.toLowerCase().includes(w)));
  }, [q, topic]);

  return (
    <div className="grid gap-6">
      <div className="relative">
        <IconSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
        <label htmlFor="faq-search" className="sr-only">
          Search help articles
        </label>
        <input
          id="faq-search"
          type="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search: returns, battery, cash on delivery…"
          className="ctl h-14 pl-12 text-base"
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
            className={cn("h-9 rounded-full border px-3.5 text-sm transition-colors", topic === t ? "border-ink bg-act text-act-ink" : "border-line-strong hover:border-ink")}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="text-sm text-ink-2" aria-live="polite">
        {results.length} {results.length === 1 ? "answer" : "answers"}
      </p>
      {results.length ? (
        <div className="divide-y divide-line border-y border-line">
          {results.map((f) => (
            <details key={f.q} name="faq" className="group">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="mb-1 block text-[0.75rem] font-normal text-ink-3">{f.topic}</span>
                  {highlight(f.q, q.trim())}
                </span>
                <span className="mt-4 text-xl text-ink-3 transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-ink-2">{highlight(f.a, q.trim())}</p>
            </details>
          ))}
        </div>
      ) : (
        <p className="rounded-[10px] border border-dashed border-line-strong p-6 text-ink-2">No answers match &ldquo;{q}&rdquo;. Try fewer words, or ask us directly: a person replies within a day.</p>
      )}
    </div>
  );
}
