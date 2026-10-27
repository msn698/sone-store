"use client";

import { useId } from "react";
import { IconMonitor, IconMoon, IconSun } from "@/components/icons";
import { CURRENCIES, CURRENCY_LIST, type Currency } from "@/lib/currency";
import { useStore, type Theme } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn } from "@/lib/utils";

export function CurrencySelect({ className, id = "currency" }: { className?: string; id?: string }) {
  const hydrated = useHydrated();
  const currency = useStore((s) => s.currency);
  const setCurrency = useStore((s) => s.setCurrency);
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[0.8rem] text-ink-2">
        Currency
      </label>
      <select id={id} className="ctl min-h-10 py-2 text-sm" value={hydrated ? currency : "USD"} onChange={(e) => setCurrency(e.target.value as Currency)}>
        {CURRENCY_LIST.map((c) => (
          <option key={c} value={c}>
            {c} · {CURRENCIES[c].label}
          </option>
        ))}
      </select>
    </div>
  );
}

const THEMES: { id: Theme; label: string; Icon: typeof IconSun }[] = [
  { id: "light", label: "Light", Icon: IconSun },
  { id: "dark", label: "Dark", Icon: IconMoon },
  { id: "system", label: "Match system", Icon: IconMonitor },
];

export function ThemeSwitch() {
  const name = useId();
  const hydrated = useHydrated();
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-[0.8rem] text-ink-2">Appearance</legend>
      <div className="inline-flex w-fit rounded-full border border-line-strong p-0.5">
        {THEMES.map(({ id, label, Icon }) => (
          <label key={id} title={label} className="relative cursor-pointer">
            <input type="radio" name={name} className="peer sr-only" checked={hydrated && theme === id} onChange={() => setTheme(id)} aria-label={label} />
            <span className="flex size-8 items-center justify-center rounded-full text-ink-2 transition-colors peer-checked:bg-act peer-checked:text-act-ink peer-focus-visible:outline-2 peer-focus-visible:outline-trace">
              <Icon size={16} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
