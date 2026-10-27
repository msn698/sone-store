import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopPage } from "@/components/shop/shop-page";
import { CATEGORIES } from "@/lib/catalog/products";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.id !== "gift-cards").map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.id === category);
  return { title: c?.label, description: c?.blurb };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.id === category);
  if (!c) notFound();
  return <ShopPage title={c.label} blurb={c.blurb} category={c.id} />;
}
