"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { Checkbox } from "@/components/lambda/checkbox";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PlanComparisonProps { plans: { id: string; name: string; price: string; action: string; featured?: boolean }[]; /** One value per plan, in the same order. */ groups: { label: string; rows: { label: string; hint?: string; values: (string | boolean)[] }[] }[]; onChoose: (id: string) => void; className?: string }

export function PlanComparison({ plans, groups, onChoose, className }: PlanComparisonProps) {
  const [only, setOnly] = React.useState(false);
  const [at, setAt] = React.useState(Math.max(0, plans.findIndex((p) => p.featured)));
  const shown = groups.map((g) => ({ ...g, rows: g.rows.filter((r) => !only || new Set(r.values).size > 1) })).filter((g) => g.rows.length);
  // On a phone, one plan at a time
  const col = (i: number) => (i === at ? "" : "max-sm:hidden");
  return (
    <section aria-label="Compare plans" className={cn("w-full rounded-xl border border-border bg-background p-4 text-[13px] text-foreground", className)}>
      <div className="mb-3 flex items-center justify-between gap-3"><div className="relative flex gap-1 sm:hidden"><SlidingHighlight className="rounded-lg bg-foreground/[.07]" />{plans.map((p, i) => <button key={p.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="relative h-8 rounded-lg px-2.5 text-muted-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{p.name}</button>)}</div><Checkbox label="Only differences" checked={only} onCheckedChange={(v) => setOnly(v === true)} /></div>
      <table className="w-full table-fixed border-separate border-spacing-0">
        <caption className="sr-only">What each plan includes</caption>
        <thead><tr><td className="w-[40%] border-b border-border bg-background sm:w-[34%]" />{plans.map((p, i) => <th key={p.id} scope="col" className={cn("sticky top-0 z-10 border-b border-border bg-background px-3 pb-3 pt-2 text-left font-normal", col(i))}><span className="block font-medium">{p.name}</span><span className="block text-xs text-muted-foreground">{p.price}</span><Button size="sm" variant={p.featured ? "primary" : "secondary"} className="mt-2.5" aria-label={`${p.action}, ${p.name}`} onClick={() => onChoose(p.id)}>{p.action}</Button></th>)}</tr></thead>
        {shown.map((g) => (
          <tbody key={g.label}>
            <tr><th scope="rowgroup" className="pb-2 pt-6 text-left font-medium">{g.label}</th>{plans.map((p, i) => <td key={p.id} className={col(i)} />)}</tr>
            {g.rows.map((r) => <tr key={r.label} className="group"><th scope="row" className="border-t border-border py-2.5 pr-3 text-left font-normal text-muted-foreground group-hover:text-foreground">{r.label}{r.hint && <span className="block text-xs text-muted-foreground">{r.hint}</span>}</th>{r.values.map((v, i) => <td key={i} className={cn("border-t border-border px-3 tabular-nums", col(i))}>{v === true ? <><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4" /><span className="sr-only">Included</span></> : v === false ? <><span aria-hidden className="block h-px w-2.5 bg-muted-foreground/40" /><span className="sr-only">Not included</span></> : v}</td>)}</tr>)}
          </tbody>
        ))}
      </table>
    </section>
  );
}
