import { Suspense } from "react";
import type { Category } from "@/lib/catalog/types";
import { ShopView } from "./shop-view";

export function ShopPage({ title, blurb, category }: { title: string; blurb: string; category?: Category }) {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <header className="mb-10 max-w-2xl">
        <h1 className="display-l">{title}</h1>
        <p className="mt-4 text-[1.05rem] text-ink-2">{blurb}</p>
      </header>
      <Suspense fallback={<ShopSkeleton />}>
        <ShopView category={category} />
      </Suspense>
    </div>
  );
}

function ShopSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14" aria-hidden="true">
      <div className="hidden gap-3 lg:grid">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-5" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton aspect-[4/5] rounded-[var(--radius-tile)]" />
        ))}
      </div>
    </div>
  );
}
