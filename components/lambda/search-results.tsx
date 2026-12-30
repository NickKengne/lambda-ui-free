"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface ResultItem { id: string; type: string; title: string; excerpt?: string; path?: string; date?: string; icon?: React.ReactNode; href?: string }

export interface SearchResultsProps { query: string; results: ResultItem[]; onQueryChange: (query: string) => void; onOpen?: (result: ResultItem) => void; className?: string }

/** Marks the words people searched for. */
function Hit({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.map((w) => w.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&")).join("|")})`, "ig"));
  return <>{parts.map((p, i) => (i % 2 ? <mark key={i} className="rounded-[2px] bg-amber-400/30 text-foreground">{p}</mark> : p))}</>;
}

export function SearchResults({ query, results, onQueryChange, onOpen, className }: SearchResultsProps) {
  const [type, setType] = React.useState("All");
  const words = query.trim().split(/\s+/).filter(Boolean);
  const found = words.length ? results.filter((r) => words.every((w) => `${r.title} ${r.excerpt ?? ""}`.toLowerCase().includes(w.toLowerCase()))) : [];
  const types = ["All", ...Array.from(new Set(results.map((r) => r.type)))];
  const shown = found.filter((r) => type === "All" || r.type === type);
  return (
    <section aria-label="Search" className={cn("w-full text-[13px] text-foreground", className)}>
      <label className="flex h-10 items-center gap-2.5 rounded-xl border border-border bg-background px-3 focus-within:border-foreground/40">
        <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input type="search" aria-label="Search" value={query} onChange={(e) => onQueryChange(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-none md:text-sm" />
      </label>
      <div role="group" aria-label="Type" className="relative mt-3 flex gap-1 overflow-x-auto"><SlidingHighlight className="rounded-md bg-foreground/[.07]" />
        {types.map((t) => <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)} className="relative flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-muted-foreground hover:text-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{t}<span className="text-xs tabular-nums opacity-60"><AnimatedCounter value={t === "All" ? found.length : found.filter((r) => r.type === t).length} /></span></button>)}
      </div>
      <p role="status" className="sr-only">{shown.length} results</p>
      <ol className="mt-2 divide-y divide-border">
        {shown.map((r) => (
          <li key={r.id}>
            <a href={r.href ?? "#"} onClick={(e) => { if (!r.href) e.preventDefault(); onOpen?.(r); }} className="group flex gap-3 rounded-lg px-1 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
              <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center text-muted-foreground [&>*]:size-full">{r.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="font-medium group-hover:underline group-hover:decoration-foreground/30 group-hover:underline-offset-2"><Hit text={r.title} words={words} /></span>
                {r.excerpt && <span className="mt-0.5 line-clamp-2 leading-relaxed text-muted-foreground"><Hit text={r.excerpt} words={words} /></span>}
                <span className="mt-1 block text-xs text-muted-foreground">{[r.path ?? r.type, r.date].filter(Boolean).join(", ")}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      {!shown.length && <div className="py-14 text-center"><p className="font-medium">{words.length ? "Nothing matches" : "What are you looking for?"}</p><p className="mt-1 text-muted-foreground">{words.length ? type === "All" ? "Try fewer words, or another spelling." : `Nothing in ${type}. Try all types.` : "Titles and contents are both searched."}</p></div>}
    </section>
  );
}
