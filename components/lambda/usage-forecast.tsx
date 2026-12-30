"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { AXIS, ChartTooltip, SERIES, compact, plotClass, useActive, useWidth } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface UsageForecastProps { title: string; unit: string; /** Used so far, day by day, added up. */ used: number[]; /** Days in the period. */ days: number; limit: number; /** Turns a day number, from 0, into a date. */ dayLabel: (day: number) => string; action?: { label: string; onSelect: () => void }; className?: string }

export function UsageForecast({ title, unit, used, days, limit, dayLabel, action, className }: UsageForecastProps) {
  const [ref, width] = useWidth();
  const { active, setActive, bind } = useActive(days);
  const now = used.length - 1;
  // Pace of the last seven days: closer to today than the average since day one
  const back = Math.min(7, now);
  const pace = back ? (used[now] - used[now - back]) / back : used[now];
  const at = (d: number) => (d <= now ? used[d] : used[now] + pace * (d - now));
  const end = at(days - 1);
  const hit = pace > 0 && end > limit ? Math.ceil(now + (limit - used[now]) / pace) : null;
  const top = Math.max(limit, end) * 1.08;
  const H = 180;
  const x = (d: number) => (d / (days - 1)) * width;
  const y = (v: number) => H - (v / top) * (H - 12);
  const line = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${i ? "L" : "M"}${x(from + i)},${y(at(from + i))}`).join("");
  const over = used[now] >= limit;
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="p-4 pb-3"><h3 className="text-muted-foreground">{title}</h3><p className="mt-1 text-lg font-medium tracking-tight"><span className="tabular-nums"><AnimatedCounter value={compact(used[now])} rollIn /></span> <span className="text-[13px] font-normal text-muted-foreground">of {compact(limit)} {unit}</span></p></header>
      <div ref={ref} role="group" aria-label={`${title}. Arrow keys read each day.`} className={cn(plotClass, "mx-4")} onPointerMove={(e) => setActive(Math.max(0, Math.min(days - 1, Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left) / width) * (days - 1)))))} {...bind}>
        <svg aria-hidden width="100%" height={H + 22} className={cn("block overflow-visible", SERIES[0])}>
          <line x1={0} x2={width} y1={H} y2={H} className="stroke-border" />
          <line x1={0} x2={width} y1={y(limit)} y2={y(limit)} strokeDasharray="4 4" className="stroke-red-500/70" /><text x={0} y={y(limit) - 6} className="fill-red-600 text-[11px] dark:fill-red-400">Limit</text>
          <path d={`${line(0, now)}L${x(now)},${H}L0,${H}Z`} fill="currentColor" opacity={0.1} />
          <path d={line(0, now)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" /><path d={line(now, days - 1)} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="3 5" strokeLinecap="round" opacity={0.7} />
          {active !== null && <line x1={x(active)} x2={x(active)} y1={0} y2={H} className="stroke-muted-foreground/50" />}
          <circle cx={x(active ?? now)} cy={y(at(active ?? now))} r={4} fill="currentColor" strokeWidth={2} className="stroke-background" />
          <text x={0} y={H + 17} className={AXIS}>{dayLabel(0)}</text><text x={x(now)} y={H + 17} textAnchor="middle" className="fill-foreground text-[11px]">Today</text><text x={width} y={H + 17} textAnchor="end" className={AXIS}>{dayLabel(days - 1)}</text>
        </svg>
        {active !== null && <ChartTooltip x={x(active)} width={width} title={dayLabel(active)} rows={[{ label: active > now ? "expected" : unit, value: compact(Math.round(at(active))) }]} />}
      </div>
      <footer className="mt-3 flex items-center justify-between gap-4 border-t border-border p-3 pl-4"><p className="flex items-center gap-2"><span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", over ? "bg-red-500" : hit !== null ? "bg-amber-500" : "bg-emerald-500")} />{over ? "The limit is reached." : hit !== null ? `At this pace, you reach the limit on ${dayLabel(Math.min(hit, days - 1))}.` : `At this pace, you end at ${Math.round((end / limit) * 100)}% of the limit.`}</p>{action && (over || hit !== null) && <Button size="sm" onClick={action.onSelect}>{action.label}</Button>}</footer>
    </section>
  );
}
