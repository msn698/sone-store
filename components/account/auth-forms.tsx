"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconMail } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FieldError, TextField } from "@/components/ui/field";
import { demoLatency } from "@/lib/services";
import { DEMO_ACCOUNT, useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { sleep } from "@/lib/utils";
import { forgotSchema, signInSchema, signUpSchema } from "@/lib/validation/schemas";

export function SignInForm({ onForgot }: { onForgot: () => void }) {
  const signIn = useStore((s) => s.signIn);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState, setValue } = useForm<{ email: string; password: string }>({ resolver: zodResolver(signInSchema), mode: "onTouched" });
  return (
    <form
      noValidate
      aria-labelledby="signin-title"
      className="grid content-start gap-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        await sleep(Math.min(800, demoLatency()));
        const r = signIn(v.email, v.password);
        if (!r.ok) return setError(r.error);
        toast({ title: "Signed in", body: v.email });
      })}
    >
      <h2 id="signin-title" className="display-s">
        Sign in
      </h2>
      <p className="-mt-2 text-sm text-ink-2">
        Demo account: <span className="data">{DEMO_ACCOUNT.email}</span> / <span className="data">{DEMO_ACCOUNT.password}</span>{" "}
        <button
          type="button"
          className="underline underline-offset-4"
          onClick={() => {
            setValue("email", DEMO_ACCOUNT.email, { shouldValidate: true });
            setValue("password", DEMO_ACCOUNT.password, { shouldValidate: true });
          }}
        >
          Fill it in
        </button>
      </p>
      <TextField label="Email" type="email" autoComplete="username" inputMode="email" error={formState.errors.email?.message} {...register("email")} />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        error={formState.errors.password?.message}
        aside={
          <button type="button" onClick={onForgot} className="text-[0.8rem] text-ink-2 underline underline-offset-4 hover:text-ink">
            Forgot it?
          </button>
        }
        {...register("password")}
      />
      {error && <FieldError>{error}</FieldError>}
      <Button type="submit" loading={formState.isSubmitting} loadingLabel="Signing in">
        Sign in
      </Button>
    </form>
  );
}

export function SignUpForm() {
  const signUp = useStore((s) => s.signUp);
  const { register, handleSubmit, formState, setError } = useForm<{ name: string; email: string; password: string }>({ resolver: zodResolver(signUpSchema), mode: "onTouched" });
  return (
    <form
      noValidate
      aria-labelledby="signup-title"
      className="grid content-start gap-4"
      onSubmit={handleSubmit(async (v) => {
        await sleep(Math.min(900, demoLatency()));
        const r = signUp(v);
        if (!r.ok) return setError("email", { message: r.error });
        toast({ title: "Account created", body: `Welcome, ${v.name.split(" ")[0]}.` });
      })}
    >
      <h2 id="signup-title" className="display-s">
        Create an account
      </h2>
      <p className="-mt-2 text-sm text-ink-2">Track orders, save addresses and cards, and start returns without the receipt.</p>
      <TextField label="Full name" autoComplete="name" error={formState.errors.name?.message} {...register("name")} />
      <TextField label="Email" type="email" autoComplete="email" inputMode="email" error={formState.errors.email?.message} {...register("email")} />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        error={formState.errors.password?.message}
        {...register("password")}
      />
      <p className="text-[0.78rem] text-ink-3">
        Demo: accounts live in this browser only. By creating one you agree to the{" "}
        <Link href="/legal/privacy/" className="underline">
          privacy notice
        </Link>
        .
      </p>
      <Button type="submit" variant="secondary" loading={formState.isSubmitting} loadingLabel="Creating account">
        Create account
      </Button>
    </form>
  );
}

/** Password reset: in the demo, the "email" lands in an inbox panel right here. */
export function ForgotForm({ onBack }: { onBack: () => void }) {
  const requestReset = useStore((s) => s.requestReset);
  const [sent, setSent] = useState<{ email: string; token: string | null } | null>(null);
  const { register, handleSubmit, formState } = useForm<{ email: string }>({ resolver: zodResolver(forgotSchema), mode: "onTouched" });

  if (sent)
    return (
      <div className="grid content-start gap-4">
        <h2 className="display-s">Check your email</h2>
        <p className="text-sm text-ink-2">If {sent.email} has an account, a reset link is on its way. It works for an hour.</p>
        <div className="rounded-[10px] border border-dashed border-line-strong p-4">
          <p className="flex items-center gap-2 text-[0.8rem] font-medium text-ink-2">
            <IconMail size={16} /> Demo inbox
          </p>
          {sent.token ? (
            <div className="mt-3 rounded-lg bg-surface p-4 text-sm shadow-sm">
              <p className="font-medium">Reset your Sone password</p>
              <p className="mt-1 text-ink-2">Someone asked to reset the password for {sent.email}. If it was you, use the link below.</p>
              <Link href={`/account/reset/?token=${sent.token}`} className="mt-3 inline-flex h-10 items-center rounded-md bg-act px-4 text-act-ink">
                Choose a new password
              </Link>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-2">No email: there&rsquo;s no account for that address in this browser. A real store says the same thing either way, so nobody can test which emails have accounts.</p>
          )}
        </div>
        <Button variant="ghost" onClick={onBack} className="w-fit">
          Back to sign in
        </Button>
      </div>
    );

  return (
    <form
      noValidate
      className="grid content-start gap-4"
      onSubmit={handleSubmit(async ({ email }) => {
        await sleep(Math.min(900, demoLatency()));
        setSent({ email, token: requestReset(email) });
      })}
    >
      <h2 className="display-s">Reset your password</h2>
      <p className="-mt-2 text-sm text-ink-2">Enter your account email and we&rsquo;ll send you a link.</p>
      <TextField label="Email" type="email" autoComplete="email" error={formState.errors.email?.message} {...register("email")} />
      <div className="flex gap-3">
        <Button type="submit" loading={formState.isSubmitting}>
          Send reset link
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
