"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { compact } from "@/components/lambda/chart-kit";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface BudgetLine { id: string; label: string; budget: number; actual: number; note?: string }

export interface BudgetVarianceProps { title: string; period: string; lines: BudgetLine[]; format?: (value: number) => string; /** Under this share, a difference is normal. */ tolerance?: number; className?: string }

export function BudgetVariance({ title, period, lines, format = compact, tolerance = 0.05, className }: BudgetVarianceProps) {
  const [sort, setSort] = React.useState("size");
  const gap = (l: BudgetLine) => l.actual - l.budget;
  const peak = Math.max(...lines.map((l) => Math.abs(gap(l))), 1);
  const sorted = sort === "size" ? [...lines].sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))) : lines;
  const all = { id: "", label: "Total", budget: lines.reduce((n, l) => n + l.budget, 0), actual: lines.reduce((n, l) => n + l.actual, 0) };
  const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${format(Math.abs(n))}`;
  const tone = (l: BudgetLine) => (Math.abs(gap(l)) <= l.budget * tolerance ? "text-muted-foreground" : gap(l) > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400");
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border py-2.5 pl-4 pr-2.5"><div><h3 className="font-medium">{title}</h3><p className="text-xs text-muted-foreground">{period}</p></div><SegmentedControl aria-label="Order" value={sort} onValueChange={setSort} options={[{ value: "size", label: "Biggest gap" }, { value: "plan", label: "As planned" }]} /></header>
      <table className="w-full tabular-nums">
        <thead><tr className="text-xs text-muted-foreground"><th scope="col" className="px-4 py-2 text-left font-normal">Line</th><th scope="col" className="hidden text-right font-normal sm:table-cell">Budget</th><th scope="col" className="px-3 text-right font-normal">Spent</th><th scope="col" className="w-[38%] pr-4 text-right font-normal">Difference</th></tr></thead>
        <tbody>
          {sorted.map((l) => (
            <tr key={l.id} className="border-t border-border/60">
              <th scope="row" className="px-4 py-2.5 text-left font-normal">{l.label}{l.note && <span className="block text-xs text-muted-foreground">{l.note}</span>}</th><td className="hidden text-right text-muted-foreground sm:table-cell">{format(l.budget)}</td><td className="px-3 text-right">{format(l.actual)}</td>
              <td className="pr-4"><span className="flex items-center gap-3"><span aria-hidden className="relative h-4 flex-1"><span className="absolute inset-y-0 left-1/2 w-px bg-border" /><span className={cn("absolute inset-y-1 rounded-[2px]", gap(l) > 0 ? "left-1/2" : "right-1/2", Math.abs(gap(l)) <= l.budget * tolerance ? "bg-foreground/25" : gap(l) > 0 ? "bg-red-500" : "bg-emerald-600 dark:bg-emerald-500")} style={{ width: `${(Math.abs(gap(l)) / peak) * 50}%` }} /></span><span className={cn("w-16 text-right", tone(l))}>{signed(gap(l))}</span></span></td>
            </tr>
          ))}
          <tr className="border-t border-border font-medium"><th scope="row" className="px-4 py-3 text-left font-medium">Total</th><td className="hidden text-right sm:table-cell"><AnimatedCounter value={format(all.budget)} /></td><td className="px-3 text-right"><AnimatedCounter value={format(all.actual)} rollIn /></td><td className={cn("pr-4 text-right", tone(all))}>{signed(gap(all))} <span className="font-normal">({Math.round((Math.abs(gap(all)) / all.budget) * 100)}% {gap(all) > 0 ? "over" : "under"})</span></td></tr>
        </tbody>
      </table>
    </section>
  );
}
