"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { compact } from "@/components/lambda/chart-kit";
import { LineChart } from "@/components/lambda/line-chart";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

export interface ExplorerMetric { id: string; label: string; values: number[]; format?: (value: number) => string; /** Splits by dimension, for example Country. One value per point, like values. */ by: Record<string, { label: string; values: number[]; logo?: React.ReactNode }[]> }

export interface MetricExplorerProps { metrics: ExplorerMetric[]; labels: string[]; className?: string }

export function MetricExplorer({ metrics, labels, className }: MetricExplorerProps) {
  const [id, setId] = React.useState(metrics[0].id);
  const metric = metrics.find((m) => m.id === id)!;
  const dimensions = Object.keys(metric.by);
  const [by, setBy] = React.useState(dimensions[0]);
  const [days, setDays] = React.useState(labels.length);
  const f = metric.format ?? compact;
  const dimension = metric.by[by] ? by : dimensions[0];
  const rows = metric.by[dimension].map((r) => ({ ...r, value: r.values.slice(-days).reduce((a, b) => a + b, 0) })).sort((a, b) => b.value - a.value);
  const all = rows.reduce((n, r) => n + r.value, 0) || 1;
  const ranges = [7, 14, 30].filter((d) => d <= labels.length);
  return (
    <section aria-label="Explore" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex flex-wrap items-center gap-2 border-b border-border p-2.5">
        <Select aria-label="Metric" value={id} onValueChange={setId} options={metrics.map((m) => ({ value: m.id, label: m.label }))} className="w-44" />
        <span className="text-muted-foreground">by</span>
        <Select aria-label="Split by" value={dimension} onValueChange={setBy} options={dimensions.map((d) => ({ value: d, label: d }))} className="w-36" />
        {ranges.length > 1 && <SegmentedControl className="ml-auto" aria-label="Period" value={String(days)} onValueChange={(v) => setDays(Number(v))} options={ranges.map((d) => ({ value: String(d), label: `${d}d` }))} />}
      </header>
      <div className="p-4"><LineChart key={id} title={metric.label} labels={labels.slice(-days)} format={f} series={[{ name: metric.label, values: metric.values.slice(-days) }]} height={200} /></div>
      <table className="w-full border-t border-border">
        <thead><tr className="text-xs text-muted-foreground"><th scope="col" className="px-4 pb-1 pt-3 text-left font-normal">{dimension}</th><th scope="col" className="pb-1 pt-3 text-right font-normal">{metric.label}</th><th scope="col" className="w-20 px-4 pb-1 pt-3 text-right font-normal">Share</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="px-2 py-0.5 text-left font-normal"><span className="relative flex h-8 items-center gap-2 px-2"><span aria-hidden className="absolute inset-y-0.5 left-0 rounded-md bg-foreground/[.06] transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(r.value / rows[0].value) * 100}%` }} />{r.logo && <span aria-hidden className="relative grid size-4 place-items-center [&>*]:size-full">{r.logo}</span>}<span className="relative truncate">{r.label}</span></span></th>
              <td className="text-right tabular-nums"><AnimatedCounter value={f(r.value)} /></td><td className="px-4 text-right tabular-nums text-muted-foreground"><AnimatedCounter value={`${Math.round((r.value / all) * 100)}%`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
