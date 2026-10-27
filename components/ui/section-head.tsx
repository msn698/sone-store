import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrowRight } from "@/components/icons";
import { cn } from "@/lib/utils";

export function SectionHead({ title, children, link, className, id }: { title: ReactNode; children?: ReactNode; link?: { href: string; label: string }; className?: string; id?: string }) {
  return (
    <div className={cn("mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        <h2 id={id} className="display-l reveal">
          {title}
        </h2>
        {children && <div className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-current/70">{children}</div>}
      </div>
      {link && (
        <Link href={link.href} className="group inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-medium">
          {link.label}
          <IconArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
