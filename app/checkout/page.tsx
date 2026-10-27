import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { IconLock } from "@/components/icons";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function Checkout() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-l">Checkout</h1>
        <p className="flex items-center gap-2 text-sm text-ink-2">
          <IconLock size={16} /> Demo checkout. Use the test cards in the demo panel.
        </p>
      </div>
      <CheckoutFlow />
    </div>
  );
}
