"use client";

import { useEffect, useState } from "react";

/** Current time, refreshed every `ms` (the demo order clock moves in real time). */
export function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
