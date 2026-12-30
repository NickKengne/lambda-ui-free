"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { AiComposer } from "@/components/lambda/ai-composer";
import { Diff } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { TextShimmer } from "@/components/lambda/text-shimmer";
import { cn } from "@/lib/utils";

export interface PanelReply { text: string; edit?: { paragraph: number; text: string } }

export interface AiSidePanelProps {
  title: string;
  defaultParagraphs: string[];
  onParagraphsChange?: (paragraphs: string[]) => void;
  /** `about` is the paragraph people pointed at, or null for the whole page. */
  onAsk: (question: string, paragraphs: string[], about: number | null, signal: AbortSignal) => Promise<PanelReply>;
  suggestions?: string[];
  className?: string;
}

interface Turn { question: string; reply?: PanelReply; error?: boolean; before?: string; state?: "applied" | "dismissed" }

export function AiSidePanel({ title, defaultParagraphs, onParagraphsChange, onAsk, suggestions = [], className }: AiSidePanelProps) {
  const [paragraphs, setParagraphs] = React.useState(defaultParagraphs);
  const [about, setAbout] = React.useState<number | null>(null);
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const job = React.useRef<AbortController | null>(null);
  const log = React.useRef<HTMLDivElement>(null);
  const last = turns[turns.length - 1];
  const busy = !!last && !last.reply && !last.error;
  const pending = turns.find((t) => t.reply?.edit && !t.state)?.reply?.edit;

  React.useEffect(() => () => job.current?.abort(), []);
  React.useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  const patch = (index: number, change: Partial<Turn>) => setTurns((all) => all.map((t, i) => (i === index ? { ...t, ...change } : t)));

  async function ask(question: string) {
    const index = turns.length;
    const me = new AbortController();
    job.current = me;
    // One open suggestion at a time, so it is clear what Apply changes
    setTurns([...turns.map((t) => (t.reply?.edit && !t.state ? { ...t, state: "dismissed" as const } : t)), { question }]);
    try {
      const reply = await onAsk(question, paragraphs, about, me.signal);
      if (!me.signal.aborted) patch(index, { reply, before: reply.edit && paragraphs[reply.edit.paragraph] });
    } catch {
      if (!me.signal.aborted) patch(index, { error: true });
    }
  }

  function write(index: number, text: string) {
    const next = paragraphs.map((p, i) => (i === index ? text : p));
    setParagraphs(next);
    onParagraphsChange?.(next);
  }

  return (
    <div className={cn("grid w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground md:h-[480px] md:grid-cols-[1fr_300px]", className)}>
      <article className="overflow-y-auto p-5 md:p-6">
        <h3 className="mb-3 px-2 text-base font-medium">{title}</h3>
        {paragraphs.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={about === i}
            onClick={() => setAbout(about === i ? null : i)}
            className={cn("block w-full rounded-md px-2 py-1.5 text-left leading-relaxed outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", about === i ? "bg-sky-500/10" : "hover:bg-muted/60")}
          >
            {pending?.paragraph === i ? <Diff before={p} after={pending.text} /> : p}
          </button>
        ))}
      </article>
      <aside aria-label="Assistant" className="flex h-80 min-h-0 flex-col border-t border-border md:h-auto md:border-l md:border-t-0">
        <div ref={log} role="log" className="flex-1 space-y-4 overflow-y-auto p-3">
          {!turns.length && (
            <div className="grid h-full content-end gap-1.5">
              <p className="px-1 pb-1 text-muted-foreground">Ask about the page, or click a paragraph to point at it.</p>
              {suggestions.map((s) => <Button key={s} variant="secondary" size="sm" className="justify-start" onClick={() => ask(s)}>{s}</Button>)}
            </div>
          )}
          {turns.map((turn, i) => (
            <div key={i} className="grid gap-2">
              <p className="ml-auto max-w-[88%] rounded-xl bg-muted px-3 py-1.5">{turn.question}</p>
              {turn.reply ? <p className="leading-relaxed">{turn.reply.text}</p> : turn.error ? <p className="text-red-600 dark:text-red-400">{job.current?.signal.aborted ? "Stopped." : "That did not work. Ask again."}</p> : <TextShimmer>Reading the page</TextShimmer>}
              {turn.reply?.edit && (
                <div className="rounded-lg border border-border">
                  <p className="p-2.5 text-xs leading-relaxed"><Diff before={turn.before ?? ""} after={turn.reply.edit.text} /></p>
                  <div className="flex items-center justify-end gap-1.5 border-t border-border p-1.5">
                    {turn.state === "applied" ? (
                      <><span className="mr-auto pl-1 text-xs text-muted-foreground">Applied</span><Button variant="ghost" size="sm" onClick={() => { write(turn.reply!.edit!.paragraph, turn.before!); patch(i, { state: "dismissed" }); }}>Undo</Button></>
                    ) : turn.state === "dismissed" ? <span className="mr-auto px-1 py-1.5 text-xs text-muted-foreground">Not applied</span> : (
                      <><Button variant="ghost" size="sm" onClick={() => patch(i, { state: "dismissed" })}>Dismiss</Button><Button size="sm" onClick={() => { write(turn.reply!.edit!.paragraph, turn.reply!.edit!.text); patch(i, { state: "applied" }); }}>Apply</Button></>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="p-2.5 pt-0">
          <AiComposer
            placeholder="Ask about this page"
            busy={busy}
            onStop={() => { job.current?.abort(); patch(turns.length - 1, { error: true }); }}
            onSend={ask}
            tools={about !== null && (
              <span className="flex h-6 min-w-0 items-center rounded-md bg-sky-500/10 pl-2 text-xs">
                <span className="truncate">Paragraph {about + 1}</span>
                <button type="button" aria-label="Ask about the whole page" onClick={() => setAbout(null)} className="grid size-6 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" /></button>
              </span>
            )}
          />
        </div>
      </aside>
    </div>
  );
}
