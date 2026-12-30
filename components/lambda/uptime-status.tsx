"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type DayState = "up" | "slow" | "down" | "none";

export interface UptimeStatusProps { services: { name: string; /** One entry per day, oldest first. */ days: DayState[]; uptime: string }[]; /** Turns a day number into a date. */ dayLabel: (day: number) => string; incidents?: { title: string; date: string; text: string; over: boolean }[]; className?: string }

const LOOK: Record<DayState, [string, string]> = { up: ["No problem", "bg-emerald-500"], slow: ["Slow for a while", "bg-amber-500"], down: ["Down for a while", "bg-red-500"], none: ["No data", "bg-foreground/10"] };

export function UptimeStatus({ services, dayLabel, incidents = [], className }: UptimeStatusProps) {
  const [spot, setSpot] = React.useState<[number, number] | null>(null);
  const today = services.map((s) => s.days[s.days.length - 1]);
  const worst: DayState = today.includes("down") ? "down" : today.includes("slow") ? "slow" : "up";
  return (
    <section aria-label="Status" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center gap-2.5 border-b border-border px-4 py-3.5"><span aria-hidden className={cn("size-2 rounded-full", LOOK[worst][1])} /><h3 className="font-medium">{worst === "up" ? "Everything works" : worst === "slow" ? "Some things are slow" : "Something is down"}</h3></header>
      <ul className="grid gap-5 p-4">
        {services.map((s, r) => {
          const here = spot?.[0] === r ? spot[1] : null;
          const bad = s.days.filter((d) => d === "down" || d === "slow").length;
          return (
            <li key={s.name}>
              <div className="flex items-baseline justify-between gap-3"><span>{s.name}</span><span className="tabular-nums text-xs text-muted-foreground">{here !== null ? `${dayLabel(here)}: ${LOOK[s.days[here]][0].toLowerCase()}` : `${s.uptime} uptime`}</span></div>
              <div role="img" aria-label={`${s.days.length} days, ${bad} with a problem`} onMouseLeave={() => setSpot(null)} className="mt-2 flex h-7">
                {s.days.map((d, i) => <span key={i} onMouseEnter={() => setSpot([r, i])} className={cn("group flex-1 px-px", i < s.days.length - 45 && "max-sm:hidden")}><span className={cn("block h-full rounded-[2px] transition-opacity", LOOK[d][1], here !== null && here !== i && "opacity-40")} /></span>)}
              </div>
            </li>
          );
        })}
      </ul>
      {incidents.length > 0 && <ol className="divide-y divide-border border-t border-border">{incidents.map((i) => <li key={i.title} className="px-4 py-3"><p className="flex items-baseline justify-between gap-3"><span className="font-medium">{i.title}</span><span className="shrink-0 text-xs text-muted-foreground">{i.over ? "Solved" : "Being fixed"}, {i.date}</span></p><p className="mt-0.5 leading-relaxed text-muted-foreground">{i.text}</p></li>)}</ol>}
    </section>
  );
}
