"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconCheck } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { resetSchema } from "@/lib/validation/schemas";

export function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const hydrated = useHydrated();
  const valid = useStore((s) => !!s.resetTokens[token]);
  const reset = useStore((s) => s.resetPassword);
  const [done, setDone] = useState(false);
  const { register, handleSubmit, formState } = useForm<{ password: string; confirm: string }>({ resolver: zodResolver(resetSchema), mode: "onTouched" });

  if (!hydrated) return <div className="skeleton h-60" aria-hidden="true" />;
  if (done)
    return (
      <div className="grid gap-4" role="status">
        <p className="flex items-center gap-2 display-s">
          <IconCheck className="text-ok" /> Password changed
        </p>
        <p className="text-ink-2">You&rsquo;re signed in with the new password.</p>
        <ButtonLink href="/account/" className="w-fit">
          Go to your account
        </ButtonLink>
      </div>
    );
  if (!valid)
    return (
      <div className="grid gap-4">
        <p className="display-s">This link has expired or was already used</p>
        <p className="text-ink-2">Reset links work once, for an hour. Ask for a new one from the sign-in page.</p>
        <ButtonLink href="/account/" className="w-fit">
          Back to sign in
        </ButtonLink>
      </div>
    );
  return (
    <form noValidate className="grid gap-4" onSubmit={handleSubmit((v) => setDone(reset(token, v.password)))}>
      <TextField label="New password" type="password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." error={formState.errors.password?.message} {...register("password")} />
      <TextField label="Type it again" type="password" autoComplete="new-password" error={formState.errors.confirm?.message} {...register("confirm")} />
      <Button type="submit" className="w-fit">
        Save new password
      </Button>
    </form>
  );
}
