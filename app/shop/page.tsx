import type { Metadata } from "next";
import { ShopPage } from "@/components/shop/shop-page";

export const metadata: Metadata = {
  title: "Shop",
  description: "Headphones, earbuds, speakers and accessories, each tuned against the same measured reference.",
};

export default function Shop() {
  return <ShopPage title="Everything we make" blurb="Headphones, earbuds, speakers and the parts to keep them going. Filter by what matters to you." />;
}
