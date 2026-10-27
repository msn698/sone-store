import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/account/reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function Reset() {
  return (
    <div className="shell max-w-lg pb-8 pt-10 sm:pt-14">
      <h1 className="display-m mb-8">Choose a new password</h1>
      <Suspense fallback={<div className="skeleton h-60" aria-hidden="true" />}>
        <ResetForm />
      </Suspense>
    </div>
  );
}
