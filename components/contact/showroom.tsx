"use client";

import { useEffect, useState } from "react";
import { IconClock, IconMail, IconPhone, IconPin } from "@/components/icons";
import { cn } from "@/lib/utils";

const HOURS: { days: string; open: [number, number] | null; dayIdx: number[] }[] = [
  { days: "Monday – Friday", open: [10, 18], dayIdx: [1, 2, 3, 4, 5] },
  { days: "Saturday", open: [11, 17], dayIdx: [6] },
  { days: "Sunday", open: null, dayIdx: [0] },
];
const TZ = "Europe/Amsterdam";

/** Open/closed is computed in Rotterdam time, wherever the visitor is. */
function rotterdamNow() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function status() {
  const { day, minutes } = rotterdamNow();
  const today = HOURS.find((h) => h.dayIdx.includes(day));
  if (today?.open && minutes >= today.open[0] * 60 && minutes < today.open[1] * 60) {
    const left = today.open[1] * 60 - minutes;
    return { open: true, text: left <= 60 ? `Open, closes in ${left} min` : `Open until ${today.open[1]}:00` };
  }
  for (let i = 0; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = HOURS.find((x) => x.dayIdx.includes(d));
    if (!h?.open) continue;
    if (i === 0 && minutes >= h.open[0] * 60) continue;
    const name = i === 0 ? "today" : i === 1 ? "tomorrow" : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d];
    return { open: false, text: `Closed, opens ${name} at ${h.open[0]}:00` };
  }
  return { open: false, text: "Closed" };
}

export function Showroom() {
  const [s, setS] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setS(status());
    const t = setInterval(() => setS(status()), 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="grid gap-6">
      <div className="overflow-hidden rounded-[var(--radius-tile)] border border-line">
        <svg viewBox="0 0 400 220" className="h-auto w-full bg-surface" role="img" aria-label="Map: the showroom is on Van Nelleweg, by the river in Rotterdam.">
          <rect width="400" height="220" fill="var(--surface)" />
          <path d="M-10 170 C 80 150, 140 190, 230 165 S 360 120, 420 140 L 420 230 L -10 230 Z" fill="color-mix(in oklab, var(--trace) 12%, var(--surface))" />
          <g stroke="var(--line-strong)" strokeWidth="6" fill="none" strokeLinecap="round">
            <path d="M20 40 L 380 70" />
            <path d="M60 10 L 120 160" />
            <path d="M200 0 L 230 150" />
            <path d="M300 20 L 340 130" />
            <path d="M20 110 L 380 95" />
          </g>
          <g stroke="var(--line)" strokeWidth="2.5" fill="none">
            <path d="M90 60 L 280 80" />
            <path d="M150 30 L 170 140" />
            <path d="M260 40 L 270 120" />
          </g>
          <g transform="translate(232 88)">
            <circle r="18" fill="var(--trace)" opacity="0.18" />
            <circle r="7" fill="var(--trace)" />
          </g>
          <text x="248" y="80" fontSize="11" fill="var(--ink)" className="data">
            Sone showroom
          </text>
          <text x="40" y="205" fontSize="10" fill="var(--ink-2)">
            Nieuwe Maas
          </text>
        </svg>
      </div>
      <div className="grid gap-5 text-sm">
        <div className="flex gap-3">
          <IconPin size={18} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-medium">Showroom and listening room</span>
            <br />
            Van Nelleweg 1, 3044 BC Rotterdam
            <br />
            <span className="text-ink-2">Book a 30-minute listening session, or just walk in.</span>
          </p>
        </div>
        <div className="flex gap-3">
          <IconClock size={18} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className={cn("font-medium", s?.open ? "text-ok" : "text-ink")} aria-live="polite">
              {s?.text ?? " "}
            </p>
            <dl className="mt-1 grid gap-0.5 text-ink-2">
              {HOURS.map((h) => (
                <div key={h.days} className="flex justify-between gap-6">
                  <dt>{h.days}</dt>
                  <dd className="data">{h.open ? `${h.open[0]}:00 – ${h.open[1]}:00` : "Closed"}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-1 text-[0.78rem] text-ink-3">Rotterdam time (CET/CEST)</p>
          </div>
        </div>
        <div className="flex gap-3">
          <IconMail size={18} className="mt-0.5 shrink-0" />
          <p>
            <a href="mailto:hello@sone.example" className="underline underline-offset-4">
              hello@sone.example
            </a>
            <br />
            <span className="text-ink-2">Replies within a day, usually within four hours.</span>
          </p>
        </div>
        <div className="flex gap-3">
          <IconPhone size={18} className="mt-0.5 shrink-0" />
          <p>
            <a href="tel:+31100000000" className="underline underline-offset-4">
              +31 10 000 0000
            </a>
            <br />
            <span className="text-ink-2">Weekdays 09:00 – 17:00 CET</span>
          </p>
        </div>
      </div>
    </div>
  );
}
