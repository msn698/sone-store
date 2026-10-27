"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { chainDb, FR_MAX_HZ, FR_MIN_HZ, logFrequencies, logX, type Filter } from "@/lib/audio/response";
import { formatHz } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface FrSeries {
  id: string;
  label: string;
  filters: Filter[];
  /** 1..3, maps to the validated --series-N colour. */
  slot: 1 | 2 | 3;
}

const MAJOR = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const MINOR = [30, 40, 60, 70, 80, 90, 300, 400, 600, 700, 800, 900, 3000, 4000, 6000, 7000, 8000, 9000];
const TABLE_HZ = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const POINTS = 160;

const seriesColor = (slot: number) => `var(--series-${slot})`;
const fmtDb = (db: number) => `${db > 0.05 ? "+" : db < -0.05 ? "−" : ""}${Math.abs(db).toFixed(1)} dB`;

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * Frequency response on a log axis. Curves are computed from the same biquad
 * filters the listening bench plays, so the chart shows what you hear.
 */
export function FrChart({
  series,
  range = 10,
  height = 300,
  title,
  className,
  tone = "surface",
  showTable = true,
}: {
  series: FrSeries[];
  /** ±dB shown. */
  range?: number;
  height?: number;
  title: string;
  className?: string;
  tone?: "surface" | "chamber";
  showTable?: boolean;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const titleId = useId();
  const freqs = useMemo(() => logFrequencies(POINTS), []);
  const curves = useMemo(() => series.map((s) => freqs.map((hz) => chainDb(s.filters, hz))), [series, freqs]);

  const narrow = width < 520;
  const pad = { top: 16, right: series.length > 1 && !narrow ? 104 : 16, bottom: 30, left: 44 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const x = (hz: number) => pad.left + logX(hz) * w;
  const y = (db: number) => pad.top + ((range - Math.max(-range, Math.min(range, db))) / (2 * range)) * h;
  const yTicks = range >= 10 ? [-10, -5, 0, 5, 10] : [-range, 0, range];

  const ink = tone === "chamber" ? "var(--chamber-ink-2)" : "var(--ink-3)";
  const grid = tone === "chamber" ? "var(--chamber-line)" : "var(--line)";
  const zero = tone === "chamber" ? "#4a525c" : "var(--line-strong)";

  const pickIndex = (clientX: number, rect: DOMRect) => {
    const rel = (clientX - rect.left - pad.left) / Math.max(1, w);
    return Math.max(0, Math.min(POINTS - 1, Math.round(rel * (POINTS - 1))));
  };
  const onMove = (e: PointerEvent<SVGRectElement>) => setHover(pickIndex(e.clientX, (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect()));
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const step = e.shiftKey ? 16 : 4;
    setHover((h0) => Math.max(0, Math.min(POINTS - 1, (h0 ?? POINTS / 2) + (e.key === "ArrowRight" ? step : -step))));
  };

  // Direct labels at the right edge, nudged apart so they never overlap.
  const labels = useMemo(() => {
    if (series.length < 2 || narrow) return [];
    const placed = series
      .map((s, i) => ({ s, y: y(curves[i][POINTS - 12]) }))
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < placed.length; i++) if (placed[i].y - placed[i - 1].y < 15) placed[i].y = placed[i - 1].y + 15;
    return placed;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, curves, width, narrow]);

  const hx = hover !== null ? x(freqs[hover]) : 0;
  const tipLeft = hover !== null && hx > pad.left + w * 0.62;

  return (
    <figure className={cn("relative", className)} aria-labelledby={titleId}>
      <figcaption id={titleId} className="sr-only">
        {title}
      </figcaption>
      {series.length > 1 && (
        <ul className={cn("mb-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.82rem]", tone === "chamber" ? "text-chamber-ink" : "text-ink")}>
          {series.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="inline-block h-[2px] w-4 rounded-full" style={{ background: seriesColor(s.slot) }} aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div ref={wrapRef} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${title}. Use the left and right arrow keys to read values.`}
            tabIndex={0}
            onKeyDown={onKey}
            onBlur={() => setHover(null)}
            className="touch-pan-y overflow-visible focus-visible:outline-offset-4"
          >
            {MINOR.map((hz) => (
              <line key={hz} x1={x(hz)} x2={x(hz)} y1={pad.top} y2={pad.top + h} stroke={grid} strokeWidth={1} opacity={0.5} />
            ))}
            {MAJOR.map((hz) => (
              <g key={hz}>
                <line x1={x(hz)} x2={x(hz)} y1={pad.top} y2={pad.top + h} stroke={grid} strokeWidth={1} />
                {(!narrow || [20, 100, 1000, 10000].includes(hz) || hz === 20000) && (
                  <text x={x(hz)} y={height - 9} textAnchor={hz === 20 ? "start" : hz === 20000 ? "end" : "middle"} fill={ink} className="data" fontSize={10.5}>
                    {formatHz(hz).replace(" ", "")}
                  </text>
                )}
              </g>
            ))}
            {yTicks.map((db) => (
              <g key={db}>
                <line x1={pad.left} x2={pad.left + w} y1={y(db)} y2={y(db)} stroke={db === 0 ? zero : grid} strokeWidth={1} />
                <text x={pad.left - 8} y={y(db) + 3.5} textAnchor="end" fill={ink} className="data" fontSize={10.5}>
                  {db > 0 ? `+${db}` : db}
                </text>
              </g>
            ))}
            <text x={pad.left - 8} y={pad.top - 4} textAnchor="end" fill={ink} className="data" fontSize={9.5}>
              dB
            </text>

            {curves.map((c, i) => (
              <polyline
                key={series[i].id}
                points={c.map((db, k) => `${x(freqs[k]).toFixed(1)},${y(db).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={seriesColor(series[i].slot)}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}

            {labels.map(({ s, y: ly }) => (
              <g key={s.id}>
                <line x1={pad.left + w + 6} x2={pad.left + w + 16} y1={ly} y2={ly} stroke={seriesColor(s.slot)} strokeWidth={2} strokeLinecap="round" />
                <text x={pad.left + w + 20} y={ly + 4} fontSize={11.5} fill={tone === "chamber" ? "var(--chamber-ink)" : "var(--ink)"}>
                  {s.label.length > 12 ? `${s.label.slice(0, 11)}…` : s.label}
                </text>
              </g>
            ))}

            {hover !== null && (
              <g pointerEvents="none">
                <line x1={hx} x2={hx} y1={pad.top} y2={pad.top + h} stroke={tone === "chamber" ? "var(--chamber-ink)" : "var(--ink)"} strokeWidth={1} opacity={0.5} />
                {curves.map((c, i) => (
                  <circle
                    key={series[i].id}
                    cx={hx}
                    cy={y(c[hover])}
                    r={4.5}
                    fill={seriesColor(series[i].slot)}
                    stroke={tone === "chamber" ? "var(--chamber)" : "var(--surface)"}
                    strokeWidth={2}
                  />
                ))}
              </g>
            )}

            <rect
              x={pad.left}
              y={pad.top}
              width={w}
              height={h}
              fill="transparent"
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </svg>
        )}

        {hover !== null && (
          <div
            className={cn(
              "pointer-events-none absolute top-2 z-10 min-w-[150px] rounded-lg px-3 py-2 text-[0.8rem] shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]",
              tone === "chamber" ? "bg-[#2a3038] text-chamber-ink" : "bg-ink text-bg",
            )}
            style={tipLeft ? { right: width - hx + 12 } : { left: hx + 12 }}
          >
            <p className="data mb-1 opacity-70">{formatHz(freqs[hover])}</p>
            {curves.map((c, i) => (
              <p key={series[i].id} className="flex items-center gap-2 leading-6">
                <span className="inline-block h-[2px] w-3 rounded-full" style={{ background: seriesColor(series[i].slot) }} aria-hidden="true" />
                <strong className="data font-medium">{fmtDb(c[hover])}</strong>
                {series.length > 1 && <span className="opacity-70">{series[i].label}</span>}
              </p>
            ))}
          </div>
        )}
      </div>

      {showTable && (
        <details className={cn("mt-3 text-[0.82rem]", tone === "chamber" ? "text-chamber-ink-2" : "text-ink-2")}>
          <summary className="w-fit cursor-pointer underline decoration-dotted underline-offset-4">Show values as a table</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="data w-full min-w-[480px] text-left text-[0.75rem]">
              <thead>
                <tr>
                  <th scope="col" className="py-1 pr-3 font-normal">
                    Frequency
                  </th>
                  {series.map((s) => (
                    <th key={s.id} scope="col" className="py-1 pr-3 font-normal">
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE_HZ.map((hz) => (
                  <tr key={hz} className="border-t border-current/15">
                    <th scope="row" className="py-1 pr-3 font-normal">
                      {formatHz(hz)}
                    </th>
                    {series.map((s) => (
                      <td key={s.id} className="py-1 pr-3">
                        {fmtDb(chainDb(s.filters, hz))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

/** Tiny curve for product cards. Decorative: the product page has the real chart. */
export function FrSparkline({ filters, className }: { filters: Filter[]; className?: string }) {
  const d = useMemo(() => {
    const pts = logFrequencies(48, FR_MIN_HZ, FR_MAX_HZ).map((hz) => chainDb(filters, hz));
    return pts.map((db, i) => `${i === 0 ? "M" : "L"}${((i / 47) * 100).toFixed(2)},${(16 - Math.max(-8, Math.min(8, db)) * 1.6).toFixed(2)}`).join(" ");
  }, [filters]);
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={cn("h-8 w-full overflow-visible", className)} aria-hidden="true">
      <line x1="0" x2="100" y1="16" y2="16" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d={d} fill="none" stroke="var(--series-1)" strokeWidth="1.75" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
