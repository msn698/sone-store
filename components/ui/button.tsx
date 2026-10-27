import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "quiet" | "danger" | "chamber";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-ctl)] select-none whitespace-nowrap " +
  "transition-[background-color,color,border-color,scale,box-shadow] duration-150 active:scale-[0.985] " +
  "disabled:opacity-45 disabled:active:scale-100 aria-disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-act text-act-ink hover:bg-act-hover",
  secondary: "border border-line-strong text-ink hover:border-ink bg-transparent",
  ghost: "text-ink hover:bg-well",
  quiet: "text-ink-2 underline underline-offset-4 decoration-line-strong hover:text-ink hover:decoration-ink px-0! h-auto!",
  danger: "bg-fault text-white hover:opacity-90",
  chamber: "bg-chamber-ink text-chamber hover:bg-white",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-12 px-5 text-[0.95rem]",
  lg: "h-14 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  loadingLabel?: string;
  icon?: ReactNode;
}

export function Button({ variant, size, loading, loadingLabel, icon, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, cn(loading && "cursor-progress", className))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon}
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
      {loading && <span className="btn-sweep" aria-hidden="true" />}
    </button>
  );
}

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export function ButtonLink({ variant, size, className, icon, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      <span>{children}</span>
    </Link>
  );
}

export function IconButton({
  label,
  className,
  children,
  type = "button",
  ...rest
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full text-ink transition-[background-color,scale] hover:bg-well active:scale-95 disabled:opacity-40",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
