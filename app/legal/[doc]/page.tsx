import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL, legalBySlug } from "@/lib/catalog/legal";
import { formatLongDate } from "@/lib/format";

export const dynamicParams = false;
export const generateStaticParams = () => LEGAL.map((d) => ({ doc: d.slug }));

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = legalBySlug((await params).doc);
  return d ? { title: d.title } : {};
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const doc = legalBySlug((await params).doc);
  if (!doc) notFound();
  return (
    <div className="shell grid gap-12 pb-8 pt-10 sm:pt-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="Policies" className="lg:sticky lg:top-24 lg:self-start">
        <ul className="flex flex-wrap gap-2 lg:grid lg:gap-1">
          {LEGAL.map((d) => (
            <li key={d.slug}>
              <Link
                href={`/legal/${d.slug}/`}
                aria-current={d.slug === doc.slug ? "page" : undefined}
                className="block rounded-md px-3 py-1.5 text-sm hover:bg-well aria-[current=page]:bg-act aria-[current=page]:text-act-ink"
              >
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="max-w-[680px]">
        <h1 className="display-l">{doc.title}</h1>
        <p className="mt-3 text-sm text-ink-3">Last updated {formatLongDate(doc.updated)}</p>
        <p className="mt-6 rounded-[10px] border border-dashed border-line-strong p-4 text-sm text-ink-2">Template text. Replace it with your own policy, reviewed by a lawyer, before you take real orders.</p>
        <p className="mt-8 text-[1.1rem] leading-relaxed">{doc.intro}</p>
        {doc.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="display-s">{s.heading}</h2>
            {s.body.map((b) => (
              <p key={b} className="mt-3 leading-relaxed text-ink-2">
                {b}
              </p>
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
