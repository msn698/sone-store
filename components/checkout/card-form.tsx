"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from "react-hook-form";
import { TextField } from "@/components/ui/field";
import { brandLabel, cvcLength, detectBrand, formatCardNumber, formatExpiry, type CardBrand } from "@/lib/payments/card";
import { impulse } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CardFormInput } from "@/lib/validation/schemas";

const BRAND_TINT: Record<CardBrand, string> = {
  visa: "linear-gradient(135deg,#1f2a6b,#3355ff)",
  mastercard: "linear-gradient(135deg,#2b2f36,#7a3b1d)",
  amex: "linear-gradient(135deg,#1d4d55,#2a8a8a)",
  discover: "linear-gradient(135deg,#3a2a1d,#c2581e)",
  unknown: "linear-gradient(135deg,#2a2d32,#4a5058)",
};

/** Card fields with live brand detection and formatting, beside a card that flips to show the code. */
export function CardForm({
  register,
  errors,
  watch,
  setValue,
}: {
  register: UseFormRegister<CardFormInput>;
  errors: FieldErrors<CardFormInput>;
  watch: UseFormWatch<CardFormInput>;
  setValue: UseFormSetValue<CardFormInput>;
}) {
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotion();
  const number = watch("number") ?? "";
  const expiry = watch("expiry") ?? "";
  const cvc = watch("cvc") ?? "";
  const name = watch("name") ?? "";
  const brand = detectBrand(number);
  const codeLen = cvcLength(number);

  const numberReg = register("number");
  const expiryReg = register("expiry");
  const cvcReg = register("cvc");

  return (
    <div className="grid gap-6">
      <div className="order-2 grid gap-4 sm:grid-cols-2">
        <TextField
          id="cc-number"
          label="Card number"
          className="sm:col-span-2"
          inputMode="numeric"
          autoComplete="cc-number"
          enterKeyHint="next"
          placeholder="1234 1234 1234 1234"
          maxLength={23}
          error={errors.number?.message}
          aside={brand !== "unknown" ? <span className="text-[0.78rem] text-ink-2">{brandLabel(brand)}</span> : undefined}
          {...numberReg}
          onChange={(e) => {
            e.target.value = formatCardNumber(e.target.value);
            void numberReg.onChange(e);
          }}
        />
        <TextField
          id="cc-exp"
          label="Expiry date"
          hint="MM / YY"
          inputMode="numeric"
          autoComplete="cc-exp"
          enterKeyHint="next"
          placeholder="MM / YY"
          maxLength={7}
          error={errors.expiry?.message}
          {...expiryReg}
          onChange={(e) => {
            e.target.value = formatExpiry(e.target.value, expiry);
            void expiryReg.onChange(e);
          }}
        />
        <TextField
          id="cc-csc"
          label="Security code"
          hint={codeLen === 4 ? "4 digits, front of the card" : "3 digits, back of the card"}
          inputMode="numeric"
          autoComplete="cc-csc"
          enterKeyHint="next"
          maxLength={codeLen}
          error={errors.cvc?.message}
          {...cvcReg}
          onFocus={() => setFlipped(codeLen === 3)}
          onBlur={(e) => {
            setFlipped(false);
            void cvcReg.onBlur(e);
          }}
          onChange={(e) => {
            e.target.value = e.target.value.replace(/\D/g, "").slice(0, codeLen);
            void cvcReg.onChange(e);
          }}
        />
        <TextField id="cc-name" label="Name on card" autoComplete="cc-name" enterKeyHint="done" className="sm:col-span-2" error={errors.name?.message} {...register("name")} />
        <button
          type="button"
          className="w-fit text-[0.8rem] text-ink-2 underline underline-offset-4 hover:text-ink sm:col-span-2"
          onClick={() => {
            setValue("number", "4242 4242 4242 4242", { shouldValidate: true });
            setValue("expiry", "12 / 30", { shouldValidate: true });
            setValue("cvc", "123", { shouldValidate: true });
            if (!name) setValue("name", "Rami Haddad", { shouldValidate: true });
          }}
        >
          Fill with the 4242 test card
        </button>
      </div>

      <div className="order-1 hidden w-full max-w-[280px] sm:block" style={{ perspective: 900 }} aria-hidden="true">
        <motion.div
          className="relative aspect-[1.586] w-full"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: flipped && !reduce ? 180 : 0 }}
          transition={impulse}
        >
          <div
            className="absolute inset-0 flex flex-col justify-between rounded-2xl p-4 text-white shadow-[0_20px_40px_-18px_rgb(0_0_0/0.55)] [backface-visibility:hidden]"
            style={{ background: BRAND_TINT[brand] }}
          >
            <div className="flex items-start justify-between">
              <span className="h-7 w-9 rounded-md bg-[linear-gradient(135deg,#e9d39a,#b8975a)]" />
              <span className="text-[0.7rem] uppercase tracking-wider opacity-80">{brand === "unknown" ? "" : brandLabel(brand)}</span>
            </div>
            <p className="data text-[0.95rem] tracking-wider">{formatCardNumber(number) || "•••• •••• •••• ••••"}</p>
            <div className="flex items-end justify-between text-[0.7rem]">
              <span className="max-w-[70%] truncate uppercase opacity-90">{name || "Name on card"}</span>
              <span className="data opacity-90">{expiry || "MM / YY"}</span>
            </div>
          </div>
          <div
            className="absolute inset-0 flex flex-col justify-center rounded-2xl text-white [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{ background: BRAND_TINT[brand] }}
          >
            <div className="h-8 w-full bg-black/70" />
            <div className="mx-4 mt-4 flex h-8 items-center justify-end rounded bg-white/90 px-3">
              <span className={cn("data text-sm text-[#131518]", !cvc && "opacity-40")}>{cvc || "•••"}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
