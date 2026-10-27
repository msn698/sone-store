import Link from "next/link";
import { FlatLine } from "@/components/content/flat-line";

export default function NotFound() {
  return (
    <div className="shell grid min-h-[70vh] place-items-center py-16 text-center">
      <div className="grid justify-items-center gap-6">
        <FlatLine />
        <p className="data text-sm text-ink-3">404 · no signal</p>
        <h1 className="display-l">This page went quiet</h1>
        <p className="max-w-md text-ink-2">The link may be old, or the address has a typo. Everything else is still here.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-12 items-center rounded-[var(--radius-ctl)] bg-act px-5 font-medium text-act-ink hover:bg-act-hover">
            Go to the home page
          </Link>
          <Link href="/shop/" className="inline-flex h-12 items-center rounded-[var(--radius-ctl)] border border-line-strong px-5 font-medium hover:border-ink">
            Shop everything
          </Link>
        </div>
      </div>
    </div>
  );
}
