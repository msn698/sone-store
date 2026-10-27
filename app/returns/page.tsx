import type { Metadata } from "next";
import { Suspense } from "react";
import { ReturnsView } from "@/components/orders/returns-view";

export const metadata: Metadata = { title: "Start a return" };

export default function Returns() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3 no-print">Start a return</h1>
      <p className="no-print mb-10 max-w-xl text-ink-2">30 days, opened or not. Return shipping is on us.</p>
      <Suspense fallback={<div className="skeleton h-80" aria-hidden="true" />}>
        <ReturnsView />
      </Suspense>
    </div>
  );
}
