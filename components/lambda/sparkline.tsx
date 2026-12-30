"use client";

import * as React from "react";
import { SERIES } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, "values"> {
  values: number[];
  /** Say the trend in words, for example "Up 12% in 30 days". */
  label: string;
}

/** The shape of a trend, small enough for a table row. Put the exact number next to it. */
export function Sparkline({ values, label, className, ...props }: SparklineProps) {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  const points = values.map((v, i) => [4 + (i / Math.max(1, values.length - 1)) * 88, 20 - ((v - min) / (max - min || 1)) * 16].map((n) => Math.round(n * 100) / 100));
  const [x, y] = points[points.length - 1];
  return (
    <svg role="img" aria-label={label} viewBox="0 0 96 24" className={cn("h-6 w-24 shrink-0", SERIES[0], className)} {...props}>
      <polyline points={points.join(" ")} fill="none" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" className="stroke-muted-foreground/60" />
      <circle cx={x} cy={y} r={3} fill="currentColor" />
    </svg>
  );
}
