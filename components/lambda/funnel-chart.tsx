"use client";

import * as React from "react";
import { ChartFrame, SERIES, compact, plotClass, useActive } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface FunnelChartProps {
  title: string;
  /** From the widest step to the narrowest. */
  steps: { label: string; value: number }[];
  format?: (value: number) => string;
  className?: string;
}

const percent = (a: number, b: number) => `${b ? Math.round((a / b) * 100) : 0}%`;

export function FunnelChart({ title, steps, format = compact, className }: FunnelChartProps) {
  const { active, setActive, bind } = useActive(steps.length, { across: 1, down: 1 });
  const first = steps[0].value;
  return (
    <ChartFrame
      title={title}
      className={className}
      table={{ head: ["", "People", "Of previous", "Of first"], rows: steps.map((s, i) => [s.label, format(s.value), i ? percent(s.value, steps[i - 1].value) : "", percent(s.value, first)]) }}
    >
      <div role="group" aria-label={`${title}, funnel. Arrow keys read each step.`} className={plotClass} {...bind}>
        <ol className="grid">
          {steps.map((step, i) => (
            <li key={step.label} onPointerEnter={() => setActive(i)} className="grid grid-cols-[104px_1fr] items-center gap-3 py-1.5">
              <span className="truncate text-muted-foreground">{step.label}</span>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  style={{ width: `calc((100% - 52px) * ${step.value / first})` }}
                  className={cn("h-5 min-w-[3px] rounded-r transition-opacity duration-150", "bg-current", SERIES[0], active !== null && active !== i && "opacity-40")}
                />
                <span className="tabular-nums">{format(step.value)}</span>
              </span>
            </li>
          ))}
        </ol>
        <p role="status" className="mt-2 h-4 text-xs text-muted-foreground">
          {active === null
            ? `${percent(steps[steps.length - 1].value, first)} go from ${steps[0].label.toLowerCase()} to ${steps[steps.length - 1].label.toLowerCase()}.`
            : active === 0
              ? `${format(first)} people start here.`
              : `${percent(steps[active].value, steps[active - 1].value)} continue from ${steps[active - 1].label.toLowerCase()}.`}
        </p>
      </div>
    </ChartFrame>
  );
}
