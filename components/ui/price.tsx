"use client";

import { useMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export function Price({ usd, className, from }: { usd: number; className?: string; from?: boolean }) {
  const money = useMoney();
  return (
    <span className={cn("data", className)}>
      {from && <span className="font-sans text-ink-2">From </span>}
      {money(usd)}
    </span>
  );
}
