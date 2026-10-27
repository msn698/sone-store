import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/checkout/confirmation";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function ConfirmationPage() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <Suspense fallback={<div className="skeleton h-96" aria-hidden="true" />}>
        <Confirmation />
      </Suspense>
    </div>
  );
}
