"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { cn } from "@/lib/utils";

export interface Goal { id: string; title: string; owner: string; start: number; current: number; target: number; format?: (value: number) => string }

export interface GoalTrackerProps {
  period: string;
  /** How much of the period is over, from 0 to 1. */
  elapsed: number;
  goals: Goal[];
  onOpen?: (id: string) => void;
  className?: string;
}

const progress = (g: Goal) => Math.max(0, Math.min(1, (g.current - g.start) / (g.target - g.start || 1)));

/** Judged against time: 40% done is good in week 3, and late in week 10. */
const state = (g: Goal, elapsed: number) => {
  const p = progress(g);
  if (p >= 1) return { label: "Reached", bar: "bg-emerald-600 dark:bg-emerald-500" };
  if (p >= elapsed * 0.9) return { label: "On track", bar: "bg-emerald-600 dark:bg-emerald-500" };
  if (p >= elapsed * 0.6) return { label: "At risk", bar: "bg-amber-500" };
  return { label: "Behind", bar: "bg-red-500" };
};

export function GoalTracker({ period, elapsed, goals, onOpen, className }: GoalTrackerProps) {
  const good = goals.filter((g) => progress(g) >= elapsed * 0.9).length;
  return (
    <section aria-label="Goals" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-baseline justify-between gap-3 px-4 py-3.5"><h3 className="font-medium">{period}</h3><p className="text-xs text-muted-foreground">{good} of {goals.length} on track</p></header>
      <ul className="divide-y divide-border border-t border-border">
        {goals.map((g) => {
          const s = state(g, elapsed);
          const f = g.format ?? ((n: number) => n.toLocaleString("en-US"));
          return (
            <li key={g.id}>
              <button type="button" onClick={() => onOpen?.(g.id)} className="block w-full px-4 py-3 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset">
                <span className="flex items-center gap-2.5"><Avatar name={g.owner} size="xs" /><span className="min-w-0 flex-1 truncate">{g.title}</span><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span aria-hidden className={cn("size-1.5 rounded-full", s.bar)} />{s.label}</span></span>
                <span className="mt-2.5 flex items-center gap-3">
                  <span aria-hidden className="relative h-1.5 flex-1 rounded-full bg-foreground/10"><span className={cn("absolute inset-y-0 left-0 rounded-full", s.bar)} style={{ width: `${progress(g) * 100}%` }} /><span title="Where it should be today" className="absolute -inset-y-1 w-px bg-foreground/50" style={{ left: `${elapsed * 100}%` }} /></span>
                  <span className="w-28 text-right text-xs tabular-nums"><AnimatedCounter value={f(g.current)} rollIn /> <span className="text-muted-foreground">of {f(g.target)}</span></span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center gap-2 border-t border-border px-4 py-2.5 text-xs text-muted-foreground"><span aria-hidden className="h-3 w-px bg-foreground/50" />Where each goal should be today, {Math.round(elapsed * 100)}% into the period</p>
    </section>
  );
}
