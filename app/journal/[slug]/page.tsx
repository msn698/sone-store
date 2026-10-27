import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/content/article-body";
import { Photo } from "@/components/ui/photo";
import { POSTS, postBySlug } from "@/lib/catalog/journal";
import { formatLongDate } from "@/lib/format";

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  return p ? { title: p.title, description: p.dek, openGraph: { type: "article", images: [`${p.cover}.webp`] } } : {};
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const next = POSTS.filter((p) => p.slug !== post.slug);
  return (
    <article>
      {/* Reading progress, drawn as a trace along the top of the viewport */}
      <div className="reading-progress fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-trace" aria-hidden="true" />
      <header className="shell max-w-4xl pb-10 pt-10 sm:pt-16">
        <p className="text-sm text-ink-3">
          <Link href="/journal/" className="hover:text-ink">
            Journal
          </Link>{" "}
          · {post.tag} · {post.minutes} min read
        </p>
        <h1 className="display-l mt-3">{post.title}</h1>
        <p className="mt-5 text-xl leading-relaxed text-ink-2">{post.dek}</p>
        <p className="mt-6 text-sm">
          {post.author}, {post.role} · <time dateTime={post.date}>{formatLongDate(post.date)}</time>
        </p>
      </header>
      <div className="shell">
        <div className="aspect-[21/10] overflow-hidden rounded-[var(--radius-tile)]">
          <Photo name={post.cover} alt={post.coverAlt} priority sizes="(min-width: 1440px) 1360px, 100vw" />
        </div>
      </div>
      <div className="shell mt-14 max-w-[720px]">
        <ArticleBody blocks={post.body} />
      </div>
      <aside className="shell mt-24 border-t border-line pt-10" aria-labelledby="more-title">
        <h2 id="more-title" className="display-s mb-6">
          Keep reading
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {next.map((p) => (
            <li key={p.slug}>
              <Link href={`/journal/${p.slug}/`} className="group flex gap-5">
                <div className="aspect-square w-28 shrink-0 overflow-hidden rounded-xl">
                  <Photo name={p.cover} alt="" sizes="112px" />
                </div>
                <div>
                  <p className="text-sm text-ink-3">{p.tag}</p>
                  <p className="font-medium group-hover:text-trace">{p.title}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  );
}
