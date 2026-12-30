"use client";

import * as React from "react";
import { ChartFrame, SERIES, compact, plotClass, useActive } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface DonutChartProps {
  title: string;
  /** Two to five parts of one whole. */
  data: { label: string; value: number }[];
  /** Under the total in the middle. */
  unit: string;
  format?: (value: number) => string;
  className?: string;
}

const R = 70;
const HOLE = 54;
const point = (radius: number, angle: number) => `${80 + radius * Math.sin(angle)},${80 - radius * Math.cos(angle)}`;

export function DonutChart({ title, data, unit, format = compact, className }: DonutChartProps) {
  const { active, setActive, bind } = useActive(data.length);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const share = (value: number) => `${Math.round((value / total) * 100)}%`;
  let angle = 0;

  return (
    <ChartFrame title={title} className={className} table={{ head: ["", unit, "Share"], rows: data.map((d) => [d.label, format(d.value), share(d.value)]) }}>
      <div role="group" aria-label={`${title}, donut chart. Arrow keys read each part.`} className={cn(plotClass, "flex flex-wrap items-center justify-center gap-x-8 gap-y-4")} {...bind}>
        <div className="relative size-40 shrink-0">
          <svg aria-hidden viewBox="0 0 160 160" className="size-full">
            {data.map((d, i) => {
              const from = angle;
              angle += (d.value / total) * Math.PI * 2;
              const [a, b] = [from + 1 / R, angle - 1 / R];
              const [c, e] = [from + 1 / HOLE, angle - 1 / HOLE];
              if (b <= a) return null;
              const large = b - a > Math.PI ? 1 : 0;
              return (
                <path
                  key={d.label}
                  d={`M${point(R, a)}A${R},${R} 0 ${large} 1 ${point(R, b)}L${point(HOLE, e)}A${HOLE},${HOLE} 0 ${large} 0 ${point(HOLE, c)}Z`}
                  fill="currentColor"
                  opacity={active === null || active === i ? 1 : 0.3}
                  onPointerEnter={() => setActive(i)}
                  className={cn("transition-opacity duration-150", SERIES[i])}
                />
              );
            })}
          </svg>
          <div role="status" className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="text-xl font-medium tracking-tight">{format(active === null ? total : data[active].value)}</span>
            <span className="max-w-[84px] truncate text-xs text-muted-foreground">{active === null ? unit : data[active].label}</span>
          </div>
        </div>
        <ul className="grid min-w-36 gap-0.5">
          {data.map((d, i) => (
            <li key={d.label} onPointerEnter={() => setActive(i)} className={cn("flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors", active === i && "bg-muted")}>
              <span aria-hidden className={cn("size-2 rounded-[2px] bg-current", SERIES[i])} />
              <span className="flex-1">{d.label}</span>
              <span className="tabular-nums text-muted-foreground">{share(d.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  );
}
