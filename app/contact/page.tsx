import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact/contact-form";
import { Showroom } from "@/components/contact/showroom";

export const metadata: Metadata = { title: "Contact", description: "Talk to someone who works in the Sone lab. Orders, product questions, warranty, wholesale and press." };

export default function Contact() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <div className="mb-12 max-w-2xl">
        <h1 className="display-l">Talk to the lab</h1>
        <p className="mt-4 text-[1.05rem] text-ink-2">The people who answer are the people who tune, build and repair. No scripts, no bots.</p>
      </div>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
        <Suspense fallback={<div className="skeleton h-96" aria-hidden="true" />}>
          <ContactForm />
        </Suspense>
        <aside aria-label="Other ways to reach us">
          <Showroom />
        </aside>
      </div>
    </div>
  );
}
