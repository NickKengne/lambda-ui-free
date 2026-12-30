"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface NumberFieldProps {
  label: string;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
  className?: string;
}

export function NumberField({ label, defaultValue = 0, min = -Infinity, max = Infinity, step = 1, onValueChange, className }: NumberFieldProps) {
  const id = React.useId();
  const [value, setValue] = React.useState(defaultValue);
  const [text, setText] = React.useState(String(defaultValue));

  function commit(next: number) {
    const safe = Number.isFinite(next) ? Math.min(max, Math.max(min, next)) : value;
    setValue(safe);
    setText(String(safe));
    if (safe !== value) onValueChange?.(safe);
  }

  const button =
    "grid w-8 shrink-0 place-items-center text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted disabled:opacity-30";

  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className="flex h-8 w-32 overflow-hidden rounded-lg border border-border bg-background transition-colors focus-within:border-foreground/40">
        <button type="button" tabIndex={-1} aria-label="Decrease" disabled={value <= min} onClick={() => commit(value - step)} className={button}>
          <HugeiconsIcon icon={MinusSignIcon} aria-hidden className="size-3.5" />
        </button>
        <input
          id={id}
          role="spinbutton"
          inputMode="numeric"
          aria-valuenow={value}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => commit(text.trim() ? Number(text) : NaN)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(text.trim() ? Number(text) : NaN);
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            commit(value + (e.key === "ArrowUp" ? step : -step) * (e.shiftKey ? 10 : 1));
          }}
          className="w-full min-w-0 border-x border-border bg-transparent text-center text-base tabular-nums text-foreground outline-none md:text-[13px]"
        />
        <button type="button" tabIndex={-1} aria-label="Increase" disabled={value >= max} onClick={() => commit(value + step)} className={button}>
          <HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
