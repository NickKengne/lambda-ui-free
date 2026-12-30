"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const STAR = "M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45-4.7-4.6 6.5-.95z";

export interface RatingProps {
  label: string;
  defaultValue?: number;
  max?: number;
  onValueChange?: (value: number) => void;
  /** Shows a score, decimals included, without letting people change it. */
  readOnly?: boolean;
  className?: string;
}

export function Rating({ label, defaultValue = 0, max = 5, onValueChange, readOnly, className }: RatingProps) {
  const id = React.useId();
  const [value, setValue] = React.useState(defaultValue);
  const [hover, setHover] = React.useState<number | null>(null);
  const shown = readOnly ? defaultValue : hover ?? value;

  const star = (n: number) => (
    <span aria-hidden className="relative block size-5">
      <svg viewBox="0 0 24 24" className="absolute inset-0 fill-foreground/10"><path d={STAR} /></svg>
      <svg viewBox="0 0 24 24" style={{ clipPath: `inset(0 ${100 - Math.min(1, Math.max(0, shown - n + 1)) * 100}% 0 0)` }} className="absolute inset-0 fill-amber-500"><path d={STAR} /></svg>
    </span>
  );
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  if (readOnly) {
    return <span role="img" aria-label={`${label}: ${defaultValue} out of ${max}`} className={cn("inline-flex gap-0.5", className)}>{stars.map((n) => <React.Fragment key={n}>{star(n)}</React.Fragment>)}</span>;
  }
  return (
    <fieldset onPointerLeave={() => setHover(null)} className={cn("inline-flex", className)}>
      <legend className="sr-only">{label}</legend>
      {stars.map((n) => (
        <label key={n} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)} className="cursor-pointer rounded-md p-1 transition-transform duration-100 active:scale-90 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40 motion-reduce:transform-none">
          <input
            type="radio"
            name={id}
            value={n}
            checked={value === n}
            onChange={() => {
              setValue(n);
              onValueChange?.(n);
            }}
            className="sr-only"
          />
          <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
          {star(n)}
        </label>
      ))}
    </fieldset>
  );
}
