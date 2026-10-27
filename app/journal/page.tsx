import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { POSTS } from "@/lib/catalog/journal";
import { formatLongDate } from "@/lib/format";

export const metadata: Metadata = { title: "Journal", description: "Notes from the Sone lab on tuning, materials and choosing what to listen with." };

export default function Journal() {
  const [lead, ...rest] = POSTS;
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3">Journal</h1>
      <p className="mb-12 max-w-xl text-ink-2">Notes from the lab: how we measure, what we build with, and how to choose.</p>
      <Link href={`/journal/${lead.slug}/`} className="group grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
        <div className="aspect-[16/10] overflow-hidden rounded-[var(--radius-tile)]">
          <Photo name={lead.cover} alt={lead.coverAlt} priority sizes="(min-width: 1024px) 60vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.02]" />
        </div>
        <div>
          <p className="text-sm text-ink-3">
            {lead.tag} · {formatLongDate(lead.date)} · {lead.minutes} min read
          </p>
          <h2 className="display-m mt-2 group-hover:text-trace">{lead.title}</h2>
          <p className="mt-3 text-[1.05rem] text-ink-2">{lead.dek}</p>
          <p className="mt-4 text-sm">
            {lead.author} · <span className="text-ink-2">{lead.role}</span>
          </p>
        </div>
      </Link>
      <ul className="mt-20 grid gap-12 md:grid-cols-2">
        {rest.map((p) => (
          <li key={p.slug}>
            <Link href={`/journal/${p.slug}/`} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-tile)]">
                <Photo name={p.cover} alt={p.coverAlt} sizes="(min-width: 768px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.02]" />
              </div>
              <p className="mt-4 text-sm text-ink-3">
                {p.tag} · {formatLongDate(p.date)} · {p.minutes} min read
              </p>
              <h2 className="display-s mt-1.5 group-hover:text-trace">{p.title}</h2>
              <p className="mt-2 text-ink-2">{p.dek}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
