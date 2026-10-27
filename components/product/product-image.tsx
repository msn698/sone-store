import { ViewTransition } from "react";
import { imageFor } from "@/lib/catalog/products";
import type { ColourwayId, Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

/** Rendered product still with a small/large srcset. The named view transition morphs it into the product page hero. */
export function ProductImage({
  product,
  colourway,
  angle = "a",
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority,
  className,
  transition = true,
  alt,
}: {
  product: Product;
  colourway: ColourwayId;
  angle?: "a" | "b";
  sizes?: string;
  priority?: boolean;
  className?: string;
  transition?: boolean;
  alt?: string;
}) {
  const src = imageFor(product, colourway, angle);
  const small = src.replace(".webp", "-sm.webp");
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={`${small} 480w, ${src} 960w`}
      sizes={sizes}
      width={960}
      height={1200}
      alt={alt ?? `${product.name} in ${colourway}`}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("h-full w-full object-contain", className)}
    />
  );
  if (!transition) return img;
  return (
    <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
      {img}
    </ViewTransition>
  );
}
