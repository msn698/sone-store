import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter";
import { PRODUCTS } from "@/lib/catalog/products";
import { responseCurve, logX } from "@/lib/audio/response";
import { CurrencySelect, ThemeSwitch } from "./preferences";
import { Wordmark } from "./header";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/shop/", label: "Everything" },
      { href: "/shop/headphones/", label: "Headphones" },
      { href: "/shop/earbuds/", label: "Earbuds" },
      { href: "/shop/speakers/", label: "Speakers" },
      { href: "/shop/accessories/", label: "Accessories" },
      { href: "/gift-cards/", label: "Gift cards" },
      { href: "/compare/", label: "Compare" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/support/", label: "Help centre" },
      { href: "/track/", label: "Track an order" },
      { href: "/returns/", label: "Start a return" },
      { href: "/support/#warranty", label: "Register a warranty" },
      { href: "/contact/", label: "Contact us" },
    ],
  },
  {
    title: "Sone",
    links: [
      { href: "/about/", label: "About the lab" },
      { href: "/journal/", label: "Journal" },
      { href: "/account/", label: "Your account" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms/", label: "Terms of sale" },
      { href: "/legal/privacy/", label: "Privacy" },
      { href: "/legal/shipping/", label: "Shipping" },
      { href: "/legal/returns/", label: "Returns" },
      { href: "/legal/warranty/", label: "Warranty" },
      { href: "/legal/cookies/", label: "Cookies" },
    ],
  },
];

/** The H/40 response curve, drawn as the footer's top rule. */
function TraceRule() {
  const filters = PRODUCTS[0].tuning;
  const pts = responseCurve(filters, 120);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${(logX(p.hz) * 1000).toFixed(1)},${(20 - p.db * 3).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="h-10 w-full" aria-hidden="true">
      <path d={d} fill="none" stroke="var(--trace)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="no-print mt-24 border-t border-line bg-surface">
      <TraceRule />
      <div className="shell grid gap-12 pb-10 pt-10 lg:grid-cols-[1.1fr_2fr]">
        <div className="grid max-w-sm content-start gap-6">
          <Link href="/" aria-label="Sone home" className="w-fit">
            <Wordmark className="text-[2.2rem]" />
          </Link>
          <NewsletterForm />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2 className="mb-3 text-[0.8rem] font-medium text-ink-2">{c.title}</h2>
              <ul className="grid gap-2 text-[0.92rem]">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-trace">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="shell flex flex-col gap-6 border-t border-line py-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-end gap-6">
          <CurrencySelect className="w-56" id="footer-currency" />
          <ThemeSwitch />
        </div>
        <div className="text-[0.78rem] leading-relaxed text-ink-3 sm:text-right">
          <p>Sone Audio B.V. · Van Nelleweg 1, 3044 BC Rotterdam · a fictional company</p>
          <p>© 2026 Sone. Template demo: no orders are fulfilled and no payments are taken.</p>
        </div>
      </div>
    </footer>
  );
}
