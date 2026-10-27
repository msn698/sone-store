"use client";

import { useSearchParams } from "next/navigation";
import { IconCopy } from "@/components/icons";
import { ProductCard } from "@/components/product/product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { useAddToBag } from "@/lib/bag-actions";
import { productBySlug } from "@/lib/catalog/products";
import type { Product } from "@/lib/catalog/types";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { toast } from "@/lib/toast";

export function WishlistView() {
  const hydrated = useHydrated();
  const sp = useSearchParams();
  const wishlist = useStore((s) => s.wishlist);
  const toggle = useStore((s) => s.toggleWishlist);
  const add = useAddToBag();
  const shared = sp.get("items")?.split(",").filter(Boolean);
  const slugs = shared ?? wishlist;
  const items = slugs.map(productBySlug).filter(Boolean) as Product[];

  if (!hydrated) return <div className="skeleton h-64" aria-hidden="true" />;

  if (!items.length)
    return (
      <div className="rounded-[var(--radius-tile)] border border-dashed border-line-strong px-6 py-16 text-center">
        <p className="display-s">Nothing saved yet</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-2">Tap the heart on anything you like. Your list stays on this device, and you can share it with a link.</p>
        <ButtonLink href="/shop/" className="mt-6">
          Browse products
        </ButtonLink>
      </div>
    );

  const share = () => {
    const url = `${location.origin}/wishlist/?items=${wishlist.join(",")}`;
    void navigator.clipboard?.writeText(url);
    toast({ title: "Link copied", body: "Anyone with the link sees this list." });
  };
  const saveShared = () => {
    shared?.forEach((s) => !wishlist.includes(s) && toggle(s));
    toast({ title: "Saved to your wishlist", body: `${shared?.length} items` });
  };
  const addAll = () => {
    items.forEach((p) => {
      const cw = p.colourways.find((c) => c.stock > 0)?.id;
      if (cw && p.category !== "gift-cards") add({ slug: p.slug, colourway: cw, variantId: p.variants?.options[0].id }, null, { openBag: false });
    });
  };

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-2">{shared ? "Someone shared this list with you." : `${items.length} saved`}</p>
        <div className="flex flex-wrap gap-2">
          {shared ? (
            <Button variant="secondary" onClick={saveShared}>
              Save to my wishlist
            </Button>
          ) : (
            <Button variant="secondary" icon={<IconCopy size={16} />} onClick={share}>
              Copy share link
            </Button>
          )}
          <Button onClick={addAll}>Add all to bag</Button>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-12 min-[460px]:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
