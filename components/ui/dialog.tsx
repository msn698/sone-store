"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { IconClose } from "@/components/icons";
import { cn } from "@/lib/utils";

type Variant = "center" | "drawer" | "drawer-left" | "full";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** id of the visible heading; or pass `label` when there is none. */
  labelledBy?: string;
  label?: string;
  variant?: Variant;
  /** Click on the backdrop closes it (Esc always does). */
  lightDismiss?: boolean;
  className?: string;
  children: ReactNode;
}

const supportsClosedBy = () => typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

/**
 * Native <dialog> opened with showModal(): the browser handles focus
 * containment, inert page, Esc and focus return. We only add light dismiss
 * where `closedby` isn't supported yet (Safari).
 */
export function Dialog({ open, onClose, labelledBy, label, variant = "center", lightDismiss = true, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handle = () => onCloseRef.current();
    d.addEventListener("close", handle);
    return () => d.removeEventListener("close", handle);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d || !lightDismiss || supportsClosedBy()) return;
    const outside = (e: PointerEvent) => {
      const r = d.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => (pressedOutside = outside(e));
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) d.close();
    };
    d.addEventListener("pointerdown", down);
    d.addEventListener("pointerup", up);
    return () => {
      d.removeEventListener("pointerdown", down);
      d.removeEventListener("pointerup", up);
    };
  }, [lightDismiss]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-label={label}
      data-lenis-prevent=""
      className={cn(
        "sone-dialog",
        variant === "drawer" && "is-drawer",
        variant === "drawer-left" && "is-drawer from-left",
        variant === "full" && "is-full",
        className,
      )}
      {...{ closedby: lightDismiss ? "any" : "closerequest" }}
    >
      {children}
    </dialog>
  );
}

export function DialogHeader({ id, title, onClose, children }: { id: string; title: ReactNode; onClose: () => void; children?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h2 id={id} className="display-s">
          {title}
        </h2>
        {children}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-well"
      >
        <IconClose />
      </button>
    </div>
  );
}
