"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, type ReactNode } from "react";
import { IconMinus, IconPlus, IconStar, IconStarFilled } from "@/components/icons";
import { COLOURWAYS } from "@/lib/catalog/products";
import type { ColourwayId } from "@/lib/catalog/types";
import { impulse } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* Colour swatches: native radios, so arrow keys and screen readers work for free. */
export function SwatchGroup({
  value,
  onChange,
  options,
  legend,
  size = "md",
  soldOut = [],
  name,
}: {
  value: ColourwayId;
  onChange: (v: ColourwayId) => void;
  options: ColourwayId[];
  legend?: ReactNode;
  size?: "sm" | "md";
  soldOut?: ColourwayId[];
  name?: string;
}) {
  const auto = useId();
  const group = name ?? auto;
  const dim = size === "sm" ? "size-5" : "size-9";
  return (
    <fieldset>
      {legend && <legend className="mb-2.5 text-sm">{legend}</legend>}
      <div className="flex flex-wrap gap-2.5">
        {options.map((id) => {
          const c = COLOURWAYS[id];
          const out = soldOut.includes(id);
          return (
            <label key={id} className="relative cursor-pointer" title={`${c.name}${out ? " (sold out)" : ""}`}>
              <input
                type="radio"
                name={group}
                value={id}
                checked={value === id}
                onChange={() => onChange(id)}
                className="peer sr-only"
                aria-label={`${c.name}${out ? ", sold out" : ""}`}
              />
              <span
                className={cn(
                  dim,
                  "relative block rounded-full border border-black/10 shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_-2px_3px_rgb(0_0_0/0.18)] transition-[scale] peer-hover:scale-105 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-trace",
                )}
                style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in oklab, ${c.hex} 70%, white), ${c.hex} 60%)` }}
              >
                {out && <span className="absolute inset-0 m-auto h-px w-[120%] -translate-x-[8%] rotate-[-45deg] bg-ink/60" aria-hidden="true" />}
              </span>
              {value === id && (
                <motion.span
                  layoutId={`swatch-ring-${group}`}
                  transition={impulse}
                  className="pointer-events-none absolute -inset-[4px] rounded-full border-[1.5px] border-ink"
                  aria-hidden="true"
                />
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* Option cards (shipping speed, payment method, variants). */
export function RadioCard({
  name,
  value,
  checked,
  onChange,
  children,
  disabled,
  className,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (v: string) => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-3 rounded-[10px] border bg-surface p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-trace",
        checked ? "border-ink" : "border-line-strong hover:border-ink-3",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onChange(value)} className="peer sr-only" />
      <span
        className={cn(
          "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors",
          checked ? "border-ink" : "border-line-strong",
        )}
        aria-hidden="true"
      >
        <span className={cn("size-2.5 rounded-full bg-ink transition-[scale]", checked ? "scale-100" : "scale-0")} />
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  label = "Quantity",
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-9" : "h-12";
  return (
    <div role="group" aria-label={label} className={cn("inline-flex items-center rounded-[var(--radius-ctl)] border border-line-strong bg-surface", h)}>
      <button
        type="button"
        className={cn("flex items-center justify-center text-ink-2 hover:text-ink disabled:opacity-35", size === "sm" ? "w-8" : "w-11", h)}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <IconMinus size={16} />
      </button>
      <output className={cn("data text-center text-sm", size === "sm" ? "w-6" : "w-8")} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={cn("flex items-center justify-center text-ink-2 hover:text-ink disabled:opacity-35", size === "sm" ? "w-8" : "w-11", h)}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <IconPlus size={16} />
      </button>
    </div>
  );
}

export function Stars({ value, size = 15, className }: { value: number; size?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-ink", className)} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <IconStar size={size} className="absolute inset-0 text-line-strong" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <IconStarFilled size={size} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Digits roll vertically when the value changes (bag count). */
export function Odometer({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)} aria-hidden="true">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={reduce ? { opacity: 0 } : { y: "-100%" }}
          animate={reduce ? { opacity: 1 } : { y: "0%" }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={impulse}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Segmented meter: free-shipping progress, stock levels. */
export function SegmentMeter({ value, segments = 24, className, label }: { value: number; segments?: number; className?: string; label: string }) {
  const lit = Math.round(Math.max(0, Math.min(1, value)) * segments);
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={cn("flex h-2.5 gap-[3px]", className)}
    >
      {Array.from({ length: segments }, (_, i) => (
        <span
          key={i}
          className={cn("flex-1 rounded-[1.5px] transition-colors duration-300", i < lit ? "bg-trace" : "bg-line")}
          style={{ transitionDelay: `${i * 12}ms` }}
        />
      ))}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="data rounded border border-line-strong bg-surface px-1.5 py-0.5 text-[0.7rem] text-ink-2">{children}</kbd>;
}

export function Badge({ children, tone = "default", className }: { children: ReactNode; tone?: "default" | "trace" | "fault" | "vu"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.72rem] font-medium leading-none",
        tone === "default" && "bg-well text-ink",
        tone === "trace" && "bg-trace text-trace-ink",
        tone === "fault" && "bg-fault-wash text-fault",
        tone === "vu" && "bg-vu text-graphite",
        className,
      )}
    >
      {children}
    </span>
  );
}
