import type { Block } from "@/lib/catalog/journal";
import { Photo } from "@/components/ui/photo";

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid gap-6 text-[1.1rem] leading-[1.75]">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i}>{b.text}</p>;
          case "h2":
            return (
              <h2 key={i} className="display-s mt-6">
                {b.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote key={i} className="my-4 border-l-2 border-trace pl-6">
                <p className="display-s leading-snug">&ldquo;{b.text}&rdquo;</p>
                <footer className="mt-3 text-sm text-ink-2">{b.by}</footer>
              </blockquote>
            );
          case "list":
            return (
              <ul key={i} className="grid gap-2 pl-5 [&>li]:list-disc [&>li]:marker:text-trace">
                {b.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            );
          case "figure":
            return (
              <figure key={i} className="my-4">
                <div className="aspect-[3/2] overflow-hidden rounded-[var(--radius-tile)]">
                  <Photo name={b.src} alt={b.alt} sizes="(min-width: 768px) 720px, 100vw" />
                </div>
                <figcaption className="mt-2 text-sm text-ink-2">{b.caption}</figcaption>
              </figure>
            );
        }
      })}
    </div>
  );
}
