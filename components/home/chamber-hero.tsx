"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IconArrowRight, IconCube, IconPause, IconPlay } from "@/components/icons";
import { SwatchGroup } from "@/components/ui/controls";
import { Price } from "@/components/ui/price";
import { getEngine } from "@/lib/audio/engine";
import { useAudioState } from "@/lib/audio/use-audio";
import { COLOURWAYS, requireProduct } from "@/lib/catalog/products";
import type { ColourwayId } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { LiveTrace } from "./live-trace";

const ChamberScene = dynamic(() => import("@/components/three/chamber").then((m) => m.ChamberScene), { ssr: false });

// Mirrors CALLOUTS in components/three/chamber.tsx (kept here so the labels render without loading three.js).
const CALLOUT_TEXT = [
  ["Battery in the band", "60 h"],
  ["Lambskin cushion", "22 mm foam"],
  ["Stainless yoke", "Pivots 18°"],
  ["Machined 6063 cup", "Anodised"],
  ["Beryllium-coated dome", "40 mm"],
  ["Magnetic pad", "Swaps in 5 s"],
];

const H40 = requireProduct("h40");
const COLOURS = H40.colourways.map((c) => c.id);

/** Opacity for a text block visible between scroll progress a and b (with short fades). */
const fade = (a: number, b: number, len = 0.05): CSSProperties =>
  ({
    opacity: `clamp(0, min((var(--p) - ${a}) / ${len} + 1, (${b} - var(--p)) / ${len} + 1), 1)`,
    translate: `0 calc((1 - clamp(0, min((var(--p) - ${a}) / ${len} + 1, (${b} - var(--p)) / ${len} + 1), 1)) * 16px)`,
  }) as CSSProperties;

