"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { Switch } from "@/components/lambda/switch";
import { cn } from "@/lib/utils";

export interface Routine { id: string; name: string; when: string; next: string; on: boolean; apps: { name: string; logo: React.ReactNode }[]; /** Oldest first. */ runs: ("ok" | "failed")[] }

export interface AgentRoutinesProps { routines: Routine[]; onToggle: (id: string, on: boolean) => void; onRun: (id: string) => Promise<void>; onEdit?: (id: string) => void; onCreate?: () => void; className?: string }

export function AgentRoutines({ routines, onToggle, onRun, onEdit, onCreate, className }: AgentRoutinesProps) {
  const [busy, setBusy] = React.useState<string | null>(null);
  return (
    <section aria-label="Routines" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border py-2.5 pl-4 pr-2.5"><div><h3 className="font-medium">Routines</h3><p className="text-xs text-muted-foreground">{routines.filter((r) => r.on).length} of {routines.length} on</p></div>{onCreate && <Button variant="secondary" size="sm" onClick={onCreate}>New routine</Button>}</header>
      <ul className="divide-y divide-border">
        {routines.map((r) => (
          <li key={r.id} className="flex items-center gap-4 px-4 py-3">
            <div className={cn("min-w-0 flex-1 transition-opacity", !r.on && "opacity-50")}>
              <p className="flex items-center gap-2">{onEdit ? <button type="button" onClick={() => onEdit(r.id)} className="truncate rounded font-medium underline-offset-2 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{r.name}</button> : <span className="truncate font-medium">{r.name}</span>}<span className="flex shrink-0 gap-1">{r.apps.map((a) => <span key={a.name} title={a.name} className="grid size-3.5 place-items-center [&>*]:size-full">{a.logo}<span className="sr-only">{a.name}</span></span>)}</span></p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.when}. {r.on ? `Next: ${r.next}` : "Paused"}</p>
            </div>
            <span role="img" aria-label={`Last ${r.runs.length} runs, ${r.runs.filter((x) => x === "failed").length} failed`} className="flex items-end gap-0.5 max-sm:hidden">{r.runs.map((x, i) => <span key={i} className={cn("w-1 rounded-full", x === "ok" ? "h-3 bg-emerald-500/70" : "h-4 bg-red-500")} />)}</span>
            <Button variant="ghost" size="sm" aria-label={`Run ${r.name} now`} loading={busy === r.id} disabled={busy !== null} onClick={async () => { setBusy(r.id); try { await onRun(r.id); } finally { setBusy(null); } }}>Run</Button>
            <Switch aria-label={r.name} checked={r.on} onCheckedChange={(v) => onToggle(r.id, v)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
