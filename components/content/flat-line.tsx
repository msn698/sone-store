/** A trace that pulses twice and then flatlines: the 404 illustration. */
export function FlatLine() {
  return (
    <svg viewBox="0 0 320 80" className="h-20 w-80 max-w-full" aria-hidden="true">
      <line x1="0" x2="320" y1="40" y2="40" stroke="var(--line)" strokeWidth="1" />
      <path
        className="flatline"
        d="M0 40 H60 L70 40 L78 14 L88 66 L98 24 L106 50 L112 40 H140 L148 40 L154 30 L160 48 L166 40 H320"
        fill="none"
        stroke="var(--trace)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
      <style>{`
        .flatline { stroke-dasharray: 1; stroke-dashoffset: 1; animation: flatline 2.4s cubic-bezier(.65,0,.35,1) forwards; }
        @keyframes flatline { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .flatline { animation: none; stroke-dashoffset: 0; } }
      `}</style>
    </svg>
  );
}
