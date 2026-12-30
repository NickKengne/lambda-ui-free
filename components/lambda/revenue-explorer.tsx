"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { compact } from "@/components/lambda/chart-kit";
import { LineChart } from "@/components/lambda/line-chart";
import { cn } from "@/lib/utils";

import * as SliderPrimitive from "@radix-ui/react-slider";

export interface RevenueExplorerProps { title: string; labels: string[]; values: number[]; /** What one value covers. */ unit?: "day" | "week" | "month"; format?: (value: number) => string; /** First window, as indexes. */ defaultRange?: [number, number]; className?: string }

export function RevenueExplorer({ title, labels, values, unit = "month", format = compact, defaultRange, className }: RevenueExplorerProps) {
  const last = values.length - 1;
  const [range, setRange] = React.useState<[number, number]>(defaultRange ?? [0, last]);
  const [from, to] = range;
  const shown = values.slice(from, to + 1);
  const total = shown.reduce((a, b) => a + b, 0);
  const growth = shown[0] ? ((shown[shown.length - 1] - shown[0]) / shown[0]) * 100 : 0;
  const best = shown.indexOf(Math.max(...shown));
  const high = Math.max(...values);
  const path = values.map((v, i) => `${i ? "L" : "M"}${(i / last) * 100},${38 - (v / high) * 34}`).join("");
  const stats = [["Total", format(total)], [{ day: "Daily average", week: "Weekly average", month: "Monthly average" }[unit], format(total / shown.length)], ["Growth", `${growth >= 0 ? "+" : "−"}${Math.abs(growth).toFixed(0)}%`], [`Best ${unit}`, labels[from + best]]];
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <dl className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="bg-background px-4 py-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-0.5 text-base font-medium tabular-nums">{k === `Best ${unit}` ? v : <AnimatedCounter value={v} rollIn />}</dd></div>)}</dl>
      <div className="p-4 pb-3"><LineChart title={title} labels={labels.slice(from, to + 1)} format={format} series={[{ name: title, values: shown }]} /></div>
      <div className="px-4 pb-4">
        <SliderPrimitive.Root value={range} min={0} max={last} step={1} minStepsBetweenThumbs={2} onValueChange={(v) => setRange([v[0], v[1]])} className="relative flex h-10 touch-none select-none items-center">
          <SliderPrimitive.Track className="relative size-full overflow-hidden rounded-md bg-muted">
            <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d={`${path}L100,40L0,40Z`} className="fill-foreground/10" /><path d={path} fill="none" vectorEffect="non-scaling-stroke" className="stroke-foreground/50" /></svg>
            <SliderPrimitive.Range className="absolute h-full border-y border-foreground/40 bg-foreground/[.07]" />
          </SliderPrimitive.Track>
          {[`First ${unit}`, `Last ${unit}`].map((name, i) => <SliderPrimitive.Thumb key={name} aria-label={name} aria-valuetext={labels[range[i]]} className="block h-10 w-2 cursor-ew-resize rounded-sm bg-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background" />)}
        </SliderPrimitive.Root>
        <p className="mt-1.5 flex justify-between text-xs text-muted-foreground"><span>{labels[from]}</span><span>{labels[to]}</span></p>
      </div>
    </section>
  );
}
