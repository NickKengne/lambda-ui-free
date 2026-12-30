"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface ProgressProps {
  /** 0 to 100. Leave empty when the duration is unknown. */
  value?: number;
  label: string;
  className?: string;
}

export function Progress({ value, label, className }: ProgressProps) {
  const known = value !== undefined;
  const clamped = known ? Math.min(100, Math.max(0, value)) : null;

  return (
    <div className={cn("grid w-full gap-2", className)}>
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-medium text-foreground">{label}</span>
        {known && <span className="tabular-nums text-muted-foreground"><AnimatedCounter value={`${Math.round(clamped!)}%`} /></span>}
      </div>
      <ProgressPrimitive.Root
        value={clamped}
        aria-label={label}
        className="relative h-1 overflow-hidden rounded-full bg-foreground/10"
      >
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full w-full rounded-full bg-foreground transition-transform duration-500 ease-out motion-reduce:transition-none",
            !known && "animate-pulse"
          )}
          style={{ transform: known ? `translateX(-${100 - clamped!}%)` : undefined }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}
