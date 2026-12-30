"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { AiAnswer } from "@/components/lambda/ai-answer";
import { isBusy, useReply, type Answer, type Source } from "@/components/lambda/ai-kit";
import { Kbd } from "@/components/lambda/kbd";
import { cn } from "@/lib/utils";

export interface SearchResult { id: string; title: string; detail?: string; group: string; keywords?: string }

export interface AiSearchBarProps {
  results: SearchResult[];
  onSelect: (result: SearchResult) => void;
  onAsk: (question: string, signal: AbortSignal) => Answer;
  placeholder?: string;
  /** Per group. */
  limit?: number;
  className?: string;
}

export function AiSearchBar({ results, onSelect, onAsk, placeholder = "Search or ask", limit = 3, className }: AiSearchBarProps) {
  const id = React.useId();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [asked, setAsked] = React.useState<{ question: string; sources?: Source[] } | null>(null);
  const reply = useReply();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = results.filter((r) => words.every((w) => `${r.title} ${r.detail ?? ""} ${r.keywords ?? ""}`.toLowerCase().includes(w)));
  const groups = Array.from(new Set(results.map((r) => r.group))).map((name) => ({ name, items: hits.filter((r) => r.group === name).slice(0, limit) })).filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);
  // Nothing found: the question itself is the only choice left
  const index = Math.min(active, flat.length - 1);

  function ask() {
    const question = query.trim();
    if (!question) return;
    reply.start((signal) => {
      const answer = onAsk(question, signal);
      setAsked({ question, sources: answer.sources });
      return answer.stream;
    });
  }

  const busy = isBusy(reply.status);

  return (
    <section aria-label="Search" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex h-11 items-center gap-2.5 px-3.5">
        <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          role="combobox"
          aria-label={placeholder}
          aria-expanded={flat.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={flat[index] ? `${id}-${flat[index].id}` : undefined}
          aria-describedby={`${id}-hint`}
          autoComplete="off"
          placeholder={placeholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); if (asked) { reply.reset(); setAsked(null); } }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown" && flat.length) setActive((index + 1) % flat.length);
            else if (e.key === "ArrowUp" && flat.length) setActive((index - 1 + flat.length) % flat.length);
            // Tab asks once, then goes back to moving focus
            else if (e.key === "Tab" && !e.shiftKey && query.trim() && !asked) ask();
            else if (e.key === "Enter") flat[index] ? onSelect(flat[index]) : ask();
            else if (e.key === "Escape" && query) { setQuery(""); reply.reset(); setAsked(null); }
            else return;
            e.preventDefault();
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-sm"
        />
        <span id={`${id}-hint`} className="sr-only">Press Tab to ask the assistant</span>
        {query.trim() && (
          <button type="button" onClick={busy ? reply.stop : ask} className="flex h-7 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
            {busy ? "Stop" : <>Ask AI <Kbd keys={["Tab"]} /></>}
          </button>
        )}
      </div>
      {asked && <div className="border-t border-border bg-muted/30 p-4"><AiAnswer text={reply.text} status={reply.status} sources={asked.sources} onRetry={ask} /></div>}
      <div id={`${id}-list`} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto border-t border-border p-1.5">
        {groups.map((group) => (
          <div key={group.name} role="group" aria-labelledby={`${id}-${group.name}`}>
            <p id={`${id}-${group.name}`} className="px-2 pb-1 pt-2 text-xs text-muted-foreground">{group.name}</p>
            {group.items.map((item) => {
              const on = flat[index]?.id === item.id;
              return (
                <div key={item.id} id={`${id}-${item.id}`} role="option" aria-selected={on} onPointerMove={() => setActive(flat.indexOf(item))} onPointerDown={(e) => e.preventDefault()} onClick={() => onSelect(item)} className={cn("flex cursor-default select-none items-center gap-3 rounded-md px-2 py-1.5", on && "bg-muted")}>
                  <span className="truncate">{item.title}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">{item.detail}</span>
                </div>
              );
            })}
          </div>
        ))}
        {!flat.length && !asked && <p className="px-2 py-6 text-center text-muted-foreground">Nothing has these words. Press Enter to ask.</p>}
      </div>
    </section>
  );
}
