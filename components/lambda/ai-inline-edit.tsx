"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon, ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { Diff, isBusy, useReply } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { Kbd } from "@/components/lambda/kbd";
import { cn } from "@/lib/utils";

export interface AiInlineEditProps {
  label: string;
  defaultValue: string;
  onValueChange?: (text: string) => void;
  /** Rewrites the selected passage. */
  onRewrite: (passage: string, instruction: string, signal: AbortSignal) => AsyncIterable<string>;
  /** One click instructions. */
  presets?: string[];
  className?: string;
}

export function AiInlineEdit({ label, defaultValue, onValueChange, onRewrite, presets = ["Shorter", "Clearer", "Fix the grammar"], className }: AiInlineEditProps) {
  const [text, setText] = React.useState(defaultValue);
  const [range, setRange] = React.useState<[number, number]>([0, 0]);
  const [asking, setAsking] = React.useState(false);
  const [instruction, setInstruction] = React.useState("");
  const field = React.useRef<HTMLTextAreaElement>(null);
  const accept = React.useRef<HTMLButtonElement>(null);
  const reply = useReply();
  const busy = isBusy(reply.status);
  const [start, end] = range;
  const passage = text.slice(start, end);
  const selected = !!passage.trim();
  const done = reply.status === "done" && !!reply.text;

  React.useEffect(() => {
    if (done) accept.current?.focus();
  }, [done]);

  function close(next = text, caret: [number, number] = range) {
    reply.reset();
    setAsking(false);
    setInstruction("");
    setText(next);
    setRange(caret);
    if (next !== text) onValueChange?.(next);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(...caret);
    });
  }

  const rewrite = (how: string) => {
    if (!how.trim()) return;
    setInstruction(how);
    reply.start((signal) => onRewrite(passage, how, signal));
  };

  const prose = "whitespace-pre-wrap break-words p-4 text-base leading-7 md:text-sm md:leading-7";

  return (
    <section
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !asking && field.current) {
          // Read now: the select event can come after the key
          const { selectionStart: from, selectionEnd: to } = field.current;
          e.preventDefault();
          if (!text.slice(from, to).trim()) return;
          setRange([from, to]);
          setAsking(true);
        } else if (e.key === "Escape" && asking) close();
      }}
      className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}
    >
      {asking ? (
        <div className={prose}>
          {text.slice(0, start)}
          {done ? <Diff before={passage} after={reply.text} /> : (
            <><span className={cn("rounded-sm bg-sky-500/15 transition-opacity", reply.status !== "idle" && "opacity-40")}>{passage}</span>{reply.text && <span className="bg-emerald-500/10"> {reply.text}</span>}</>
          )}
          {text.slice(end)}
        </div>
      ) : (
        <div className="grid">
          <div aria-hidden className={cn(prose, "invisible col-start-1 row-start-1")}>{text}{"\n"}</div>
          <textarea ref={field} aria-label={label} value={text} onChange={(e) => { setText(e.target.value); onValueChange?.(e.target.value); }} onSelect={(e) => setRange([e.currentTarget.selectionStart, e.currentTarget.selectionEnd])} className={cn(prose, "col-start-1 row-start-1 resize-none overflow-hidden bg-transparent outline-none")} />
        </div>
      )}
      <div className="min-h-11 border-t border-border p-1.5">
        {!asking ? (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" disabled={!selected} onClick={() => setAsking(true)} className="h-8"><HugeiconsIcon icon={AiMagicIcon} aria-hidden /> Edit with AI</Button>
            <span className="ml-auto flex items-center gap-2 pr-2 text-xs text-muted-foreground">{selected ? <Kbd keys={["⌘", "K"]} /> : "Select a passage"}</span>
          </div>
        ) : reply.status === "idle" || reply.status === "error" || reply.status === "stopped" ? (
          <form onSubmit={(e) => { e.preventDefault(); rewrite(instruction); }} className="grid gap-1.5">
            {reply.status === "error" && <p role="alert" className="px-2.5 pt-1 text-red-600 dark:text-red-400">The rewrite failed. Try again.</p>}
            <div className="flex items-center gap-1.5">
              <input autoFocus aria-label="How should it change?" placeholder="How should it change?" value={instruction} onChange={(e) => setInstruction(e.target.value)} className="h-8 min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
              <Button type="submit" size="icon" aria-label="Rewrite" disabled={!instruction.trim()}><HugeiconsIcon icon={ArrowUp02Icon} aria-hidden /></Button>
            </div>
            <div className="flex flex-wrap gap-1.5 px-1 pb-1">{presets.map((p) => <Button key={p} variant="secondary" size="sm" onClick={() => rewrite(p)}>{p}</Button>)}</div>
          </form>
        ) : (
          <div className="flex items-center gap-1.5">
            <span role="status" className="min-w-0 flex-1 truncate px-2.5 text-muted-foreground">{busy ? "Rewriting" : instruction}</span>
            {busy ? <Button variant="secondary" size="sm" onClick={reply.stop}>Stop</Button> : (
              <>
                <Button variant="ghost" size="sm" onClick={() => rewrite(instruction)}>Again</Button>
                <Button variant="ghost" size="sm" onClick={() => close()}>Discard</Button>
                <Button ref={accept} size="sm" onClick={() => close(text.slice(0, start) + reply.text + text.slice(end), [start, start + reply.text.length])}>Accept</Button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
