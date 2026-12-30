"use client";

import * as React from "react";
import { fieldClass } from "@/components/lambda/input";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

/** Groups of digits as people write them. Add the countries you need. */
export const COUNTRIES = [
  { code: "US", name: "United States", dial: "1", groups: [3, 3, 4] },
  { code: "GB", name: "United Kingdom", dial: "44", groups: [4, 6] },
  { code: "FR", name: "France", dial: "33", groups: [1, 2, 2, 2, 2] },
  { code: "DE", name: "Germany", dial: "49", groups: [3, 4, 4] },
  { code: "ES", name: "Spain", dial: "34", groups: [3, 3, 3] },
  { code: "PT", name: "Portugal", dial: "351", groups: [3, 3, 3] },
  { code: "BR", name: "Brazil", dial: "55", groups: [2, 5, 4] },
  { code: "IN", name: "India", dial: "91", groups: [5, 5] },
  { code: "JP", name: "Japan", dial: "81", groups: [2, 4, 4] },
  { code: "CM", name: "Cameroon", dial: "237", groups: [1, 2, 2, 2, 2] },
  { code: "NG", name: "Nigeria", dial: "234", groups: [3, 3, 4] },
  { code: "SN", name: "Senegal", dial: "221", groups: [2, 3, 2, 2] },
];

export interface PhoneInputProps {
  label: string;
  /** Country code selected first. */
  defaultCountry?: string;
  /** Receives the international form, for example +33612345678. */
  onValueChange?: (value: string, complete: boolean) => void;
  className?: string;
}

export function PhoneInput({ label, defaultCountry = "US", onValueChange, className }: PhoneInputProps) {
  const id = React.useId();
  const [country, setCountry] = React.useState(() => COUNTRIES.find((c) => c.code === defaultCountry) ?? COUNTRIES[0]);
  const [digits, setDigits] = React.useState("");

  function update(next: string, to = country) {
    const length = to.groups.reduce((a, b) => a + b, 0);
    // People type the leading zero they use at home
    const clean = next.replace(/\D/g, "").replace(/^0+/, "").slice(0, length);
    setDigits(clean);
    setCountry(to);
    onValueChange?.(clean ? `+${to.dial}${clean}` : "", clean.length === length);
  }

  function type(text: string) {
    const plain = text.replace(/[^\d+]/g, "").replace(/^00/, "+");
    const match = plain.startsWith("+") && [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length).find((c) => plain.startsWith(`+${c.dial}`));
    // A pasted international number brings its own country
    if (match) update(plain.slice(match.dial.length + 1), match.dial === country.dial ? country : match);
    else update(plain);
  }

  let at = 0;
  const shown = country.groups.map((n) => digits.slice(at, (at += n))).filter(Boolean).join(" ");
  at = 0;
  const example = country.groups.map((n) => "0".repeat(n)).join(" ");

  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className={cn(fieldClass, "flex h-8 items-center px-0 focus-within:border-foreground/40")}>
        <Select
          aria-label="Country"
          value={country.code}
          onValueChange={(code) => update(digits, COUNTRIES.find((c) => c.code === code))}
          options={COUNTRIES.map((c) => ({ value: c.code, label: c.code, description: `${c.name}, +${c.dial}` }))}
          className="h-full w-auto gap-1.5 rounded-none rounded-l-lg border-0 border-r border-border px-2.5 hover:bg-muted"
        />
        <span aria-hidden className="pl-2.5 pr-1.5 tabular-nums text-muted-foreground">+{country.dial}</span>
        <input
          id={id}
          type="tel"
          autoComplete="tel"
          placeholder={example}
          value={shown}
          onChange={(e) => type(e.target.value)}
          className="w-full min-w-0 bg-transparent pr-2.5 tabular-nums outline-none placeholder:text-muted-foreground/50"
        />
      </div>
    </div>
  );
}