export function ChamberHero() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const level = useRef(0);
  const manual = useRef(0);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const [inView, setInView] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [cw, setCw] = useState<ColourwayId>("sage");
  const [reduced, setReduced] = useState(false);
  // Which text block is showing. Hidden blocks are made inert so they can't take clicks or focus.
  const [phase, setPhase] = useState(1);
  const phaseRef = useRef(1);
  const audio = useAudioState();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Scroll drives --p (CSS text blocks) and progress (3D scene).
  useEffect(() => {
    const el = section.current;
    if (!el || reduced) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        progress.current = p;
        el.style.setProperty("--p", p.toFixed(4));
        const next = p < 0.16 ? 1 : p < 0.45 ? 2 : p < 0.82 ? 3 : 4;
        if (next !== phaseRef.current) {
          phaseRef.current = next;
          setPhase(next);
        }
      },
    });
    return () => st.kill();
  }, [reduced]);

  // Pause rendering when the chamber is off screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Feed the engine's level into the scene each frame while sound plays.
  useEffect(() => {
    if (!audio.playing) {
      level.current = 0;
      document.documentElement.style.setProperty("--playing", "0");
      return;
    }
    document.documentElement.style.setProperty("--playing", "1");
    let raf = 0;
    const tick = () => {
      level.current = getEngine().bass;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [audio.playing]);

  useEffect(() => {
    gsap.to(manual, { current: exploded ? 1 : 0, duration: reduced ? 0 : 1.1, ease: "power3.inOut" });
  }, [exploded, reduced]);

  const hear = () => {
    const e = getEngine();
    e.setTuning("A", H40.tuning);
    e.setSlot("A");
    void e.toggle();
  };

  return (
    <section
      ref={section}
      data-header-tone="dark"
      aria-label="H/40 closed-back headphones"
      className={cn("on-chamber relative -mt-16 bg-[#16191d] text-chamber-ink", reduced ? "h-[100svh] min-h-[640px]" : "h-[340vh]")}
      style={{ "--p": 0 } as CSSProperties}
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden">
        {/* Poster under the canvas, so the first paint already shows the product */}
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/products/h40/ink-a.webp" alt="" className="h-[52%] w-auto opacity-80" fetchPriority="high" />
        </div>
        <div className="absolute inset-0">
          <ChamberScene cw={cw} signals={{ progress, level, manual, labels }} active={inView} />
          <ul className="pointer-events-none absolute inset-0" aria-label="H/40 parts">
            {CALLOUT_TEXT.map(([name, value], i) => (
              <li
                key={name}
                ref={(el) => {
                  labels.current[i] = el;
                }}
                style={{ opacity: 0 }}
                className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-white/15 bg-[#14171bd9] px-3 py-1.5 text-[11px] text-chamber-ink backdrop-blur-sm will-change-transform"
              >
                <span className="text-chamber-ink-2">{name}</span> <span className="data">{value}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_45%,transparent_40%,#0d0f12cc_100%)]" />

        {/* Phase 1: the thesis */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[17%] sm:bottom-[15%]" style={reduced ? undefined : fade(-1, 0.16)} inert={!reduced && phase !== 1}>
          <div className="shell">
            <h1 className="sr-only">H/40 closed-back headphones</h1>
            <p
              aria-hidden="true"
              className="display-xl text-chamber-ink"
              style={{ "--wdth": "calc(150 - var(--playing, 0) * (30 - var(--level, 0) * 55))" } as CSSProperties}
            >
              H/40
            </p>
            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-md text-[1.05rem] leading-relaxed text-chamber-ink-2">
                Wireless, closed-back, 60 hours. Tuned flat against our measured reference curve, then 2.5 dB warmer below 120 Hz.
              </p>
              <div className="pointer-events-auto flex flex-wrap items-center gap-3">
                <Link href="/product/h40/" className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-ctl)] bg-chamber-ink px-5 font-medium text-[#131518] transition-colors hover:bg-white">
                  Configure H/40 <IconArrowRight size={18} />
                </Link>
                <HearButton playing={audio.playing} onClick={hear} />
                <Price usd={H40.price} from className="text-sm text-chamber-ink-2 [&_span]:text-chamber-ink-2" />
              </div>
            </div>
          </div>
        </div>

        {!reduced && (
          <>
            {/* Phase 2: the turn */}
            <div className="pointer-events-none absolute inset-x-0 top-[18%]" style={fade(0.2, 0.42)}>
              <div className="shell max-w-xl">
                <p className="display-m">Seven parts, one sound.</p>
                <p className="mt-3 text-chamber-ink-2">Keep scrolling. Every part you&rsquo;re about to see changes the curve at the bottom of the screen.</p>
              </div>
            </div>
            {/* Phase 3: exploded, labels come from the 3D scene */}
            <div className="pointer-events-none absolute inset-x-0 top-[12%]" style={fade(0.5, 0.74)}>
              <p className="shell text-center text-sm text-chamber-ink-2">Machined, anodised, assembled by hand in Rotterdam.</p>
            </div>
            {/* Phase 4: colour */}
            <div className={cn("absolute inset-x-0 bottom-[16%]", phase !== 4 && "pointer-events-none")} style={fade(0.86, 2)} inert={phase !== 4}>
              <div className="shell flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="display-m">The colour is in the metal.</p>
                  <p className="mt-2 max-w-md text-chamber-ink-2">Anodised, not painted, so a scratch shows aluminium of the same colour. {COLOURWAYS[cw].name}: {COLOURWAYS[cw].note.toLowerCase()}.</p>
                </div>
                <div className="flex items-center gap-5">
                  <SwatchGroup value={cw} onChange={setCw} options={COLOURS} soldOut={H40.colourways.filter((c) => c.stock === 0).map((c) => c.id)} name="hero-colour" legend={<span className="sr-only">Colour</span>} />
                  <Link href={`/product/h40/?colour=${cw}`} className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-ctl)] bg-chamber-ink px-5 font-medium text-[#131518] hover:bg-white">
                    Choose {COLOURWAYS[cw].name} <IconArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="absolute right-4 top-20 flex gap-2 sm:right-8">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            aria-pressed={exploded}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3.5 text-[0.82rem] text-chamber-ink backdrop-blur hover:bg-black/50"
          >
            <IconCube size={16} /> {exploded ? "Put it back together" : "Show the parts"}
          </button>
        </div>

        <LiveTrace filters={H40.tuning} playing={audio.playing} className="absolute inset-x-0 bottom-0 h-[13%] min-h-20" />
        {!reduced && (
          <div className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-[0.72rem] text-chamber-ink-2 sm:block" style={fade(-1, 0.06, 0.04)}>
            Scroll to take it apart
          </div>
        )}
      </div>
    </section>
  );
}

export function HearButton({ playing, onClick, label = "Hear the tuning" }: { playing: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={playing}
      className={cn(
        "inline-flex h-12 items-center gap-2.5 rounded-[var(--radius-ctl)] border px-4 font-medium transition-colors",
        playing ? "border-vu bg-vu/10 text-vu" : "border-white/25 text-chamber-ink hover:border-white/60",
      )}
    >
      <span className={cn("inline-flex size-6 items-center justify-center rounded-full", playing ? "bg-vu text-[#131518]" : "bg-chamber-ink text-[#131518]")}>
        {playing ? <IconPause size={12} /> : <IconPlay size={12} />}
      </span>
      {playing ? "Playing · tap to stop" : label}
    </button>
  );
}
