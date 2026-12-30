"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { compact } from "@/components/lambda/chart-kit";
import { LineChart } from "@/components/lambda/line-chart";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface Kpi { id: string; label: string; /** Same length as labels. */ values: number[]; previous: number[]; /** Add the days, or take the last one. */ total?: "sum" | "last"; format?: (value: number) => string; lowerIsBetter?: boolean }

export interface KpiOverviewProps { title: string; period: string; labels: string[]; kpis: Kpi[]; className?: string }

export function KpiOverview({ title, period, labels, kpis, className }: KpiOverviewProps) {
  const [at, setAt] = React.useState(kpis[0].id);
  const [compare, setCompare] = React.useState(true);
  const kpi = kpis.find((k) => k.id === at)!;
  const sum = (k: Kpi, v: number[]) => (k.total === "last" ? v[v.length - 1] : v.reduce((a, b) => a + b, 0));
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 px-4 py-3"><div><h3 className="font-medium">{title}</h3><p className="text-xs text-muted-foreground">{period}</p></div><button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)} className="h-7 rounded-md border border-border px-2.5 text-xs hover:bg-muted aria-pressed:border-foreground/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/40">Compare</button></header>
      <div role="group" aria-label="Metric" className="relative grid grid-cols-2 gap-px border-y border-border bg-border sm:grid-cols-4">
        {kpis.map((k) => {
          const now = sum(k, k.values);
          const before = sum(k, k.previous);
          const change = before ? ((now - before) / before) * 100 : 0;
          const good = change >= 0 !== !!k.lowerIsBetter;
          return (
            <button key={k.id} type="button" aria-pressed={k.id === at} onClick={() => setAt(k.id)} className="relative bg-background px-4 py-3 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset">
              <span className="block truncate text-muted-foreground">{k.label}</span>
              <span className="mt-1 block text-lg font-medium tabular-nums tracking-tight"><AnimatedCounter value={(k.format ?? compact)(now)} rollIn /></span>
              <span className={cn("flex items-center gap-0.5 text-xs tabular-nums", Math.abs(change) < 0.05 ? "text-muted-foreground" : good ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}><HugeiconsIcon icon={change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" /><span className="sr-only">{change >= 0 ? "Up" : "Down"}</span><AnimatedCounter value={`${Math.abs(change).toFixed(1)}%`} /></span>
            </button>
          );
        })}
        <SlidingHighlight className="after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-foreground" />
      </div>
      <div className="p-4"><LineChart title={kpi.label} labels={labels} format={kpi.format} series={[{ name: "This period", values: kpi.values }, ...(compare ? [{ name: "Period before", values: kpi.previous }] : [])]} /></div>
    </section>
  );
}
