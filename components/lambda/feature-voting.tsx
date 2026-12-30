"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Badge } from "@/components/lambda/badge";
import { Button } from "@/components/lambda/button";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface FeatureIdea { id: string; title: string; text: string; votes: number; voted?: boolean; status?: "Planned" | "In progress" | "Shipped"; voters?: string[]; comments: number; /** Used to sort by date, bigger is newer. */ added: number }

export interface FeatureVotingProps { ideas: FeatureIdea[]; onVote: (id: string, on: boolean) => void; onSuggest: (title: string) => void; onOpen?: (id: string) => void; className?: string }

export function FeatureVoting({ ideas, onVote, onSuggest, onOpen, className }: FeatureVotingProps) {
  const [sort, setSort] = React.useState("top");
  const [text, setText] = React.useState("");
  const words = text.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  // Looks for the same idea while people write, so votes stay in one place
  const near = words.length ? ideas.filter((i) => words.some((w) => i.title.toLowerCase().includes(w))) : [];
  const list = (near.length ? [...near] : [...ideas]).sort((a, b) => (sort === "top" ? b.votes - a.votes : b.added - a.added));
  return (
    <section aria-label="Ideas" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSuggest(text.trim()); setText(""); }} className="flex items-center gap-2 border-b border-border p-2 pl-4"><input aria-label="Your idea" placeholder="What should we build?" value={text} onChange={(e) => setText(e.target.value)} className="h-8 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" /><Button type="submit" size="sm" className="h-8" disabled={!text.trim()}>Suggest</Button></form>
      <div className="flex h-11 items-center justify-between gap-3 pl-4 pr-2"><p role="status" className="text-xs text-muted-foreground">{near.length ? "Is it one of these?" : `${ideas.length} ideas`}</p><SegmentedControl aria-label="Order" value={sort} onValueChange={setSort} options={[{ value: "top", label: "Top" }, { value: "new", label: "New" }]} /></div>
      <ul className="divide-y divide-border border-t border-border">
        {list.map((i) => (
          <li key={i.id} className="flex gap-4 p-4">
            <button type="button" aria-pressed={!!i.voted} aria-label={`Vote for ${i.title}, ${i.votes} votes`} disabled={i.status === "Shipped"} onClick={() => onVote(i.id, !i.voted)} className={cn("flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-lg border text-xs font-medium tabular-nums transition-colors disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring/40", i.voted ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40")}><HugeiconsIcon icon={ArrowUp01Icon} aria-hidden className="size-3.5" /><AnimatedCounter value={i.votes} /></button>
            <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2">{onOpen ? <button type="button" onClick={() => onOpen(i.id)} className="rounded text-left font-medium underline-offset-2 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{i.title}</button> : <span className="font-medium">{i.title}</span>}{i.status && <Badge tone={i.status === "Shipped" ? "success" : i.status === "In progress" ? "info" : "neutral"}>{i.status}</Badge>}</p><p className="mt-0.5 leading-relaxed text-muted-foreground">{i.text}</p><p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">{i.voters && <span aria-hidden className="flex -space-x-1">{i.voters.slice(0, 4).map((v) => <Avatar key={v} name={v} size="xs" className="rounded-full ring-2 ring-background" />)}</span>}{i.comments} {i.comments === 1 ? "comment" : "comments"}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
