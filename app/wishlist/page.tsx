import type { Metadata } from "next";
import { Suspense } from "react";
import { WishlistView } from "@/components/lists/wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function Wishlist() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-8">Wishlist</h1>
      <Suspense fallback={<div className="skeleton h-64" aria-hidden="true" />}>
        <WishlistView />
      </Suspense>
    </div>
  );
}
