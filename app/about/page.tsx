import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = { title: "About the lab", description: "Sone is twenty-two people in Rotterdam who measure first and tune second." };

const PRINCIPLES = [
  { title: "Measure first", body: "Every decision starts in the anechoic chamber. If we can't measure it, we don't claim it." },
  { title: "Tune by less than 3 dB", body: "Our products sit close to a neutral reference. The changes we make are small, and we publish them as curves." },
  { title: "Make the parts replaceable", body: "Pads, cables, batteries and drivers are sold separately, for seven years after a product leaves the catalogue." },
  { title: "Answer the email ourselves", body: "Support is done by the people who build and repair the products, in the same building." },
];

export default function About() {
  return (
    <>
      <section className="shell pb-16 pt-10 sm:pt-16">
        <h1 className="display-l max-w-4xl">Twenty-two people in Rotterdam who measure first and tune second.</h1>
        <p className="mt-6 max-w-2xl text-[1.1rem] leading-relaxed text-ink-2">
          Sone started in 2019 in a basement under a bike repair shop, with one measurement microphone and a borrowed amplifier. The basement is now a 4 × 5 m anechoic chamber, and the shop upstairs is our showroom.
        </p>
      </section>
      <div className="shell">
        <div className="aspect-[16/8] overflow-hidden rounded-[var(--radius-tile)]">
          <Photo name="chamber" alt="The Sone anechoic chamber: foam wedges on every surface, a wire floor, and a measurement head wearing headphones." priority sizes="(min-width: 1440px) 1360px, 100vw" />
        </div>
      </div>
      <section className="shell grid gap-12 py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16" aria-labelledby="principles-title">
        <h2 id="principles-title" className="display-m">
          How we work
        </h2>
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-tile)] border border-line bg-line sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="reveal bg-bg p-6">
              <h3 className="font-medium">{p.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-2">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="shell grid gap-10 pb-16 md:grid-cols-2 md:items-center md:gap-16" aria-labelledby="hands-title">
        <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-tile)]">
          <Photo name="lab-hands" alt="Gloved hands seating a driver dome into an aluminium cup with fine tweezers." sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <div>
          <h2 id="hands-title" className="display-m">
            Assembled by hand, measured twice
          </h2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">
            Drivers are matched in pairs to within 0.5 dB before they go into a cup. Every finished unit is measured again at the end of the line, and anything more than 1 dB off the reference between 50 Hz and 10 kHz goes back to the bench.
          </p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-2">
            Read how we tune in{" "}
            <Link href="/journal/flat-first/" className="text-trace underline underline-offset-4">
              Flat first, then three small changes
            </Link>
            , or come and listen: the showroom has every product on a stand.
          </p>
          <Link href="/contact/" className="mt-8 inline-flex h-12 items-center rounded-[var(--radius-ctl)] bg-act px-5 font-medium text-act-ink hover:bg-act-hover">
            Visit or get in touch
          </Link>
        </div>
      </section>
    </>
  );
}
