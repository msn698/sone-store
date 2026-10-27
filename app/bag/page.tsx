import type { Metadata } from "next";
import { BagPage } from "@/components/bag/bag-page";

export const metadata: Metadata = { title: "Your bag" };

export default function Bag() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-10">Your bag</h1>
      <BagPage />
    </div>
  );
}
