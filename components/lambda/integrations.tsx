"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface Integration { id: string; name: string; description: string; category: string; logo: React.ReactNode; connected?: boolean; account?: string }

export interface IntegrationsProps { items: Integration[]; onConnect: (id: string) => Promise<void>; onManage: (id: string) => void; className?: string }

export function Integrations({ items, onConnect, onManage, className }: IntegrationsProps) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState<string | null>(null);
  const tabs = ["All", "Connected", ...Array.from(new Set(items.map((i) => i.category)))];
  const shown = items.filter((i) => (category === "All" || (category === "Connected" ? i.connected : i.category === category)) && `${i.name} ${i.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section aria-label="Integrations" className={cn("w-full text-[13px] text-foreground", className)}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Category" className="relative flex min-w-0 flex-1 gap-0.5 overflow-x-auto">
          <SlidingHighlight className="rounded-lg bg-foreground/[.07]" />
          {tabs.map((c) => <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className="relative h-8 shrink-0 rounded-lg px-2.5 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40 aria-pressed:text-foreground">{c}</button>)}
        </div>
        <label className="flex h-8 w-44 items-center gap-2 rounded-lg border border-border bg-background px-2.5 focus-within:border-foreground/40 max-sm:w-full"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input type="search" aria-label="Find an app" placeholder="Find an app" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" /></label>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((i) => (
          <li key={i.id} className="flex flex-col rounded-xl border border-border bg-background p-4">
            <div className="flex items-start justify-between"><span aria-hidden className="grid size-6 place-items-center [&>*]:size-full">{i.logo}</span>{i.connected ? <Button variant="ghost" size="sm" className="-mr-1.5 -mt-1" aria-label={`Manage ${i.name}`} onClick={() => onManage(i.id)}>Manage</Button> : <Button variant="secondary" size="sm" aria-label={`Connect ${i.name}`} loading={busy === i.id} disabled={busy !== null} onClick={async () => { setBusy(i.id); setFailed(null); try { await onConnect(i.id); } catch { setFailed(i.id); } setBusy(null); }}>Connect</Button>}</div>
            <h3 className="mt-3 font-medium">{i.name}</h3><p className="mt-0.5 flex-1 leading-relaxed text-muted-foreground">{i.description}</p>
            {(i.connected || failed === i.id) && <p role="status" className={cn("mt-3 flex items-center gap-1.5 text-xs", failed === i.id ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}><span aria-hidden className={cn("size-1.5 rounded-full", failed === i.id ? "bg-red-500" : "bg-emerald-500")} />{failed === i.id ? "Did not connect. Try again." : i.account ?? "Connected"}</p>}
          </li>
        ))}
      </ul>
      {!shown.length && <p className="py-12 text-center text-muted-foreground">No app here.</p>}
    </section>
  );
}
