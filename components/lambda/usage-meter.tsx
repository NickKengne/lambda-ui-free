import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface UsageMeterProps {
  label: string;
  used: number;
  limit: number;
  /** Written after the limit, for example "GB". */
  unit?: string;
  className?: string;
}

/** Turns amber at 80% and red at 95%. */
export function UsageMeter({ label, used, limit, unit, className }: UsageMeterProps) {
  const ratio = Math.min(1, used / limit);
  const text = `${used.toLocaleString("en-US")} of ${limit.toLocaleString("en-US")}${unit ? ` ${unit}` : ""}`;
  return (
    <div className={cn("grid w-full gap-2 text-[13px]", className)}>
      <div className="flex justify-between gap-4">
        <span className="text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground"><AnimatedCounter value={text} /></span>
      </div>
      <div role="meter" aria-label={label} aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} aria-valuetext={text} className="h-1 overflow-hidden rounded-full bg-foreground/10">
        <div
          className={cn("h-full rounded-full", ratio >= 0.95 ? "bg-red-500" : ratio >= 0.8 ? "bg-amber-500" : "bg-foreground")}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
