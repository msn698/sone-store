"use client";

import type { FieldErrors, UseFormRegister, UseFormWatch } from "react-hook-form";
import { SelectField, TextField } from "@/components/ui/field";
import { COUNTRIES, countryByCode } from "@/lib/shipping";
import type { AddressInput } from "@/lib/validation/schemas";

/**
 * Address fields that change with the country: US gets State + ZIP, the UK a
 * postcode, the UAE an emirate and no postcode. Autocomplete tokens carry a
 * section prefix (shipping/billing) so browser autofill fills the right set.
 */
export function AddressFields({
  register,
  errors,
  watch,
  section = "shipping",
  idPrefix = "ship",
}: {
  register: UseFormRegister<AddressInput>;
  errors: FieldErrors<AddressInput>;
  watch: UseFormWatch<AddressInput>;
  section?: "shipping" | "billing";
  idPrefix?: string;
}) {
  const country = countryByCode(watch("country") ?? "") ?? COUNTRIES[0];
  const ac = (token: string) => `${section} ${token}`;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField id={`${idPrefix}-country`} label="Country or region" className="sm:col-span-2" autoComplete={ac("country")} error={errors.country?.message} {...register("country")}>
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </SelectField>
      <TextField id={`${idPrefix}-name`} label="Full name" autoComplete={ac("name")} className="sm:col-span-2" error={errors.name?.message} {...register("name")} />
      <TextField
        id={`${idPrefix}-line1`}
        label="Address"
        hint={country.code === "AE" ? "Building, street and area, e.g. Villa 12, Street 4, Al Bateen" : undefined}
        autoComplete={ac("address-line1")}
        className="sm:col-span-2"
        error={errors.line1?.message}
        {...register("line1")}
      />
      <TextField id={`${idPrefix}-line2`} label="Apartment, floor, company" optional autoComplete={ac("address-line2")} className="sm:col-span-2" error={errors.line2?.message} {...register("line2")} />
      <TextField id={`${idPrefix}-city`} label="Town or city" autoComplete={ac("address-level2")} error={errors.city?.message} {...register("city")} />
      {country.region ? (
        <SelectField id={`${idPrefix}-region`} label={country.region.label} autoComplete={ac("address-level1")} error={errors.region?.message} {...register("region")}>
          <option value="">Choose…</option>
          {country.region.options.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </SelectField>
      ) : (
        <span className="hidden sm:block" />
      )}
      {country.postcode && (
        <TextField
          id={`${idPrefix}-postcode`}
          label={country.postcode.label}
          hint={`Example: ${country.postcode.example}`}
          autoComplete={ac("postal-code")}
          inputMode={/^\d/.test(country.postcode.example) ? "numeric" : "text"}
          autoCapitalize="characters"
          error={errors.postcode?.message}
          {...register("postcode")}
        />
      )}
      <TextField
        id={`${idPrefix}-phone`}
        label="Phone"
        hint="For the courier only, with your country code."
        type="tel"
        autoComplete={ac("tel")}
        inputMode="tel"
        className={country.postcode ? undefined : "sm:col-span-2"}
        error={errors.phone?.message}
        {...register("phone")}
      />
    </div>
  );
}
