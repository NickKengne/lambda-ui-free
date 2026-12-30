"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, PencilEdit02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { ChipGroup } from "@/components/lambda/chip-group";
import { Switch } from "@/components/lambda/switch";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface Memory { id: string; text: string; topic: string; date: string }

export interface AgentMemoryProps {
  memories: Memory[];
  onMemoriesChange: (memories: Memory[]) => void;
  enabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  className?: string;
}

export function AgentMemory({ memories, onMemoriesChange, enabled = true, onEnabledChange, className }: AgentMemoryProps) {
  const id = React.useId();
  const [query, setQuery] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [editing, setEditing] = React.useState<{ id: string; text: string } | null>(null);
  const search = React.useRef<HTMLInputElement>(null);
  const latest = React.useRef(memories);
  latest.current = memories;
  const topics = Array.from(new Set(memories.map((m) => m.topic)));
  const kept = picked.filter((t) => topics.includes(t));
  const shown = memories.filter((m) => (!kept.length || kept.includes(m.topic)) && m.text.toLowerCase().includes(query.trim().toLowerCase()));

  function forget(memory: Memory) {
    const index = memories.indexOf(memory);
    onMemoriesChange(memories.filter((m) => m.id !== memory.id));
    // The button is gone with its row: the keyboard needs a place to go on from
    search.current?.focus();
    undoToast({ title: `Forgot: ${memory.text}`, onUndo: () => onMemoriesChange([...latest.current.slice(0, index), memory, ...latest.current.slice(index)]) });
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.text.trim()) return;
    onMemoriesChange(memories.map((m) => (m.id === editing.id ? { ...m, text: editing.text.trim() } : m)));
    setEditing(null);
  }

  const tool = "grid size-7 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40";

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-start justify-between gap-4 p-4">
        <div>
          <h3 id={`${id}-title`} className="font-medium">Memory</h3>
          <p id={`${id}-note`} className="mt-0.5 text-muted-foreground">{enabled ? "The assistant uses these facts in every chat." : "Off. Nothing new is saved or used."}</p>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} aria-labelledby={`${id}-title`} aria-describedby={`${id}-note`} />
      </header>
      <div className={cn("transition-opacity", !enabled && "opacity-50")}>
        <div className="flex h-10 items-center gap-2 border-y border-border px-4 focus-within:bg-muted/40">
          <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <input ref={search} type="search" aria-label="Search memories" placeholder="Search memories" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
          <span className="text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={shown.length} /></span>
        </div>
        <div className="px-4 pt-3"><ChipGroup aria-label="Topics" options={topics.map((t) => ({ value: t, label: t }))} onValueChange={setPicked} /></div>
        <ul className="max-h-72 overflow-y-auto px-2 py-2">
          {shown.map((m) => (
            <li key={m.id} className="group rounded-lg px-2 py-2 hover:bg-muted/50">
              {editing?.id === m.id ? (
                <form onSubmit={save} className="grid gap-2">
                  <textarea autoFocus rows={2} aria-label="Edit the memory" value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} onKeyDown={(e) => { if (e.key === "Escape") setEditing(null); else if (e.key === "Enter" && !e.shiftKey) save(e); }} className="resize-none rounded-lg border border-border bg-background px-2.5 py-1.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/40 md:text-[13px]" />
                  <div className="flex justify-end gap-1.5"><Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button><Button size="sm" type="submit">Save</Button></div>
                </form>
              ) : (
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1"><p className="leading-relaxed">{m.text}</p><p className="text-xs text-muted-foreground">{m.topic}, {m.date}</p></div>
                  <div className="flex opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                    <button type="button" aria-label={`Edit: ${m.text}`} onClick={() => setEditing({ id: m.id, text: m.text })} className={tool}><HugeiconsIcon icon={PencilEdit02Icon} aria-hidden className="size-3.5" /></button>
                    <button type="button" aria-label={`Forget: ${m.text}`} onClick={() => forget(m)} className={tool}><HugeiconsIcon icon={Delete02Icon} aria-hidden className="size-3.5" /></button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {!shown.length && <li className="px-2 py-8 text-center text-muted-foreground">{memories.length ? "Nothing matches." : "Nothing saved yet."}</li>}
        </ul>
      </div>
    </section>
  );
}
