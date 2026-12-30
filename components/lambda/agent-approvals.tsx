"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface ApprovalRequest { id: string; agent: string; action: string; app: { name: string; logo?: React.ReactNode }; why: string; /** Exactly what will happen. */ details: [label: string, value: string][]; risk?: string; time: string }

export interface AgentApprovalsProps { requests: ApprovalRequest[]; onDecide: (id: string, decision: "allow" | "always" | "deny") => void; className?: string }

export function AgentApprovals({ requests, onDecide, className }: AgentApprovalsProps) {
  const [log, setLog] = React.useState<{ id: string; text: string }[]>([]);
  const decide = (r: ApprovalRequest, d: "allow" | "always" | "deny") => { setLog([{ id: r.id, text: `${d === "deny" ? "Refused" : d === "always" ? "Always allowed" : "Allowed"}: ${r.action}` }, ...log]); onDecide(r.id, d); };
  return (
    <section aria-label="Approvals" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-baseline justify-between px-4 py-3"><h3 className="font-medium">Waiting for your approval</h3><span className="tabular-nums text-xs text-muted-foreground"><AnimatedCounter value={requests.length} /></span></header>
      <ul className="divide-y divide-border border-t border-border">
        {requests.map((r) => (
          <li key={r.id} className="p-4">
            <div className="flex gap-3">
              <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center [&>*]:size-full">{r.app.logo}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-3"><span className="font-medium">{r.action}</span><span className="shrink-0 text-xs text-muted-foreground">{r.time}</span></p>
                <p className="mt-0.5 text-muted-foreground">{r.agent}: {r.why}</p>
                <dl className="mt-3 grid gap-1.5 rounded-lg border border-border bg-muted/30 px-3 py-2.5">{r.details.map(([k, v]) => <div key={k} className="grid grid-cols-[72px_1fr] gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}</dl>
                {r.risk && <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400"><HugeiconsIcon icon={Alert02Icon} aria-hidden className="size-3.5 shrink-0" />{r.risk}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5"><Button size="sm" onClick={() => decide(r, "allow")}>Allow once</Button>{!r.risk && <Button size="sm" variant="secondary" onClick={() => decide(r, "always")}>Always in {r.app.name}</Button>}<Button size="sm" variant="ghost" onClick={() => decide(r, "deny")}>Refuse</Button></div>
              </div>
            </div>
          </li>
        ))}
        {!requests.length && <li className="py-10 text-center text-muted-foreground">Nothing waits for you.</li>}
      </ul>
      <div role="status">{log.length > 0 && <ul className="border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">{log.slice(0, 3).map((l) => <li key={l.id} className="truncate leading-5">{l.text}</li>)}</ul>}</div>
    </section>
  );
}
