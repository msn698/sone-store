"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { IconShield } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { PRODUCTS } from "@/lib/catalog/products";
import { formatLongDate, localDateString } from "@/lib/format";
import { demoLatency } from "@/lib/services";
import { shortId, sleep } from "@/lib/utils";
import { warrantySchema } from "@/lib/validation/schemas";

type Input = { product: string; serial: string; purchased: string; email: string };

export function WarrantyForm() {
  const [done, setDone] = useState<{ ref: string; until: Date; product: string } | null>(null);
  const { register, handleSubmit, formState } = useForm<Input>({ resolver: zodResolver(warrantySchema), mode: "onTouched" });
  if (done)
    return (
      <div className="grid gap-3 rounded-[var(--radius-tile)] bg-surface p-6" role="status">
        <IconShield className="text-ok" size={28} />
        <p className="display-s">Registered</p>
        <p className="text-ink-2">
          Your {done.product} is covered until <span className="text-ink">{formatLongDate(done.until)}</span>, including the extra year. Reference <span className="data text-ink">{done.ref}</span>.
        </p>
        <Button variant="secondary" className="w-fit" onClick={() => setDone(null)}>
          Register another
        </Button>
      </div>
    );
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={handleSubmit(async (v) => {
        await sleep(Math.min(900, demoLatency()));
        const until = new Date(v.purchased);
        until.setFullYear(until.getFullYear() + 3);
        setDone({ ref: `W-${shortId(7)}`, until, product: PRODUCTS.find((p) => p.slug === v.product)?.name ?? "product" });
      })}
    >
      <SelectField label="Product" error={formState.errors.product?.message} {...register("product")}>
        <option value="">Choose…</option>
        {PRODUCTS.filter((p) => p.tuning.length).map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </SelectField>
      <TextField label="Serial number" hint="e.g. H40-2611-7KQ2" autoCapitalize="characters" spellCheck={false} error={formState.errors.serial?.message} {...register("serial")} />
      <TextField label="Date of purchase" type="date" max={localDateString()} error={formState.errors.purchased?.message} {...register("purchased")} />
      <TextField label="Email" type="email" autoComplete="email" error={formState.errors.email?.message} {...register("email")} />
      <Button type="submit" loading={formState.isSubmitting} className="sm:col-span-2 sm:w-fit">
        Register and add a year
      </Button>
    </form>
  );
}
