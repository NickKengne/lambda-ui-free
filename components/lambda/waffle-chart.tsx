"use client";

import * as React from "react";
import { ChartFrame, SERIES, plotClass, useActive } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface WaffleChartProps {
  title: string;
  /** Up to five parts of one whole. One square is 1%. */
  data: { label: string; value: number }[];
  className?: string;
}

/** Whole percents that always add up to 100. */
function percents(values: number[]) {
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const exact = values.map((v) => (v / total) * 100);
  const result = exact.map(Math.floor);
  const order = exact.map((v, i) => [v - result[i], i]).sort((a, b) => b[0] - a[0]);
  for (let left = 100 - result.reduce((a, b) => a + b, 0), i = 0; left > 0; left--, i++) result[order[i % order.length][1]]++;
  return result;
}

export function WaffleChart({ title, data, className }: WaffleChartProps) {
  const { active, setActive, bind } = useActive(data.length);
  const shares = percents(data.map((d) => d.value));
  const cells = shares.flatMap((share, i) => Array<number>(share).fill(i));

  return (
    <ChartFrame title={title} className={className} table={{ head: ["", "Share"], rows: data.map((d, i) => [d.label, `${shares[i]}%`]) }}>
      <div role="group" aria-label={`${title}. One square is 1%. Arrow keys read each part.`} className={cn(plotClass, "flex flex-wrap items-center justify-center gap-x-8 gap-y-4")} {...bind}>
        <div aria-hidden className="grid grid-cols-10">
          {cells.map((part, i) => (
            <span key={i} onPointerEnter={() => setActive(part)} className="p-px">
              <span className={cn("block size-3.5 rounded-[3px] bg-current transition-opacity duration-150", SERIES[part], active !== null && active !== part && "opacity-25")} />
            </span>
          ))}
        </div>
        <ul className="grid min-w-36 gap-0.5">
          {data.map((d, i) => (
            <li key={d.label} onPointerEnter={() => setActive(i)} className={cn("flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors", active === i && "bg-muted")}>
              <span aria-hidden className={cn("size-2 rounded-[2px] bg-current", SERIES[i])} />
              <span className="flex-1">{d.label}</span>
              <span className="tabular-nums text-muted-foreground">{shares[i]}%</span>
            </li>
          ))}
        </ul>
        <span role="status" className="sr-only">{active !== null && `${data[active].label}, ${shares[active]}%`}</span>
      </div>
    </ChartFrame>
  );
}
