"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { IconAlert, IconCheck, IconClose } from "@/components/icons";
import { impulse } from "@/lib/motion";
import { useToasts, type Toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useToasts((s) => s.dismiss);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduce = useReducedMotion();

  const start = () => {
    if (!t.duration) return;
    timer.current = setTimeout(() => dismiss(t.id), t.duration);
  };
  const stop = () => clearTimeout(timer.current);

  useEffect(() => {
    start();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
      transition={impulse}
      onPointerEnter={stop}
      onPointerLeave={start}
      onFocus={stop}
      onBlur={start}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-xl px-4 py-3.5 text-[0.92rem] shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] sm:w-[380px]"
      style={{ background: "var(--chamber)", color: "var(--chamber-ink)" }}
    >
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
          t.tone === "error" ? "bg-fault text-white" : "bg-chamber-ink text-chamber",
        )}
        aria-hidden="true"
      >
        {t.tone === "error" ? <IconAlert size={13} strokeWidth={2} /> : <IconCheck size={13} strokeWidth={2.2} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug">{t.title}</p>
        {t.body && <p className="mt-0.5 leading-snug text-chamber-ink-2">{t.body}</p>}
      </div>
      {t.action && (
        <button
          type="button"
          className="shrink-0 rounded-md px-2 py-1 font-medium underline underline-offset-4 hover:bg-white/10"
          onClick={() => {
            t.action!.onClick();
            dismiss(t.id);
          }}
        >
          {t.action.label}
        </button>
      )}
      <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="-mr-1.5 -mt-0.5 rounded-full p-1.5 text-chamber-ink-2 hover:bg-white/10 hover:text-chamber-ink">
        <IconClose size={16} />
      </button>
    </motion.li>
  );
}

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-4 pb-20 sm:justify-end sm:p-6 sm:pb-24">
      <ul className="flex w-full flex-col items-center gap-2 sm:w-auto sm:items-end">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastItem key={t.id} t={t} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
