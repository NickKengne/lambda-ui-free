"use client";

import * as React from "react";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface FeedEvent { id: string; day: string; time: string; person?: string; /** For apps and automatic events. */ app?: { name: string; logo: React.ReactNode }; action: string; subject?: string; type: string; quote?: string }

export interface ActivityFeedProps { events: FeedEvent[]; onOpen?: (id: string) => void; onMore?: () => Promise<void>; className?: string }

export function ActivityFeed({ events, onOpen, onMore, className }: ActivityFeedProps) {
  const [type, setType] = React.useState("All");
  const [busy, setBusy] = React.useState(false);
  const types = ["All", ...Array.from(new Set(events.map((e) => e.type)))];
  const shown = events.filter((e) => type === "All" || e.type === type);
  const days = Array.from(new Set(shown.map((e) => e.day)));
  return (
    <section aria-label="Activity" className={cn("w-full text-[13px] text-foreground", className)}>
      <div role="group" aria-label="Show" className="relative mb-4 flex gap-0.5 overflow-x-auto"><SlidingHighlight className="rounded-md bg-foreground/[.07]" />{types.map((t) => <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className="relative h-7 shrink-0 rounded-md px-2.5 text-muted-foreground hover:text-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{t}</button>)}</div>
      {days.map((d) => {
        const list = shown.filter((e) => e.day === d);
        return (
          <div key={d} className="mb-5">
            <h3 className="mb-2.5 text-xs text-muted-foreground">{d}</h3>
            <ol>
              {list.map((e, i) => (
                <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < list.length - 1 && <span aria-hidden className="absolute bottom-0 left-[11.5px] top-7 w-px bg-border" />}
                  {e.person ? <Avatar name={e.person} size="sm" className="size-6" /> : <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full border border-border [&>*]:size-3.5">{e.app?.logo}</span>}
                  <div className="min-w-0 flex-1 pt-0.5"><p className="leading-5"><span className="font-medium">{e.person ?? e.app?.name}</span> <span className="text-muted-foreground">{e.action}</span> {e.subject && (onOpen ? <button type="button" onClick={() => onOpen(e.id)} className="rounded text-left underline-offset-2 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{e.subject}</button> : e.subject)}</p>{e.quote && <p className="mt-1.5 rounded-lg border border-border px-3 py-2 leading-relaxed text-muted-foreground">{e.quote}</p>}</div>
                  <time className="shrink-0 pt-1 tabular-nums text-xs text-muted-foreground">{e.time}</time>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
      {onMore && <Button variant="secondary" size="sm" loading={busy} onClick={async () => { setBusy(true); try { await onMore(); } finally { setBusy(false); } }}>Show older</Button>}
    </section>
  );
}
