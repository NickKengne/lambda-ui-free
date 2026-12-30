"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface RunStep { id: string; title: string; state: "done" | "running" | "failed" | "waiting"; tool?: { name: string; logo?: React.ReactNode }; seconds?: number; input?: string; output?: string }

export interface AgentRunProps { title: string; agent: string; steps: RunStep[]; state: "running" | "done" | "stopped" | "failed"; /** Shown at the end. */ result?: React.ReactNode; cost?: string; onStop?: () => void; onRetry?: () => void; className?: string }

export function AgentRun({ title, agent, steps, state, result, cost, onStop, onRetry, className }: AgentRunProps) {
  const [open, setOpen] = React.useState<string[]>([]);
  const time = steps.reduce((n, s) => n + (s.seconds ?? 0), 0);
  const running = steps.find((s) => s.state === "running");
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-start justify-between gap-3 border-b border-border p-4">
        <div className="min-w-0"><h3 className="font-medium">{title}</h3><p role="status" className="mt-0.5 text-xs text-muted-foreground">{agent}, {state === "running" ? running?.title.toLowerCase() ?? "starting" : state === "done" ? `finished in ${time}s` : state}{cost && `, ${cost}`}</p></div>
        {state === "running" ? onStop && <Button variant="secondary" size="sm" onClick={onStop}>Stop</Button> : onRetry && <Button variant="ghost" size="sm" onClick={onRetry}>Run again</Button>}
      </header>
      <ol className="p-4">
        {steps.map((s, i) => {
          const more = !!(s.input || s.output);
          const on = open.includes(s.id);
          return (
            <li key={s.id} className="relative flex gap-3 pb-4 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden className="absolute bottom-0 left-[9.5px] top-6 w-px bg-border" />}
              <span className={cn("mt-px grid size-5 shrink-0 place-items-center rounded-full", s.state === "failed" ? "text-red-600 dark:text-red-400" : s.state === "waiting" ? "text-muted-foreground/50" : "text-muted-foreground")}>
                {s.state === "running" && state === "running" ? <HugeiconsIcon icon={Loading03Icon} aria-hidden className="size-4 animate-spin motion-reduce:animate-none" /> : s.tool?.logo && s.state !== "waiting" ? <span aria-hidden className="grid size-4 place-items-center text-foreground [&>*]:size-full">{s.tool.logo}</span> : s.state === "waiting" || s.state === "running" ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : <HugeiconsIcon icon={s.state === "failed" ? Cancel01Icon : Tick02Icon} aria-hidden className="size-3.5" />}
                <span className="sr-only">{s.state}</span>
              </span>
              <div className="min-w-0 flex-1">
                <button type="button" disabled={!more} aria-expanded={more ? on : undefined} onClick={() => setOpen(on ? open.filter((o) => o !== s.id) : [...open, s.id])} className={cn("flex w-full items-center gap-2 rounded text-left leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/40", s.state === "waiting" && "text-muted-foreground")}>
                  <span className="truncate">{s.title}</span>{s.tool && <span className="shrink-0 text-xs text-muted-foreground">{s.tool.name}</span>}
                  {more && <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", on && "rotate-90")} />}
                  {s.seconds !== undefined && <span className="ml-auto tabular-nums text-xs text-muted-foreground">{s.seconds}s</span>}
                </button>
                {on && <div className="mt-2 divide-y divide-border rounded-lg border border-border text-xs">{[["In", s.input], ["Out", s.output]].map(([k, v]) => v && <div key={k} className="flex gap-3 px-3 py-2"><span className="w-6 shrink-0 text-muted-foreground">{k}</span><pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-words ">{v}</pre></div>)}</div>}
              </div>
            </li>
          );
        })}
      </ol>
      {result && state === "done" && <div className="border-t border-border bg-muted/40 p-4 leading-relaxed">{result}</div>}
    </section>
  );
}
