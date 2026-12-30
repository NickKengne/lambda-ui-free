"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface Lead {
  id: string;
  name: string;
  company: string;
  /** One line: why this score. */
  reason: string;
  /** Where every score starts. */
  base: number;
  /** What adds to it or takes away from it. */
  signals: { label: string; points: number }[];
}

export interface LeadScoringProps {
  leads: Lead[];
  /** Leads at or above it are worth a call. */
  threshold?: number;
  onContact: (lead: Lead) => void;
  className?: string;
}

/** The score is the sum of its signals, so what people read always adds up. */
export const leadScore = (lead: Lead) => Math.max(0, Math.min(100, lead.signals.reduce((n, s) => n + s.points, lead.base)));

export function LeadScoring({ leads, threshold = 70, onContact, className }: LeadScoringProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState<string | null>(null);
  const ranked = [...leads].sort((a, b) => leadScore(b) - leadScore(a));
  const hot = ranked.filter((l) => leadScore(l) >= threshold).length;

  return (
    <section aria-label="Leads" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-baseline justify-between gap-3 border-b border-border px-4 py-3"><h3 className="font-medium">Leads</h3><p className="text-xs text-muted-foreground">{hot} worth a call</p></header>
      <ol className="divide-y divide-border">
        {ranked.map((lead) => {
          const score = leadScore(lead);
          const on = open === lead.id;
          return (
            <li key={lead.id}>
              <button type="button" aria-expanded={on} aria-controls={`${id}-${lead.id}`} onClick={() => setOpen(on ? null : lead.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">
                <span className="relative grid size-9 shrink-0 place-items-center text-xs font-medium tabular-nums">
                  <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r="16" fill="none" strokeWidth="2" className="stroke-foreground/10" /><circle cx="18" cy="18" r="16" fill="none" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray={`${score} 100`} className={score >= threshold ? "stroke-emerald-600 dark:stroke-emerald-500" : "stroke-foreground/45"} /></svg>
                  <span className="sr-only">Score </span>{score}
                </span>
                <span className="min-w-0 flex-1"><span className="block truncate"><span className="font-medium">{lead.name}</span> <span className="text-muted-foreground">{lead.company}</span></span><span className="block truncate text-xs text-muted-foreground">{lead.reason}</span></span>
                <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", on && "rotate-180")} />
              </button>
              <div id={`${id}-${lead.id}`} hidden={!on} className="px-4 pb-4 sm:pl-16">
                <dl className="grid gap-1.5 pt-1">
                  <div className="flex justify-between text-muted-foreground"><dt>Starting score</dt><dd className="tabular-nums">{lead.base}</dd></div>
                  {lead.signals.map((s) => <div key={s.label} className="flex justify-between gap-4"><dt>{s.label}</dt><dd className={cn("tabular-nums", s.points >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>{s.points >= 0 ? "+" : "−"}{Math.abs(s.points)}</dd></div>)}
                </dl>
                <Button size="sm" variant={score >= threshold ? "primary" : "secondary"} className="mt-3" onClick={() => onContact(lead)}>Contact {lead.name.split(" ")[0]}</Button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
