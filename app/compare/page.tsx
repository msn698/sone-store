import type { Metadata } from "next";
import { CompareView } from "@/components/lists/compare-view";

export const metadata: Metadata = { title: "Compare" };

export default function Compare() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-3">Compare</h1>
      <p className="mb-10 max-w-xl text-ink-2">Up to three at a time. Add products from here or with &ldquo;Compare&rdquo; on any product page.</p>
      <CompareView />
    </div>
  );
}
