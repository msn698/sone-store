"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type MouseEvent } from "react";
import { IconChevronLeft, IconChevronRight, IconClose, IconCube, IconZoom } from "@/components/icons";
import { Dialog } from "@/components/ui/dialog";
import { imageFor } from "@/lib/catalog/products";
import type { ColourwayId, Product } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

const ProductViewer = dynamic(() => import("@/components/three/viewer"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-ink-3">Loading 3D…</div>,
});

/** Lifestyle photos shown after the renders, per product. */
export const PRODUCT_PHOTOS: Record<string, { name: string; alt: string }[]> = {
  h40: [
    { name: "commute", alt: "Blue-black H/40 worn on a rainy morning tram." },
    { name: "listening-room", alt: "Sage H/40 resting on the arm of an oak armchair beside a turntable." },
  ],
  "s80-field": [{ name: "sea-ledge", alt: "Sage S/80 Field on a limestone sea wall at dusk." }],
  "s120-monitor": [{ name: "studio-desk", alt: "Clay S/120 Monitors on a pale oak desk either side of a laptop." }],
};

type Slide = { kind: "render"; angle: "a" | "b" } | { kind: "3d" } | { kind: "photo"; name: string; alt: string };

export function Gallery({ product, colourway }: { product: Product; colourway: ColourwayId }) {
  const slides: Slide[] = [
    { kind: "render", angle: "a" },
    { kind: "render", angle: "b" },
    ...(product.viewer3d ? [{ kind: "3d" } as Slide] : []),
    ...(PRODUCT_PHOTOS[product.slug] ?? []).map((p) => ({ kind: "photo", ...p }) as Slide),
  ];
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const slide = slides[index];
  const reduce = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const label = (s: Slide) => (s.kind === "3d" ? "Turn it in 3D" : s.kind === "photo" ? s.alt : s.angle === "a" ? "Front three-quarter view" : "Side view");

  return (
    <div className="grid gap-3 md:grid-cols-[72px_minmax(0,1fr)] md:gap-4">
      <ul className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col" aria-label="Product images">
        {slides.map((s, i) => (
          <li key={i} className="shrink-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={label(s)}
              aria-current={i === index}
              className={cn(
                "relative flex size-[64px] items-center justify-center overflow-hidden rounded-[10px] border bg-surface transition-colors md:size-[72px]",
                i === index ? "border-ink" : "border-transparent hover:border-line-strong",
              )}
            >
              {s.kind === "render" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageFor(product, colourway, s.angle).replace(".webp", "-sm.webp")} alt="" className="h-full w-full object-contain" />
              )}
              {s.kind === "3d" && (
                <span className="flex flex-col items-center gap-0.5 text-[0.7rem] text-ink-2">
                  <IconCube size={22} />
                  3D
                </span>
              )}
              {s.kind === "photo" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/photos/${s.name}-sm.webp`} alt="" className="h-full w-full object-cover" />
              )}
            </button>
          </li>
        ))}
      </ul>

      <div className="relative order-1 aspect-[4/5] overflow-hidden rounded-[var(--radius-tile)] bg-surface md:order-2">
        {slide.kind === "render" && (
          <button type="button" className="absolute inset-0 cursor-zoom-in" onClick={() => setZoom(true)} aria-label="Zoom image">
            <ProductImage product={product} colourway={colourway} angle={slide.angle} priority transition={slide.angle === "a"} sizes="(min-width: 1024px) 55vw, 100vw" />
          </button>
        )}
        {slide.kind === "3d" && (
          <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
            <ProductViewer kind={product.kind} cw={colourway} autoRotate={!reduce} />
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[0.8rem] text-ink-2">Drag to turn · pinch or scroll to zoom</p>
          </div>
        )}
        {slide.kind === "photo" && (
          <button type="button" className="absolute inset-0 cursor-zoom-in" onClick={() => setZoom(true)} aria-label="Zoom image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/photos/${slide.name}.webp`} alt={slide.alt} className="h-full w-full object-cover" />
          </button>
        )}
        {slide.kind !== "3d" && (
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-surface/85 text-ink backdrop-blur" aria-hidden="true">
            <IconZoom size={18} />
          </span>
        )}
        <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between md:hidden">
          <button type="button" aria-label="Previous image" onClick={() => setIndex((index - 1 + slides.length) % slides.length)} className="inline-flex size-10 items-center justify-center rounded-full bg-surface/85 backdrop-blur">
            <IconChevronLeft size={18} />
          </button>
          <button type="button" aria-label="Next image" onClick={() => setIndex((index + 1) % slides.length)} className="inline-flex size-10 items-center justify-center rounded-full bg-surface/85 backdrop-blur">
            <IconChevronRight size={18} />
          </button>
        </div>
      </div>

      <Dialog open={zoom} onClose={() => setZoom(false)} variant="full" label={`${product.name}, zoomed`}>
        {zoom && (
          <ZoomView
            src={slide.kind === "photo" ? `/photos/${slide.name}.webp` : slide.kind === "render" ? imageFor(product, colourway, slide.angle) : ""}
            alt={label(slide)}
            cover={slide.kind === "photo"}
            onClose={() => setZoom(false)}
          />
        )}
      </Dialog>
    </div>
  );
}

/** Click to zoom 2.5× at the pointer, move to pan, click again to zoom out. */
function ZoomView({ src, alt, cover, onClose }: { src: string; alt: string; cover: boolean; onClose: () => void }) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const frame = useRef<HTMLDivElement>(null);
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = frame.current!.getBoundingClientRect();
    setOrigin(`${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  return (
    <div className="relative grid h-full place-items-center bg-[#eef0f1] text-ink">
      <div
        ref={frame}
        className={cn("relative h-full w-full overflow-hidden", zoomed ? "cursor-zoom-out" : "cursor-zoom-in")}
        onPointerMove={move}
        onClick={(e) => {
          move(e);
          setZoomed((z) => !z);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className={cn("h-full w-full transition-transform duration-300 ease-out", cover ? "object-cover" : "object-contain")}
          style={{ transform: zoomed ? "scale(2.5)" : "scale(1)", transformOrigin: origin }}
        />
      </div>
      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-[0.8rem] text-white">
        {zoomed ? "Move to look around · click to zoom out" : "Click to zoom in · Esc to close"}
      </p>
      <button type="button" onClick={onClose} autoFocus aria-label="Close zoom" className="absolute right-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-white text-[#131518] shadow">
        <IconClose />
      </button>
    </div>
  );
}
