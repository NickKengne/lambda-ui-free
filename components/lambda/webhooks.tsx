"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { CodeBlock } from "@/components/lambda/code-block";
import { Switch } from "@/components/lambda/switch";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface WebhookDelivery { id: string; event: string; status: number; ms: number; time: string; payload: string }
export interface WebhookEndpoint { id: string; url: string; events: string[]; on: boolean; deliveries: WebhookDelivery[] }

export interface WebhooksProps { endpoints: WebhookEndpoint[]; onToggle: (id: string, on: boolean) => void; onResend: (endpoint: string, delivery: string) => Promise<void>; onAdd: () => void; className?: string }

export function Webhooks({ endpoints, onToggle, onResend, onAdd, className }: WebhooksProps) {
  const [at, setAt] = React.useState(endpoints[0]?.id);
  const [open, setOpen] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const endpoint = endpoints.find((e) => e.id === at);
  const ok = (s: number) => s >= 200 && s < 300;
  return (
    <section aria-label="Webhooks" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border py-2.5 pl-4 pr-2.5"><h3 className="font-medium">Webhooks</h3><Button variant="secondary" size="sm" onClick={onAdd}>Add endpoint</Button></header>
      <ul className="relative p-1.5">
        <SlidingHighlight as="li" target="[data-on]" className="rounded-lg bg-foreground/[.05]" />
        {endpoints.map((e) => {
          const failed = e.deliveries.filter((d) => !ok(d.status)).length;
          return <li key={e.id} data-on={e.id === at || undefined} className={cn("relative flex items-center gap-3 rounded-lg pr-3", e.id !== at && "hover:bg-muted/50")}><button type="button" aria-pressed={e.id === at} onClick={() => { setAt(e.id); setOpen(null); }} className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><span className="block truncate text-xs">{e.url}</span><span className="block truncate text-xs text-muted-foreground">{e.events.join(", ")}</span></button>{failed > 0 && <span className="shrink-0 text-xs text-red-600 dark:text-red-400">{failed} failed</span>}<Switch aria-label={`Send to ${e.url}`} checked={e.on} onCheckedChange={(v) => onToggle(e.id, v)} /></li>;
        })}
      </ul>
      {endpoint && (
        <div className="border-t border-border">
          <h4 className="px-4 pb-1 pt-3 text-xs text-muted-foreground">Last deliveries</h4>
          <ul className="divide-y divide-border/60">
            {endpoint.deliveries.map((d) => (
              <li key={d.id}>
                <button type="button" aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)} className="flex h-10 w-full items-center gap-3 px-4 text-left hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset"><span className={cn("w-8 text-xs", ok(d.status) ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>{d.status}</span><span className="min-w-0 flex-1 truncate text-xs">{d.event}</span><span className="hidden tabular-nums text-xs text-muted-foreground sm:block">{d.ms} ms</span><span className="w-16 text-right text-xs text-muted-foreground">{d.time}</span></button>
                {open === d.id && <div className="px-4 pb-4"><CodeBlock code={d.payload} title="Payload" /><Button variant="secondary" size="sm" className="mt-2" loading={busy === d.id} onClick={async () => { setBusy(d.id); try { await onResend(endpoint.id, d.id); } finally { setBusy(null); } }}>Send again</Button></div>}
              </li>
            ))}
            {!endpoint.deliveries.length && <li className="py-8 text-center text-muted-foreground">Nothing sent yet.</li>}
          </ul>
        </div>
      )}
    </section>
  );
}
