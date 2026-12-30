"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface StatsBandProps { title?: string; stats: { value: number; format?: Intl.NumberFormatOptions; label: string; source?: string }[]; className?: string }

export function StatsBand({ title, stats, className }: StatsBandProps) {
  return (
    <section className={cn("w-full text-foreground", className)}>
      {title && <h2 className="mb-8 max-w-[24ch] text-balance text-2xl font-medium tracking-[-0.02em] sm:text-3xl">{title}</h2>}
      <dl className="grid grid-cols-2 gap-y-8 border-t border-border pt-6 md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
        {stats.map((s) => <div key={s.label} className="flex flex-col-reverse justify-end pr-6"><dt className="mt-1.5 text-[13px] leading-snug text-muted-foreground">{s.label}{s.source && <span className="mt-0.5 block text-xs opacity-70">{s.source}</span>}</dt><dd className="text-3xl font-medium tabular-nums tracking-[-0.03em] sm:text-4xl"><AnimatedCounter value={s.value} format={s.format} rollIn /></dd></div>)}
      </dl>
    </section>
  );
}
