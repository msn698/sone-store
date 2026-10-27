"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconArrowRight, IconSearch } from "@/components/icons";
import { Kbd } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { FAQS } from "@/lib/catalog/faq";
import { POSTS } from "@/lib/catalog/journal";
import { imageFor, PRODUCTS } from "@/lib/catalog/products";
import { useMoney } from "@/lib/money";
import { useUi } from "@/lib/ui";

const PAGES = [
  { href: "/track/", label: "Track an order", keywords: "where delivery status parcel" },
  { href: "/returns/", label: "Start a return", keywords: "refund send back exchange" },
  { href: "/contact/", label: "Contact the lab", keywords: "email phone help support" },
  { href: "/support/", label: "Help centre", keywords: "faq questions" },
  { href: "/gift-cards/", label: "Gift cards", keywords: "present voucher" },
  { href: "/compare/", label: "Compare products", keywords: "versus difference" },
  { href: "/account/", label: "Your account", keywords: "sign in login orders addresses" },
  { href: "/wishlist/", label: "Wishlist", keywords: "saved favourites" },
];

/** ⌘K: products, pages, help answers and articles in one keyboard-first list. */
export function SearchPalette() {
  const open = useUi((s) => s.panel === "search");
  const close = useUi((s) => s.close);
  const router = useRouter();
  const money = useMoney();
  const [q, setQ] = useState("");

  const go = (href: string) => {
    close();
    setQ("");
    router.push(href);
  };

  return (
    <Dialog open={open} onClose={() => { close(); setQ(""); }} label="Search" className="!mt-[10vh] !mb-auto w-[min(640px,calc(100vw-2rem))]">
      {open && (
        <Command label="Search the store" loop className="flex max-h-[70vh] flex-col">
          <div className="flex items-center gap-3 border-b border-line px-4">
            <IconSearch className="shrink-0 text-ink-3" />
            <Command.Input value={q} onValueChange={setQ} autoFocus placeholder="Search products, help and pages…" className="h-14 w-full bg-transparent text-base outline-none placeholder:text-ink-3" />
            <Kbd>Esc</Kbd>
          </div>
          <Command.List className="overflow-y-auto p-2" data-lenis-prevent="">
            <Command.Empty className="px-3 py-8 text-center text-sm text-ink-2">
              Nothing matches &ldquo;{q}&rdquo;. Try a model number like H/40, or a word like &ldquo;battery&rdquo;.
            </Command.Empty>
            <Command.Group heading="Products" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[0.75rem] [&_[cmdk-group-heading]]:text-ink-3">
              {PRODUCTS.map((p) => (
                <Command.Item
                  key={p.slug}
                  value={`${p.model} ${p.name} ${p.tagline} ${p.category}`}
                  onSelect={() => go(p.category === "gift-cards" ? "/gift-cards/" : `/product/${p.slug}/`)}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 data-[selected=true]:bg-well"
                >
                  {p.category !== "gift-cards" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageFor(p, p.colourways[0].id).replace(".webp", "-sm.webp")} alt="" className="size-10 rounded-md bg-surface object-contain" />
                  ) : (
                    <span className="size-10 rounded-md bg-[linear-gradient(135deg,#3355ff,#1a2a8a)]" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="block truncate text-[0.78rem] text-ink-2">{p.cardNote}</span>
                  </span>
                  <span className="data text-[0.8rem] text-ink-2">{money(p.price)}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Pages" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[0.75rem] [&_[cmdk-group-heading]]:text-ink-3">
              {PAGES.map((p) => (
                <Command.Item key={p.href} value={`${p.label} ${p.keywords}`} onSelect={() => go(p.href)} className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-well">
                  {p.label}
                  <IconArrowRight size={14} className="text-ink-3" />
                </Command.Item>
              ))}
            </Command.Group>
            {q.length > 1 && (
              <Command.Group heading="Help" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[0.75rem] [&_[cmdk-group-heading]]:text-ink-3">
                {FAQS.map((f) => (
                  <Command.Item key={f.q} value={`${f.q} ${f.a}`} onSelect={() => go("/support/")} className="cursor-pointer rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-well">
                    {f.q}
                  </Command.Item>
                ))}
                {POSTS.map((p) => (
                  <Command.Item key={p.slug} value={`${p.title} ${p.dek}`} onSelect={() => go(`/journal/${p.slug}/`)} className="cursor-pointer rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-well">
                    Journal: {p.title}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
          {q.trim() && (
            <button type="button" onClick={() => go(`/shop/?q=${encodeURIComponent(q.trim())}`)} className="flex items-center justify-between border-t border-line px-5 py-3 text-left text-sm hover:bg-well">
              See all products matching &ldquo;{q.trim()}&rdquo;
              <IconArrowRight size={14} />
            </button>
          )}
        </Command>
      )}
    </Dialog>
  );
}
