"use client";

import * as React from "react";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface ChangelogEntry { version: string; date: string; title: string; text: string; media?: React.ReactNode; changes: { type: "New" | "Better" | "Fixed"; text: string }[] }

export interface ChangelogFeedProps { entries: ChangelogEntry[]; className?: string }

export function ChangelogFeed({ entries, className }: ChangelogFeedProps) {
  const [type, setType] = React.useState("All");
  const shown = entries.map((e) => ({ ...e, changes: e.changes.filter((c) => type === "All" || c.type === type) })).filter((e) => e.changes.length);
  return (
    <section aria-label="Changelog" className={cn("w-full text-[13px] text-foreground", className)}>
      <div role="group" aria-label="Show" className="relative mb-6 flex gap-0.5"><SlidingHighlight className="rounded-md bg-foreground/[.07]" />{["All", "New", "Better", "Fixed"].map((t) => <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className="relative h-7 rounded-md px-2.5 text-muted-foreground hover:text-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{t}</button>)}</div>
      <ol>
        {shown.map((e) => (
          <li key={e.version} id={e.version} className="grid gap-x-8 gap-y-2 border-t border-border py-7 first:border-t-0 first:pt-0 md:grid-cols-[120px_1fr]">
            <div className="flex gap-2 md:sticky md:top-20 md:h-fit md:flex-col md:gap-0.5"><a href={`#${e.version}`} className="w-fit rounded font-medium tabular-nums underline-offset-2 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{e.version}</a><time className="text-muted-foreground">{e.date}</time></div>
            <div className="min-w-0"><h3 className="text-base font-medium tracking-tight">{e.title}</h3><p className="mt-1.5 max-w-[62ch] leading-relaxed text-muted-foreground">{e.text}</p>{e.media && <div className="mt-4 overflow-hidden rounded-xl border border-border [&>img]:w-full">{e.media}</div>}
              <ul className="mt-4 grid gap-2">{e.changes.map((c) => <li key={c.text} className="grid grid-cols-[52px_1fr] leading-5"><span className={cn(c.type === "New" ? "text-emerald-700 dark:text-emerald-400" : c.type === "Better" ? "text-sky-700 dark:text-sky-400" : "text-amber-700 dark:text-amber-400")}>{c.type}</span>{c.text}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
