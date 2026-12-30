"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface GalleryAgent { id: string; name: string; description: string; category: string; apps: { name: string; logo: React.ReactNode }[]; uses: string }

export interface AgentGalleryProps { agents: GalleryAgent[]; added: string[]; onAdd: (id: string) => void; onOpen?: (id: string) => void; className?: string }

export function AgentGallery({ agents, added, onAdd, onOpen, className }: AgentGalleryProps) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const categories = ["All", ...Array.from(new Set(agents.map((a) => a.category)))];
  const shown = agents.filter((a) => (category === "All" || a.category === category) && `${a.name} ${a.description} ${a.apps.map((x) => x.name).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section aria-label="Agents" className={cn("w-full text-[13px] text-foreground", className)}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="flex h-8 min-w-44 flex-1 items-center gap-2 rounded-lg border border-border bg-background px-2.5 focus-within:border-foreground/40"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input type="search" aria-label="Find an agent" placeholder="Find an agent or an app" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" /></label>
        <div role="group" aria-label="Category" className="relative flex gap-0.5 overflow-x-auto"><SlidingHighlight className="rounded-lg bg-foreground/[.07]" />{categories.map((c) => <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className="relative h-8 shrink-0 rounded-lg px-2.5 text-muted-foreground hover:text-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{c}</button>)}</div>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {shown.map((a) => (
          <li key={a.id} className="relative flex flex-col rounded-xl border border-border bg-background p-4 transition-colors hover:border-foreground/25">
            <div className="flex h-5 items-center gap-2">{a.apps.map((x) => <span key={x.name} title={x.name} className="grid size-[18px] place-items-center [&>*]:size-full">{x.logo}<span className="sr-only">{x.name}</span></span>)}</div>
            <h3 className="mt-3 font-medium">{onOpen ? <button type="button" onClick={() => onOpen(a.id)} className="text-left after:absolute after:inset-0 after:rounded-xl outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/40">{a.name}</button> : a.name}</h3>
            <p className="mt-1 flex-1 leading-relaxed text-muted-foreground">{a.description}</p>
            <div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted-foreground">{a.uses} teams</span><Button variant="secondary" size="sm" disabled={added.includes(a.id)} aria-label={`Add ${a.name}`} onClick={() => onAdd(a.id)} className="relative z-10">{added.includes(a.id) ? <><HugeiconsIcon icon={Tick02Icon} aria-hidden /> Added</> : "Add"}</Button></div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="py-12 text-center text-muted-foreground">No agent does that yet.</p>}
    </section>
  );
}
