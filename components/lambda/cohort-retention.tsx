"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface CohortRetentionProps { title: string; unit?: string; cohorts: { label: string; size: number; /** People still there, period by period. The first one is everybody. */ active: number[] }[]; className?: string }

export function CohortRetention({ title, unit = "Month", cohorts, className }: CohortRetentionProps) {
  const [mode, setMode] = React.useState("share");
  const [spot, setSpot] = React.useState<[number, number] | null>(null);
  const span = Math.max(...cohorts.map((c) => c.active.length));
  // Weighted by size, on the cohorts old enough to count
  const average = Array.from({ length: span }, (_, p) => { const old = cohorts.filter((c) => c.active[p] !== undefined); return old.reduce((n, c) => n + c.active[p], 0) / old.reduce((n, c) => n + c.size, 0); });
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 py-2.5 pl-4 pr-2.5"><h3 className="font-medium">{title}</h3><SegmentedControl aria-label="Show" value={mode} onValueChange={setMode} options={[{ value: "share", label: "%" }, { value: "count", label: "People" }]} /></header>
      <div className="overflow-x-auto border-t border-border p-2.5" onMouseLeave={() => setSpot(null)}>
        <table className="w-full min-w-[520px] table-fixed border-separate border-spacing-0.5 text-xs tabular-nums">
          <thead><tr className="text-muted-foreground"><th scope="col" className="w-20 px-1.5 py-1 text-left font-normal">Joined</th><th scope="col" className="w-14 px-1.5 text-right font-normal">Size</th>{average.map((_, p) => <th key={p} scope="col" className={cn("py-1 font-normal transition-colors", spot?.[1] === p && "text-foreground")}><span className="sr-only">{unit} </span>{p}</th>)}</tr></thead>
          <tbody>
            {cohorts.map((c, r) => (
              <tr key={c.label}>
                <th scope="row" className={cn("px-1.5 text-left font-normal", spot?.[0] === r ? "text-foreground" : "text-muted-foreground")}>{c.label}</th><td className="px-1.5 text-right text-muted-foreground">{c.size.toLocaleString("en-US")}</td>
                {average.map((_, p) => {
                  const n = c.active[p];
                  if (n === undefined) return <td key={p} />;
                  const share = n / c.size;
                  return <td key={p} onMouseEnter={() => setSpot([r, p])} title={`${c.label}, ${unit.toLowerCase()} ${p}: ${n.toLocaleString("en-US")} of ${c.size.toLocaleString("en-US")} (${pct(share)})`} className={cn("relative h-8 rounded text-center", share > 0.55 ? "text-white" : "text-foreground", spot?.[0] === r && spot[1] === p && "ring-1 ring-foreground")}><span aria-hidden className="absolute inset-0 rounded bg-[#5b63d3]" style={{ opacity: share > 0.55 ? 0.75 + share * 0.25 : 0.06 + share * 0.7 }} /><span className="relative"><AnimatedCounter value={mode === "share" ? pct(share) : n.toLocaleString("en-US")} /></span></td>;
                })}
              </tr>
            ))}
            <tr><th scope="row" className="px-1.5 pt-1 text-left font-medium">Average</th><td />{average.map((a, p) => <td key={p} className="pt-1 text-center font-medium">{pct(a)}</td>)}</tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
