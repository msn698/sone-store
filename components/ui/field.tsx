"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { IconAlert } from "@/components/icons";
import { cn } from "@/lib/utils";

export interface ControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

interface FieldProps {
  label: ReactNode;
  /** Format hint, shown above the control so the keyboard or autofill never hides it. */
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  id?: string;
  className?: string;
  /** Right side of the label row, e.g. a character counter. */
  aside?: ReactNode;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ label, hint, error, optional, id, className, aside, children }: FieldProps) {
  const autoId = useId();
  const fid = id ?? autoId;
  const hintId = hint ? `${fid}-hint` : undefined;
  const errorId = error ? `${fid}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={fid} className="text-sm font-medium text-ink">
          {label}
          {optional && <span className="font-normal text-ink-3"> (optional)</span>}
        </label>
        {aside}
      </div>
      {hint && (
        <p id={hintId} className="-mt-0.5 text-[0.8rem] leading-snug text-ink-2">
          {hint}
        </p>
      )}
      {children({ id: fid, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-1.5 text-[0.82rem] leading-snug text-fault">
      <IconAlert size={15} className="mt-[1px] shrink-0" />
      <span>{children}</span>
    </p>
  );
}

type InputFieldProps = Omit<FieldProps, "children"> & ComponentProps<"input">;

export function TextField({ label, hint, error, optional, id, className, aside, ...input }: InputFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional} id={id} className={className} aside={aside}>
      {(p) => <input className="ctl" {...p} {...input} />}
    </Field>
  );
}

type SelectFieldProps = Omit<FieldProps, "children"> & ComponentProps<"select">;

export function SelectField({ label, hint, error, optional, id, className, aside, children, ...select }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional} id={id} className={className} aside={aside}>
      {(p) => (
        <select className="ctl" {...p} {...select}>
          {children}
        </select>
      )}
    </Field>
  );
}

type TextAreaFieldProps = Omit<FieldProps, "children"> & ComponentProps<"textarea">;

export function TextAreaField({ label, hint, error, optional, id, className, aside, ...area }: TextAreaFieldProps) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional} id={id} className={className} aside={aside}>
      {(p) => <textarea className="ctl" {...p} {...area} />}
    </Field>
  );
}

export function Checkbox({
  label,
  description,
  error,
  className,
  ...input
}: ComponentProps<"input"> & { label: ReactNode; description?: ReactNode; error?: string }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="group relative flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="peer mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-surface transition-colors checked:border-act checked:bg-act focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-trace aria-invalid:border-fault"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
        />
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute left-0 top-0 mt-0.5 size-5 scale-50 text-act-ink opacity-0 transition-[opacity,scale] peer-checked:scale-100 peer-checked:opacity-100"
          aria-hidden="true"
        >
          <path d="m5 10.5 3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-sm leading-snug">
          <span className="text-ink">{label}</span>
          {description && <span className="mt-0.5 block text-ink-2">{description}</span>}
        </span>
      </label>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

/** Live character count, shown in the label row. */
export function Counter({ value, max }: { value: number; max: number }) {
  const near = value > max * 0.9;
  return (
    <span className={cn("data text-[0.72rem]", near ? "text-fault" : "text-ink-3")} aria-live="polite">
      {value.toLocaleString()} / {max.toLocaleString()}
    </span>
  );
}
