"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface AnimatedCounterProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** A number, or a short text that is already formatted, such as "$1.2k" or "3 of 5". */
  value: number | string;
  /** Used when the value is a number. */
  format?: Intl.NumberFormatOptions;
  /** Also roll from zero the first time it is on screen. */
  rollIn?: boolean;
}

/** Each digit rolls to its new value. The rest of the text stays still. */
export function AnimatedCounter({ value, format, rollIn = false, className, ...props }: AnimatedCounterProps) {
  const root = React.useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = React.useState(!rollIn);
  const text = typeof value === "number" ? value.toLocaleString("en-US", format) : value;
  const parts = text.match(/\d|\D+/g) ?? [];

  React.useEffect(() => {
    if (seen || !root.current) return;
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    watch.observe(root.current);
    return () => watch.disconnect();
  }, [seen]);

  return (
    <span ref={root} className={cn("relative inline-flex tabular-nums", className)} {...props}>
      <span className="sr-only">{text}</span>
      {parts.map((part, i) => {
        // Keys count from the right, so units stay units when the number gets longer
        const key = parts.length - i;
        if (!/\d/.test(part)) return <span key={key} aria-hidden className="whitespace-pre leading-[calc(1em+4px)]">{part}</span>;
        // A height in whole pixels keeps the digits on the same line as the text around them
        return (
          <span key={key} aria-hidden className="inline-block h-[calc(1em+4px)] select-none overflow-hidden leading-[calc(1em+4px)]">
            <span
              className="block transition-transform duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
              style={{ transform: `translateY(${seen ? -Number(part) * 10 : 0}%)` }}
            >
              {Array.from({ length: 10 }, (_, n) => <span key={n} className="block h-[calc(1em+4px)]">{n}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
