import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/orders/track-view";

export const metadata: Metadata = { title: "Track an order" };

export default function Track() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3">Track an order</h1>
      <p className="mb-10 max-w-xl text-ink-2">No account needed. Use the order number and email from your confirmation.</p>
      <Suspense fallback={<div className="skeleton h-80" aria-hidden="true" />}>
        <TrackView />
      </Suspense>
    </div>
  );
}
