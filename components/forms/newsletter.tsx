"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconArrowRight, IconCheck } from "@/components/icons";
import { FieldError } from "@/components/ui/field";
import { demoLatency } from "@/lib/services";
import { useStore } from "@/lib/store";
import { sleep } from "@/lib/utils";
import { newsletterSchema } from "@/lib/validation/schemas";

/** Double opt-in, demoed: the "confirmation email" is shown right here. */
export function NewsletterForm({ tone = "surface" }: { tone?: "surface" | "chamber" }) {
  const subscribe = useStore((s) => s.subscribeNewsletter);
  const [done, setDone] = useState<null | { email: string; again: boolean }>(null);
  const { register, handleSubmit, formState } = useForm<{ email: string }>({
    resolver: zodResolver(newsletterSchema),
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    await sleep(Math.min(900, demoLatency()));
    const fresh = subscribe(email);
    setDone({ email, again: !fresh });
  });

  if (done) {
    return (
      <div role="status" className="flex items-start gap-3 text-sm">
        <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-trace text-trace-ink">
          <IconCheck size={14} strokeWidth={2.2} />
        </span>
        <p>
          {done.again ? (
            <>You&rsquo;re already on the list as {done.email}.</>
          ) : (
            <>
              Check {done.email} and tap the link to confirm. In this demo that email isn&rsquo;t sent; you&rsquo;re subscribed already.
            </>
          )}
        </p>
      </div>
    );
  }

  const error = formState.errors.email?.message;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-2">
      <label htmlFor="newsletter-email" className="text-sm">
        One email a month: new gear, measurements, and the occasional discount.
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          enterKeyHint="send"
          placeholder="name@example.com"
          className={tone === "chamber" ? "ctl border-chamber-line bg-transparent text-chamber-ink" : "ctl"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          {...register("email")}
        />
        <button
          type="submit"
          disabled={formState.isSubmitting}
          aria-label="Subscribe"
          className={
            tone === "chamber"
              ? "inline-flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-ctl)] bg-chamber-ink text-chamber disabled:opacity-60"
              : "inline-flex size-12 shrink-0 items-center justify-center rounded-[var(--radius-ctl)] bg-act text-act-ink disabled:opacity-60"
          }
        >
          <IconArrowRight />
        </button>
      </div>
      {error && <FieldError id="newsletter-error">{error}</FieldError>}
    </form>
  );
}
