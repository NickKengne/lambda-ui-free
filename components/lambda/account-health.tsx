"use client";

import * as React from "react";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { Sparkline } from "@/components/lambda/sparkline";
import { cn } from "@/lib/utils";

export interface Account { id: string; name: string; logo?: React.ReactNode; owner: string; revenue: string; /** 0 to 100, week by week. */ scores: number[]; signals: { label: string; good: boolean }[] }

export interface AccountHealthProps { accounts: Account[]; onOpen?: (id: string) => void; className?: string }

const level = (score: number) => (score >= 70 ? ["Healthy", "bg-emerald-500"] : score >= 45 ? ["Watch", "bg-amber-500"] : ["At risk", "bg-red-500"]);

export function AccountHealth({ accounts, onOpen, className }: AccountHealthProps) {
  const [filter, setFilter] = React.useState("All");
  const [open, setOpen] = React.useState<string | null>(null);
  const now = (a: Account) => a.scores[a.scores.length - 1];
  const sorted = [...accounts].sort((a, b) => now(a) - now(b));
  const shown = sorted.filter((a) => filter === "All" || level(now(a))[0] === filter);
  return (
    <section aria-label="Accounts" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="border-b border-border p-2.5"><SegmentedControl aria-label="Health" value={filter} onValueChange={setFilter} options={["All", "At risk", "Watch", "Healthy"].map((v) => ({ value: v, label: v }))} /></header>
      <ul className="divide-y divide-border">
        {shown.map((a) => {
          const score = now(a);
          const change = score - a.scores[0];
          const [name, color] = level(score);
          const on = open === a.id;
          return (
            <li key={a.id}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : a.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset">
                <span aria-hidden className="grid size-5 shrink-0 place-items-center [&>*]:size-full">{a.logo}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{a.name}</span><span className="block text-xs text-muted-foreground">{a.revenue}</span></span>
                <Sparkline values={a.scores} label={`${change >= 0 ? "Up" : "Down"} ${Math.abs(change)} points`} className="max-sm:hidden" />
                <span className="w-24"><span className="flex items-center gap-1.5"><span aria-hidden className={cn("size-1.5 rounded-full", color)} />{name}</span><span className="block tabular-nums text-xs text-muted-foreground">{score}, {change >= 0 ? "+" : "−"}{Math.abs(change)}</span></span>
                <Avatar name={a.owner} size="xs" />
              </button>
              {on && <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-4 sm:pl-12"><ul className="grid gap-1">{a.signals.map((s) => <li key={s.label} className="flex items-center gap-2 text-muted-foreground"><span className={cn("w-3 text-center", s.good ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>{s.good ? "+" : "−"}</span>{s.label}</li>)}</ul>{onOpen && <Button variant="secondary" size="sm" onClick={() => onOpen(a.id)}>Open account</Button>}</div>}
            </li>
          );
        })}
        {!shown.length && <li className="py-10 text-center text-muted-foreground">No account here.</li>}
      </ul>
    </section>
  );
}
