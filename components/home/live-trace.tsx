"use client";

import { useEffect, useMemo, useRef } from "react";
import { getEngine } from "@/lib/audio/engine";
import { logFrequencies, logX, chainDb, type Filter } from "@/lib/audio/response";
import { cn } from "@/lib/utils";

const LABELS = [20, 100, 1000, 10000, 20000];

/**
 * The bottom edge of the chamber: the product's tuning curve, drawn as a
 * measurement trace. While sound plays, the live spectrum is drawn over it.
 */
export function LiveTrace({ filters, playing, className }: { filters: Filter[]; playing: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const path = useMemo(() => {
    const f = logFrequencies(140);
    return f.map((hz, i) => `${i ? "L" : "M"}${(logX(hz) * 1000).toFixed(1)},${(50 - chainDb(filters, hz) * 6).toFixed(1)}`).join(" ");
  }, [filters]);

  useEffect(() => {
    if (!playing) return;
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const data = new Float32Array(1024);
    let raf = 0;
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w * dpr) {
        c.width = w * dpr;
        c.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const sr = getEngine().spectrum(data);
      if (sr) {
        const binHz = sr / 2 / data.length;
        ctx.beginPath();
        let started = false;
        for (let i = 1; i < data.length; i++) {
          const hz = i * binHz;
          if (hz < 20 || hz > 20000) continue;
          const x = logX(hz) * w;
          const y = h - Math.max(0, Math.min(1, (data[i] + 100) / 75)) * h * 0.92;
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#ffb23e";
        ctx.lineWidth = 1.5;
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "rgba(255,178,62,0.18)");
        g.addColorStop(1, "rgba(255,178,62,0)");
        ctx.fillStyle = g;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, c.width, c.height);
    };
  }, [playing]);

  return (
    <div className={cn("pointer-events-none", className)} aria-hidden="true">
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" />
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className={cn("absolute inset-0 h-full w-full transition-opacity duration-500", playing ? "opacity-35" : "opacity-90")}>
        <path d={path} fill="none" stroke="var(--trace-on-chamber, #7088ff)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <canvas ref={canvas} className={cn("absolute inset-0 h-full w-full transition-opacity duration-300", playing ? "opacity-100" : "opacity-0")} />
      <div className="data absolute inset-x-0 bottom-1.5 text-[10px] text-chamber-ink-2">
        {LABELS.map((hz) => (
          <span key={hz} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${logX(hz) * 100}%`, paddingInline: 8 }}>
            {hz >= 1000 ? `${hz / 1000}k` : hz}
          </span>
        ))}
      </div>
    </div>
  );
}
