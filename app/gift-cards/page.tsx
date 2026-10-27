import type { Metadata } from "next";
import { GiftCardBuilder } from "@/components/lists/gift-card-builder";

export const metadata: Metadata = { title: "Gift cards", description: "Sone gift cards from $50, delivered by email on the day you choose." };

export default function GiftCards() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3">Gift cards</h1>
      <p className="mb-10 max-w-xl text-ink-2">For someone who knows exactly what they want to hear, or doesn&rsquo;t yet.</p>
      <GiftCardBuilder />
    </div>
  );
}
