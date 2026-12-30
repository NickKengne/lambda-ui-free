"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Mark } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface KnowledgeSource { id: string; name: string; logo?: React.ReactNode; kind: string; documents: number; updated: string; state: "ready" | "reading" | "error"; /** 0 to 100, while reading. */ progress?: number; error?: string }

export interface KnowledgeBaseProps { sources: KnowledgeSource[]; onRefresh: (id: string) => void; onRemove: (id: string) => void; onAdd: () => void; /** Shows what the agent would read for a question. */ onTest?: (question: string) => Promise<{ title: string; source: string; text: string; score: number }[]>; className?: string }

export function KnowledgeBase({ sources, onRefresh, onRemove, onAdd, onTest, className }: KnowledgeBaseProps) {
  const [question, setQuestion] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [found, setFound] = React.useState<Awaited<ReturnType<NonNullable<KnowledgeBaseProps["onTest"]>>> | "error" | null>(null);
  const total = sources.reduce((n, s) => n + s.documents, 0);
  return (
    <section aria-label="Knowledge" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border py-2.5 pl-4 pr-2.5"><div><h3 className="font-medium">Knowledge</h3><p className="tabular-nums text-xs text-muted-foreground"><AnimatedCounter value={`${total.toLocaleString("en-US")} documents from ${sources.length} places`} /></p></div><Button size="sm" onClick={onAdd}>Add a source</Button></header>
      <ul className="divide-y divide-border">
        {sources.map((s) => (
          <li key={s.id} className="flex min-h-14 items-center gap-3 py-2 pl-4 pr-2">
            <Mark logo={s.logo} className="size-5" />
            <div className="min-w-0 flex-1"><p className="truncate">{s.name} <span className="text-xs text-muted-foreground">{s.kind}</span></p>
              {s.state === "reading" ? <div role="progressbar" aria-label={`Reading ${s.name}`} aria-valuenow={s.progress} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-0.5 max-w-48 rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${s.progress ?? 0}%` }} /></div> : <p className={cn("truncate text-xs", s.state === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{s.state === "error" ? s.error : `${s.documents.toLocaleString("en-US")} documents, read ${s.updated}`}</p>}
            </div>
            <button type="button" disabled={s.state === "reading"} aria-label={`Read ${s.name} again`} onClick={() => onRefresh(s.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={RefreshIcon} aria-hidden className={cn("size-3.5", s.state === "reading" && "animate-spin motion-reduce:animate-none")} /></button>
            <button type="button" aria-label={`Remove ${s.name}`} onClick={() => onRemove(s.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Delete02Icon} aria-hidden className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      {onTest && (
        <div className="border-t border-border bg-muted/30 p-3">
          <form onSubmit={async (e) => { e.preventDefault(); if (!question.trim()) return; setBusy(true); try { setFound(await onTest(question)); } catch { setFound("error"); } setBusy(false); }} className="flex gap-2"><input aria-label="Test a question" placeholder="Test a question" value={question} onChange={(e) => setQuestion(e.target.value)} className={cn(fieldClass, "h-8")} /><Button type="submit" variant="secondary" loading={busy} disabled={!question.trim()}>Test</Button></form>
          <div aria-live="polite">{found === "error" ? <p className="px-1 pt-3 text-red-600 dark:text-red-400">The test failed. Try again.</p> : found && (found.length ? <ol className="mt-3 grid gap-3 px-1">{found.map((f) => <li key={f.title}><p className="flex justify-between gap-3"><span className="font-medium">{f.title}</span><span className="tabular-nums text-xs text-muted-foreground">{Math.round(f.score * 100)}% match</span></p><p className="mt-0.5 leading-relaxed text-muted-foreground">{f.text}</p></li>)}</ol> : <p className="px-1 pt-3 text-muted-foreground">Nothing here answers that.</p>)}</div>
        </div>
      )}
    </section>
  );
}
