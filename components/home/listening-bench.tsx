"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FrChart, type FrSeries } from "@/components/charts/fr-chart";
import { IconPause, IconPlay, IconVolume } from "@/components/icons";
import { getEngine, type Slot } from "@/lib/audio/engine";
import { useAudioState } from "@/lib/audio/use-audio";
import { AUDITION_PRODUCTS, productBySlug } from "@/lib/catalog/products";
import { cn } from "@/lib/utils";

const FLAT = "flat";
const label = (slug: string) => (slug === FLAT ? "Flat reference" : productBySlug(slug)?.model ?? slug);
const tuning = (slug: string) => (slug === FLAT ? [] : productBySlug(slug)?.tuning ?? []);

/** A/B two tunings over the same loop. What you see on the chart is what you hear. */
export function ListeningBench({ initialA = "h40", initialB = FLAT, compact = false }: { initialA?: string; initialB?: string; compact?: boolean }) {
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const audio = useAudioState();
  const engine = getEngine();
  const root = useRef<HTMLDivElement>(null);
  const ids = { a: useId(), b: useId(), vol: useId() };

  useEffect(() => engine.setTuning("A", tuning(a)), [a, engine]);
  useEffect(() => engine.setTuning("B", tuning(b)), [b, engine]);
  useEffect(() => () => engine.stop(), [engine]);

  // Press A or B to switch while the bench has focus or is on screen and playing.
  useEffect(() => {
    if (!audio.playing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      if (k === "A" || k === "B") engine.setSlot(k as Slot);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [audio.playing, engine]);

  const series: FrSeries[] = useMemo(
    () => [
      { id: `A-${a}`, label: `A · ${label(a)}`, filters: tuning(a), slot: 1 },
      { id: `B-${b}`, label: `B · ${label(b)}`, filters: tuning(b), slot: 2 },
    ],
    [a, b],
  );

  const play = () => {
    engine.setTuning("A", tuning(a));
    engine.setTuning("B", tuning(b));
    void engine.toggle();
  };

  const options = [{ slug: FLAT, name: "Flat reference" }, ...AUDITION_PRODUCTS.map((p) => ({ slug: p.slug, name: `${p.model} · ${p.name.replace(p.model, "").trim()}` }))];

  return (
    <div ref={root} className={cn("grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14", compact && "lg:grid-cols-1")}>
      <div className="grid content-start gap-6">
        <div className="grid grid-cols-2 gap-3">
          {(["a", "b"] as const).map((k) => (
            <div key={k} className="grid gap-1.5">
              <label htmlFor={ids[k]} className="flex items-center gap-2 text-[0.8rem] text-chamber-ink-2">
                <span className="inline-block h-[2px] w-4 rounded-full" style={{ background: `var(--series-${k === "a" ? 1 : 2})` }} aria-hidden="true" />
                {k.toUpperCase()}
              </label>
              <select
                id={ids[k]}
                value={k === "a" ? a : b}
                onChange={(e) => (k === "a" ? setA : setB)(e.target.value)}
                className="ctl min-h-11 border-chamber-line bg-white/5 py-2 text-sm text-chamber-ink [&>option]:text-[#131518]"
              >
                {options.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={play}
            aria-pressed={audio.playing}
            className={cn(
              "inline-flex h-12 items-center gap-2.5 rounded-[var(--radius-ctl)] px-5 font-medium transition-colors",
              audio.playing ? "bg-vu text-[#131518]" : "bg-chamber-ink text-[#131518] hover:bg-white",
            )}
          >
            {audio.playing ? <IconPause size={14} /> : <IconPlay size={14} />}
            {audio.playing ? "Stop" : "Play"}
          </button>
          <fieldset className="inline-flex rounded-[var(--radius-ctl)] border border-chamber-line p-1" aria-label="Now hearing">
            {(["A", "B"] as Slot[]).map((s) => (
              <label key={s} className="relative cursor-pointer">
                <input type="radio" name="bench-slot" className="peer sr-only" checked={audio.slot === s} onChange={() => engine.setSlot(s)} />
                <span className="data flex h-10 min-w-12 items-center justify-center rounded-[4px] px-3 text-sm text-chamber-ink-2 transition-colors peer-checked:bg-white/12 peer-checked:text-chamber-ink peer-focus-visible:outline-2 peer-focus-visible:outline-trace">
                  {s}
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className="inline-flex rounded-[var(--radius-ctl)] border border-chamber-line p-1" aria-label="Test signal">
            {(["music", "noise"] as const).map((src) => (
              <label key={src} className="relative cursor-pointer">
                <input type="radio" name="bench-source" className="peer sr-only" checked={audio.source === src} onChange={() => engine.setSource(src)} />
                <span className="flex h-10 items-center justify-center rounded-[4px] px-3 text-sm text-chamber-ink-2 transition-colors peer-checked:bg-white/12 peer-checked:text-chamber-ink peer-focus-visible:outline-2 peer-focus-visible:outline-trace">
                  {src === "music" ? "Music loop" : "Pink noise"}
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="flex items-center gap-3">
          <IconVolume size={18} className="text-chamber-ink-2" />
          <label htmlFor={ids.vol} className="sr-only">
            Volume
          </label>
          <input
            id={ids.vol}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={audio.volume}
            onChange={(e) => engine.setVolume(Number(e.target.value))}
            className="h-1 w-40 cursor-pointer accent-[#e6e9ea]"
          />
          <VuMeter active={audio.playing} />
        </div>

        <p className="text-[0.85rem] leading-relaxed text-chamber-ink-2">
          Headphones on, volume low. While it plays, switch between A and B (or press the A and B keys). The loop and the pink noise are generated in your browser and run through the same filters the curves are drawn from.
        </p>
      </div>

      <div className="rounded-[var(--radius-tile)] border border-chamber-line bg-black/20 p-4 sm:p-6">
        <FrChart title={`Frequency response: ${label(a)} versus ${label(b)}`} series={series} tone="chamber" height={compact ? 240 : 320} range={8} />
        <p className="mt-2 text-[0.8rem] text-chamber-ink-2" aria-live="polite">
          {audio.playing ? (
            <>
              Now hearing <span className="data text-vu">{audio.slot}</span>: {label(audio.slot === "A" ? a : b)}
            </>
          ) : (
            "Press Play to hear these curves."
          )}
        </p>
      </div>
    </div>
  );
}

/** Ten-segment level meter. Amber only while sound is live. */
function VuMeter({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const tick = () => {
      const lvl = getEngine().level;
      const lit = Math.round(lvl * 14);
      ref.current?.querySelectorAll("span").forEach((s, i) => {
        s.style.opacity = i < lit ? "1" : "0.15";
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return (
    <div ref={ref} className={cn("flex h-3 items-end gap-[3px] transition-opacity", active ? "opacity-100" : "opacity-30")} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={cn("w-1.5 rounded-[1px]", i > 7 ? "bg-[#ff6b5e]" : "bg-vu")} style={{ height: `${40 + i * 6}%`, opacity: 0.15 }} />
      ))}
    </div>
  );
}
