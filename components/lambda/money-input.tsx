"use client";

import * as React from "react";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface MoneyInputProps {
  label: string;
  defaultValue?: number;
  /** ISO code. The symbol and the decimals follow it. */
  currency?: string;
  onValueChange?: (value: number | null) => void;
  className?: string;
}

/** Keeps digits and one decimal point, and groups thousands. */
function format(text: string, decimals: number) {
  const [whole, ...rest] = text.replace(/[^\d.]/g, "").split(".");
  const grouped = whole.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+$)/g, ",");
  return decimals && rest.length ? `${grouped || "0"}.${rest.join("").slice(0, decimals)}` : grouped;
}

export function MoneyInput({ label, defaultValue, currency = "USD", onValueChange, className }: MoneyInputProps) {
  const id = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const caret = React.useRef<number | null>(null);
  const { symbol, decimals } = React.useMemo(() => {
    const f = new Intl.NumberFormat("en-US", { style: "currency", currency });
    return { symbol: f.formatToParts(0).find((p) => p.type === "currency")!.value, decimals: f.resolvedOptions().maximumFractionDigits ?? 2 };
  }, [currency]);
  const [text, setText] = React.useState(() => (defaultValue === undefined ? "" : format(String(defaultValue), decimals)));

  // The commas move, the caret stays after the same digit
  React.useEffect(() => {
    if (caret.current === null) return;
    let seen = 0;
    let at = 0;
    while (at < text.length && seen < caret.current) if (text[at++] !== ",") seen++;
    input.current?.setSelectionRange(at, at);
    caret.current = null;
  }, [text]);

  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className={cn(fieldClass, "flex h-8 items-center gap-1.5 focus-within:border-foreground/40")}>
        <span aria-hidden className="text-muted-foreground">{symbol}</span>
        <input
          ref={input}
          id={id}
          inputMode="decimal"
          placeholder={decimals ? `0.${"0".repeat(decimals)}` : "0"}
          value={text}
          onChange={(e) => {
            const next = format(e.target.value, decimals);
            caret.current = e.target.value.slice(0, e.target.selectionStart ?? 0).replace(/[^\d.]/g, "").length;
            setText(next);
            onValueChange?.(next ? Number(next.replace(/,/g, "")) : null);
          }}
          aria-describedby={`${id}-currency`}
          className="w-full min-w-0 bg-transparent tabular-nums outline-none placeholder:text-muted-foreground/60"
        />
        <span id={`${id}-currency`} className="text-xs text-muted-foreground">{currency}</span>
      </div>
    </div>
  );
}
