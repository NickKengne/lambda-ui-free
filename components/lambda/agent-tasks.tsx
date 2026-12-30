"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface AgentTask { id: string; title: string; agent: string; logo?: React.ReactNode; state: "running" | "needs you" | "queued" | "done" | "failed"; /** 0 to 100. */ progress?: number; note: string; time: string }

export interface AgentTasksProps { tasks: AgentTask[]; onOpen: (id: string) => void; onCancel?: (id: string) => void; onAdd?: (title: string) => void; className?: string }

const ORDER: [AgentTask["state"], string][] = [["needs you", "Waiting for you"], ["running", "Working"], ["queued", "Next"], ["failed", "Failed"], ["done", "Done"]];

export function AgentTasks({ tasks, onOpen, onCancel, onAdd, className }: AgentTasksProps) {
  const [text, setText] = React.useState("");
  return (
    <section aria-label="Agent tasks" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      {onAdd && <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAdd(text.trim()); setText(""); }} className="flex items-center gap-2 border-b border-border p-2 pl-4"><input aria-label="New task" placeholder="Give the agents something to do" value={text} onChange={(e) => setText(e.target.value)} className="h-8 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" /><Button type="submit" size="sm" disabled={!text.trim()}>Add</Button></form>}
      {ORDER.map(([state, label]) => {
        const list = tasks.filter((t) => t.state === state);
        if (!list.length) return null;
        return (
          <div key={state}>
            <h3 className="flex h-8 items-center gap-2 bg-muted/50 px-4 text-xs text-muted-foreground">{label}<span className="tabular-nums"><AnimatedCounter value={list.length} /></span></h3>
            <ul className="divide-y divide-border">
              {list.map((t) => (
                <li key={t.id} className="group relative flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-muted/40">
                  <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-lg border border-border [&>*]:size-4", state === "done" && "opacity-60")}>{t.logo ?? <HugeiconsIcon icon={AiMagicIcon} className="text-muted-foreground" />}</span>
                  <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => onOpen(t.id)} className={cn("block max-w-full truncate text-left after:absolute after:inset-0 outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring/40", state === "done" && "text-muted-foreground")}>{t.title}</button>
                    <p className={cn("truncate text-xs", state === "failed" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{t.agent}, {t.note}</p>
                    {state === "running" && t.progress !== undefined && <div role="progressbar" aria-label={t.title} aria-valuenow={t.progress} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-0.5 rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${t.progress}%` }} /></div>}
                  </div>
                  <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{t.time}</span>
                  {state === "needs you" && <span className="flex h-7 items-center rounded-md bg-foreground px-2.5 text-xs font-medium text-background" aria-hidden>Answer</span>}
                  {onCancel && (state === "running" || state === "queued") && <button type="button" aria-label={`Cancel ${t.title}`} onClick={() => onCancel(t.id)} className="relative z-10 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" /></button>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {!tasks.length && <p className="py-12 text-center text-muted-foreground">Nothing to do.</p>}
    </section>
  );
}
