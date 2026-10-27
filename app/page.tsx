import Link from "next/link";
import { ChamberHero } from "@/components/home/chamber-hero";
import { ListeningBench } from "@/components/home/listening-bench";
import { ProductRail } from "@/components/home/product-rail";
import { IconArrowRight, IconBox, IconReturn, IconShield, IconTruck } from "@/components/icons";
import { Stars } from "@/components/ui/controls";
import { Photo } from "@/components/ui/photo";
import { SectionHead } from "@/components/ui/section-head";
import { POSTS } from "@/lib/catalog/journal";
import { REVIEWS } from "@/lib/catalog/reviews";
import { formatLongDate } from "@/lib/format";
import { productBySlug } from "@/lib/catalog/products";

const STORIES = [
  {
    photo: "commute",
    alt: "A person on a rainy morning tram wearing blue-black H/40 headphones, looking out of the window.",
    product: "h40",
    title: "Six microphones, one tram",
    body: "Cancelling that re-measures the seal 50 times a second, so the rumble under the floor goes and the announcements don't.",
  },
  {
    photo: "sea-ledge",
    alt: "A sage S/80 Field speaker standing on a wet limestone sea wall at dusk.",
    product: "s80-field",
    title: "It floats. It plays wet.",
    body: "IP67, 940 g, twenty hours. It survives the drop off the wall, and it floats driver-up if it goes further.",
  },
];

const PROMISES = [
  { Icon: IconTruck, title: "Free shipping over $150", body: "Standard is free above $150. Order by 14:00 and it leaves today." },
  { Icon: IconReturn, title: "30 days to listen", body: "Return anything within 30 days, opened or not. We send the label." },
  { Icon: IconShield, title: "Two-year warranty", body: "Parts and labour. Register it and we add a third year." },
  { Icon: IconBox, title: "Parts for seven years", body: "Pads, cables, batteries and drivers, sold separately." },
];

export default function Home() {
  const quotes = ["r-h40-3", "r-s120-1", "r-open-1"].map((id) => REVIEWS.find((r) => r.id === id)!);
  return (
    <>
      <ChamberHero />

      <section className="shell py-24 sm:py-32" aria-labelledby="lineup-title">
        <SectionHead id="lineup-title" title="The line-up" link={{ href: "/shop/", label: "Shop everything" }}>
          Six products, one reference curve. The small line under each one is its tuning.
        </SectionHead>
        <ProductRail label="Sone products" slugs={["h40", "h40-open", "h28", "e12", "s80-field", "s120-monitor"]} />
      </section>

      <section id="bench" className="on-chamber bg-chamber py-24 text-chamber-ink sm:py-32" aria-labelledby="bench-title">
        <div className="shell">
          <SectionHead id="bench-title" title="Hear the difference before you buy">
            Pick two tunings and switch between them while they play. Small changes, under 3 dB each, and you&rsquo;ll still hear every one.
          </SectionHead>
          <ListeningBench />
        </div>
      </section>

      <section className="py-24 sm:py-32" aria-labelledby="rooms-title">
        <div className="shell">
          <SectionHead id="rooms-title" title="Built for the third hour" />
        </div>
        <figure className="shell">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-tile)] sm:aspect-[21/10]">
            <Photo name="listening-room" alt="A quiet listening corner: an oak armchair with a wool throw, sage H/40 headphones resting on its arm, a turntable and records on a walnut sideboard." sizes="(min-width: 1440px) 1360px, 100vw" />
          </div>
          <figcaption className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.4fr] sm:gap-10">
            <p className="display-s">312 g, balanced over your head.</p>
            <p className="max-w-xl text-ink-2">
              The battery sits in the headband, not the cups, so the weight is centred instead of pulling forward. The clamp is set at 4.2 N: firm enough to seal, light enough to forget after the first side of a record.{" "}
              <Link href="/product/h40/" className="text-trace underline underline-offset-4">
                H/40 details
              </Link>
            </p>
          </figcaption>
        </figure>

        <div className="shell mt-20 grid gap-12 md:grid-cols-2 md:gap-8">
          {STORIES.map((s, i) => {
            const p = productBySlug(s.product)!;
            return (
              <article key={s.photo} className={i === 1 ? "md:mt-24" : undefined}>
                <Link href={`/product/${p.slug}/`} className="group block">
                  <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-tile)]">
                    <Photo name={s.photo} alt={s.alt} sizes="(min-width: 768px) 50vw, 100vw" className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-6">
                    <div>
                      <h3 className="display-s">{s.title}</h3>
                      <p className="mt-2 max-w-md text-ink-2">{s.body}</p>
                    </div>
                    <span className="data mt-1 shrink-0 text-sm text-ink-3">{p.model}</span>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        <figure className="shell mt-24">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[var(--radius-tile)]">
            <Photo name="studio-desk" alt="A pair of clay S/120 Monitor speakers on a pale oak desk, either side of a laptop and a small keyboard." sizes="(min-width: 1440px) 1360px, 100vw" />
          </div>
          <figcaption className="mt-5 grid gap-4 sm:grid-cols-[1fr_1.4fr] sm:gap-10">
            <p className="display-s">What you mix is what you get.</p>
            <p className="max-w-xl text-ink-2">
              S/120 stays within ±1 dB from 60 Hz to 18 kHz, and a phone-mic sweep removes the worst bass peak your room adds.{" "}
              <Link href="/product/s120-monitor/" className="text-trace underline underline-offset-4">
                S/120 details
              </Link>
            </p>
          </figcaption>
        </figure>
      </section>

      <section className="border-y border-line bg-surface py-24" aria-labelledby="reviews-title">
        <div className="shell">
          <SectionHead id="reviews-title" title="From people who kept them" />
          <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
            {quotes.map((r) => {
              const p = productBySlug(r.product)!;
              return (
                <li key={r.id} className="flex flex-col">
                  <Stars value={r.rating} />
                  <blockquote className="mt-4 flex-1 text-[1.05rem] leading-relaxed">&ldquo;{r.body.split(". ").slice(0, 2).join(". ").replace(/\.?$/, ".")}&rdquo;</blockquote>
                  <p className="mt-5 text-sm text-ink-2">
                    {r.author}, {r.location} · <Link href={`/product/${p.slug}/#reviews`} className="underline underline-offset-4">{p.model}</Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="shell py-24 sm:py-32" aria-labelledby="journal-title">
        <SectionHead id="journal-title" title="From the lab" link={{ href: "/journal/", label: "All articles" }} />
        <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
          {POSTS.map((post) => (
            <li key={post.slug}>
              <Link href={`/journal/${post.slug}/`} className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-tile)] bg-well">
                  <Photo name={post.cover} alt={post.coverAlt} sizes="(min-width: 768px) 33vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-4 text-[0.8rem] text-ink-3">
                  {post.tag} · {formatLongDate(post.date)} · {post.minutes} min
                </p>
                <h3 className="display-s mt-1.5 group-hover:text-trace">{post.title}</h3>
                <p className="mt-2 text-ink-2">{post.dek}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell pb-8" aria-label="Our promises">
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-tile)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ Icon, title, body }) => (
            <li key={title} className="bg-bg p-6">
              <Icon className="text-trace" />
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-1.5 text-sm text-ink-2">{body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-ink-2">
          Questions first?{" "}
          <Link href="/contact/" className="inline-flex items-center gap-1 font-medium text-ink underline underline-offset-4">
            Talk to someone who works in the lab <IconArrowRight size={14} />
          </Link>
        </p>
      </section>
    </>
  );
}
