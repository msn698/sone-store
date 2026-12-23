import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListeningBench } from "@/components/home/listening-bench";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetail } from "@/components/product/product-detail";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { Reviews } from "@/components/product/reviews";
import { Photo } from "@/components/ui/photo";
import { PRODUCT_PHOTOS } from "@/components/product/gallery";
import { PRODUCTS, productBySlug } from "@/lib/catalog/products";
import { questionsFor, ratingSummary, reviewsFor } from "@/lib/catalog/reviews";
import { formatLongDate } from "@/lib/format";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.filter((p) => p.category !== "gift-cards").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.tagline,
    openGraph: { images: [`/products/${p.slug}/${p.colourways[0].id}-a.webp`] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product || product.category === "gift-cards") notFound();
  const reviews = reviewsFor(slug);
  const summary = ratingSummary(reviews);
  const questions = questionsFor(slug);
  const related = product.related.map(productBySlug).filter((p) => p && p.category !== "gift-cards");
  const photo = PRODUCT_PHOTOS[slug]?.[PRODUCT_PHOTOS[slug].length - 1];

  // Structured data for search engines.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    brand: { "@type": "Brand", name: "Sone" },
    image: `/products/${slug}/${product.colourways[0].id}-a.webp`,
    offers: { "@type": "Offer", priceCurrency: "USD", price: (product.price / 100).toFixed(2), availability: "https://schema.org/InStock" },
    ...(summary.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: summary.average, reviewCount: summary.count } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="shell pt-6 sm:pt-10">
        <ProductDetail product={product} rating={{ average: summary.average, count: summary.count }} />
      </div>

      <section className="shell mt-24 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" aria-labelledby="about-title">
        <div>
          <h2 id="about-title" className="display-m">
            About {product.model}
          </h2>
          <div className="mt-5 grid gap-4 text-[1.05rem] leading-relaxed text-ink-2">
            {product.description.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>
        </div>
        {product.highlights.length > 0 && (
          <ul className="grid gap-px overflow-hidden rounded-[var(--radius-tile)] border border-line bg-line sm:grid-cols-2">
            {product.highlights.map((h) => (
              <li key={h.title} className="reveal bg-bg p-6">
                {h.figure && <p className="data text-2xl text-trace">{h.figure}</p>}
                <h3 className="mt-3 font-medium">{h.title}</h3>
                <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-2">{h.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {photo && (
        <figure className="shell mt-24">
          <div className="aspect-[16/9] overflow-hidden rounded-[var(--radius-tile)]">
            <Photo name={photo.name} alt={photo.alt} sizes="(min-width: 1440px) 1360px, 100vw" />
          </div>
        </figure>
      )}

      {product.tuning.length > 0 && (
        <section className="on-chamber mt-24 bg-chamber py-20 text-chamber-ink" aria-labelledby="sound-title">
          <div className="shell">
            <div className="mb-10 max-w-2xl">
              <h2 id="sound-title" className="display-m">
                How {product.model} is tuned
              </h2>
              <p className="mt-4 text-chamber-ink-2">{product.tuningNote}</p>
            </div>
            <ListeningBench initialA={product.slug} initialB="flat" />
          </div>
        </section>
      )}

      <section className="shell mt-24 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" aria-labelledby="specs-title">
        <div>
          <h2 id="specs-title" className="display-m">
            Specifications
          </h2>
          <h3 className="mt-8 text-sm font-medium text-ink-2">In the box</h3>
          <ul className="mt-3 grid gap-2">
            {product.inTheBox.map((i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-2.5 h-px w-3 bg-ink-3" aria-hidden="true" />
                {i}
              </li>
            ))}
          </ul>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {product.specs.map((s) => (
            <div key={s.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3.5">
              <dt className="text-ink-2">{s.label}</dt>
              <dd className="data text-[0.88rem]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="shell mt-24">
        <Reviews product={product} seed={reviews} />
      </div>

      {questions.length > 0 && (
        <section className="shell mt-24 max-w-4xl" aria-labelledby="qa-title">
          <h2 id="qa-title" className="display-m mb-6">
            Questions
          </h2>
          <div className="divide-y divide-line border-y border-line">
            {questions.map((q) => (
              <details key={q.q} name="product-qa" className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q.q}
                  <span className="text-xl text-ink-3 transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-ink-2">
                  {q.a}
                  <span className="mt-2 block text-[0.8rem] text-ink-3">
                    Asked by {q.askedBy} · answered by the Sone lab · {formatLongDate(q.date)}
                  </span>
                </p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-2">
            Can&rsquo;t find it?{" "}
            <a href={`/contact/?topic=product&product=${product.slug}`} className="text-trace underline underline-offset-4">
              Ask the lab
            </a>
            . A person replies within a day.
          </p>
        </section>
      )}

      {related.length > 0 && (
        <section className="shell mt-24" aria-labelledby="related-title">
          <h2 id="related-title" className="display-m mb-8">
            Goes well with
          </h2>
          <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {related.map((p) => (
              <li key={p!.slug}>
                <ProductCard product={p!} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <RecentlyViewed exclude={product.slug} />
    </>
  );
}
