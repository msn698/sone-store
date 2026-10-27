import { cn } from "@/lib/utils";

/** Responsive photo from public/photos (2000w and 1000w WebP). */
export function Photo({ name, alt, className, sizes = "100vw", priority }: { name: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  const base = name.startsWith("/") ? name : `/photos/${name}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${base}.webp`}
      srcSet={`${base}-sm.webp 1000w, ${base}.webp 2000w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
