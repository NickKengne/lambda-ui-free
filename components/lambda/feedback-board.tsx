"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Mark } from "@/components/lambda/ai-kit";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

export interface Feedback { id: string; column: string; title: string; person: string; votes: number; source?: { name: string; logo?: React.ReactNode } }

export interface FeedbackBoardProps { columns: { id: string; label: string; color: string }[]; items: Feedback[]; onMove: (id: string, column: string) => void; onOpen?: (id: string) => void; className?: string }

export function FeedbackBoard({ columns, items, onMove, onOpen, className }: FeedbackBoardProps) {
  const [drag, setDrag] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  const move = (id: string, to: string) => {
    const item = items.find((i) => i.id === id);
    if (!item || item.column === to) return;
    onMove(id, to);
    setSaid(`${item.title} moved to ${columns.find((c) => c.id === to)?.label}`);
  };
  return (
    <section aria-label="Feedback" className={cn("flex w-full gap-3 overflow-x-auto pb-1 text-[13px] text-foreground", className)}>
      <span role="status" className="sr-only">{said}</span>
      {columns.map((c) => {
        const list = items.filter((i) => i.column === c.id).sort((a, b) => b.votes - a.votes);
        return (
          <div
            key={c.id}
            onDragOver={(e) => { e.preventDefault(); setOver(c.id); }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
            onDrop={() => { if (drag) move(drag, c.id); setOver(null); setDrag(null); }}
            className={cn("min-w-[220px] flex-1 rounded-xl border p-1.5 transition-colors", over === c.id ? "border-foreground/30 bg-muted" : "border-transparent bg-muted/50")}
          >
            <h3 className="flex h-8 items-center gap-2 px-2 font-medium"><span aria-hidden className="size-2 rounded-full" style={{ background: c.color }} />{c.label}<span className="font-normal tabular-nums text-muted-foreground"><AnimatedCounter value={list.length} /></span></h3>
            <ul className="grid gap-1.5">
              {list.map((i) => (
                <li key={i.id} draggable onDragStart={() => setDrag(i.id)} onDragEnd={() => { setDrag(null); setOver(null); }} className={cn("group relative cursor-grab rounded-[10px] border border-border bg-background p-3 active:cursor-grabbing", drag === i.id && "opacity-40")}>
                  <button type="button" onClick={() => onOpen?.(i.id)} className="block pr-5 text-left leading-snug after:absolute after:inset-0 after:rounded-[10px] outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/40">{i.title}</button>
                  <p className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground"><Avatar name={i.person} size="xs" />{i.source && <span className="flex min-w-0 items-center gap-1.5"><Mark logo={i.source.logo} className="size-3.5" /><span className="truncate">{i.source.name}</span></span>}<span className="ml-auto flex items-center gap-1 tabular-nums"><HugeiconsIcon icon={ArrowUp01Icon} aria-hidden className="size-3" />{i.votes}<span className="sr-only"> votes</span></span></p>
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Move ${i.title}`} className="absolute right-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-md text-muted-foreground opacity-0 hover:bg-muted focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden className="size-3.5" /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-40">{columns.filter((x) => x.id !== c.id).map((x) => <DropdownMenuItem key={x.id} onSelect={() => move(i.id, x.id)}>Move to {x.label}</DropdownMenuItem>)}</DropdownMenuContent>
                  </DropdownMenu>
                </li>
              ))}
              {!list.length && <li className="rounded-[10px] border border-dashed border-border py-6 text-center text-xs text-muted-foreground">Nothing here</li>}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
