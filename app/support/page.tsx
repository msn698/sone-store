import type { Metadata } from "next";
import Link from "next/link";
import { IconBox, IconChat, IconReturn, IconTruck } from "@/components/icons";
import { FaqSearch } from "@/components/support/faq-search";
import { OpenChatButton } from "@/components/support/open-chat";
import { WarrantyForm } from "@/components/support/warranty-form";

export const metadata: Metadata = { title: "Help centre", description: "Orders, shipping, returns, warranty and product questions, answered by the Sone lab." };

const SHORTCUTS = [
  { href: "/track/", title: "Track an order", body: "Order number and email, no account needed.", Icon: IconTruck },
  { href: "/returns/", title: "Start a return", body: "30 days, free label, refund in 3 days.", Icon: IconReturn },
  { href: "/account/", title: "Your orders", body: "Cancel, buy again, saved addresses.", Icon: IconBox },
];

export default function Support() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3">Help centre</h1>
      <p className="mb-10 max-w-xl text-ink-2">Most answers are a search away. If yours isn&rsquo;t, a person from the lab is a message away.</p>
      <ul className="mb-16 grid gap-4 sm:grid-cols-3">
        {SHORTCUTS.map(({ href, title, body, Icon }) => (
          <li key={href}>
            <Link href={href} className="flex h-full gap-4 rounded-[var(--radius-tile)] border border-line p-5 transition-colors hover:border-ink">
              <Icon className="shrink-0 text-trace" />
              <span>
                <span className="font-medium">{title}</span>
                <span className="mt-1 block text-sm text-ink-2">{body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
        <section aria-labelledby="faq-title">
          <h2 id="faq-title" className="display-m mb-6">
            Questions
          </h2>
          <FaqSearch />
        </section>
        <aside className="grid content-start gap-10">
          <section id="warranty" aria-labelledby="warranty-title" className="scroll-mt-24">
            <h2 id="warranty-title" className="display-s mb-2">
              Register a warranty
            </h2>
            <p className="mb-5 text-sm text-ink-2">Two years as standard. Register within 90 days and we add a third.</p>
            <WarrantyForm />
          </section>
          <section className="rounded-[var(--radius-tile)] bg-surface p-6" aria-labelledby="chat-title">
            <IconChat className="text-trace" />
            <h2 id="chat-title" className="mt-3 font-medium">
              Still stuck?
            </h2>
            <p className="mt-1 text-sm text-ink-2">Chat answers the common questions instantly and hands anything else to a person.</p>
            <OpenChatButton />
          </section>
        </aside>
      </div>
    </div>
  );
}
