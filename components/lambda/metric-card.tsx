import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string;
  /** Change in percent. */
  change?: number;
  /** What the change is compared to. */
  period?: string;
  /** Set when a decrease is good news, for example churn. */
  lowerIsBetter?: boolean;
}

export function MetricCard({ label, value, change, period = "vs last month", lowerIsBetter, className, ...props }: MetricCardProps) {
  const up = (change ?? 0) >= 0;
  const good = up !== !!lowerIsBetter;
  const Icon = up ? ArrowUpRight01Icon : ArrowDownRight01Icon;
  return (
    <div className={cn("rounded-[10px] border border-border bg-background px-3.5 py-3", className)} {...props}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-xl font-medium tabular-nums tracking-tight text-foreground"><AnimatedCounter value={value} rollIn /></p>
      {change !== undefined && (
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <span className={cn("inline-flex items-center tabular-nums", good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
            <HugeiconsIcon icon={Icon} aria-hidden className="size-3" />
            <span className="sr-only">{up ? "Up" : "Down"} </span>
            {Math.abs(change)}%
          </span>
          {period}
        </p>
      )}
    </div>
  );
}
