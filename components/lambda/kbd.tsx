import * as React from "react";
import { cn } from "@/lib/utils";

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** One entry per key. */
  keys: string[];
}

export function Kbd({ keys, className, ...props }: KbdProps) {
  return (
    <kbd className={cn("inline-flex gap-0.5 font-sans", className)} {...props}>
      {keys.map((key) => (
        <kbd
          key={key}
          className="grid h-5 min-w-5 place-items-center rounded border border-border bg-background px-1 font-sans text-[11px] text-muted-foreground"
        >
          {key}
        </kbd>
      ))}
    </kbd>
  );
}
