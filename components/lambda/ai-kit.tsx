"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Globe02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface Source { title: string; site: string; url?: string; logo?: React.ReactNode }
/** What an AI block expects back: text that arrives in pieces, and what it is based on. */
export interface Answer { stream: AsyncIterable<string>; sources?: Source[]; thought?: string }
export type ReplyStatus = "idle" | "thinking" | "writing" | "done" | "stopped" | "error";

export const isBusy = (status: ReplyStatus) => status === "thinking" || status === "writing";

/** Reads a stream of text, and can stop it. Starting again cancels the one before. */
export function useReply() {
  const [state, setState] = React.useState<{ text: string; status: ReplyStatus }>({ text: "", status: "idle" });
  const job = React.useRef<AbortController | null>(null);

  React.useEffect(() => () => job.current?.abort(), []);

  const start = React.useCallback(async (ask: (signal: AbortSignal) => AsyncIterable<string>) => {
    job.current?.abort();
    const me = new AbortController();
    job.current = me;
    let text = "";
    setState({ text, status: "thinking" });
    try {
      const reader = ask(me.signal)[Symbol.asyncIterator]();
      for (;;) {
        const { done, value } = await reader.next();
        if (me.signal.aborted) {
          void reader.return?.();
          return { text, status: "stopped" as ReplyStatus };
        }
        if (done) break;
        text += value;
        setState({ text, status: "writing" });
      }
    } catch {
      if (me.signal.aborted) return { text, status: "stopped" as ReplyStatus };
      setState({ text, status: "error" });
      return { text, status: "error" as ReplyStatus };
    }
    setState({ text, status: "done" });
    return { text, status: "done" as ReplyStatus };
  }, []);

  const stop = React.useCallback(() => {
    job.current?.abort();
    setState((s) => (isBusy(s.status) ? { ...s, status: "stopped" } : s));
  }, []);

  const reset = React.useCallback(() => {
    job.current?.abort();
    setState({ text: "", status: "idle" });
  }, []);

  return { ...state, start, stop, reset };
}

/** Holds the logo of a site, a model or an app. Without one, a plain globe. */
export function Mark({ logo, className }: { logo?: React.ReactNode; className?: string }) {
  return <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center text-foreground [&>*]:size-full", className)}>{logo ?? <HugeiconsIcon icon={Globe02Icon} className="text-muted-foreground" />}</span>;
}

export interface RichTextProps {
  /** Paragraphs, "- " and "1. " lists, ``` code, **bold**, `code` and [1] citations. */
  text: string;
  sources?: Source[];
  active?: number | null;
  onActiveChange?: (source: number | null) => void;
  /** Shows a caret after the last word. */
  writing?: boolean;
  className?: string;
}

/** The little Markdown that answers use. It never injects HTML, so model output is safe to show. */
export function RichText({ text, sources = [], active, onActiveChange, writing, className }: RichTextProps) {
  const inline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\d+\])/).map((part, i) => {
      if (/^\*\*.+\*\*$/.test(part)) return <strong key={i} className="font-medium text-foreground">{part.slice(2, -2)}</strong>;
      if (/^`.+`$/.test(part)) return <code key={i} className="rounded bg-foreground/[.06] px-1 py-px text-[.92em]">{part.slice(1, -1)}</code>;
      const n = /^\[\d+\]$/.test(part) ? Number(part.slice(1, -1)) : 0;
      const source = sources[n - 1];
      if (!source) return n && sources.length ? null : part;
      return (
        <a
          key={i}
          href={source.url ?? "#"}
          onClick={(e) => !source.url && e.preventDefault()}
          target={source.url ? "_blank" : undefined}
          rel="noopener noreferrer"
          aria-label={`Source ${n}: ${source.title}`}
          onMouseEnter={() => onActiveChange?.(n)}
          onMouseLeave={() => onActiveChange?.(null)}
          onFocus={() => onActiveChange?.(n)}
          onBlur={() => onActiveChange?.(null)}
          className={cn("mx-0.5 inline-grid h-4 min-w-4 place-items-center rounded px-1 align-[1px] text-[10px] font-medium tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", active === n ? "bg-foreground text-background" : "bg-foreground/[.08] text-muted-foreground")}
        >
          {n}
        </a>
      );
    });

  const blocks = text.split(/(```[\s\S]*?(?:```|$))/).flatMap((piece) => (piece.startsWith("```") ? [piece] : piece.split(/\n{2,}/))).filter((b) => b.trim());

  return (
    <div className={cn("grid gap-2.5 leading-relaxed text-foreground/90", writing && "[&>:last-child]:after:ml-0.5 [&>:last-child]:after:inline-block [&>:last-child]:after:h-[1em] [&>:last-child]:after:w-[2px] [&>:last-child]:after:translate-y-[2px] [&>:last-child]:after:animate-pulse [&>:last-child]:after:bg-foreground [&>:last-child]:after:content-[''] motion-reduce:[&>:last-child]:after:animate-none", className)}>
      {blocks.map((block, i) => {
        if (block.startsWith("```")) {
          const code = block.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "");
          return <pre key={i} tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><code>{code}</code></pre>;
        }
        const lines = block.trim().split("\n");
        const ordered = /^\d+\. /.test(lines[0]);
        if (ordered || lines[0].startsWith("- ")) {
          const List = ordered ? "ol" : "ul";
          return (
            <List key={i} className={cn("grid gap-1.5 pl-5 marker:text-muted-foreground", ordered ? "list-decimal" : "list-disc")}>
              {lines.map((line, l) => <li key={l} className="pl-0.5">{inline(line.replace(/^(?:- |\d+\. ?)/, ""))}</li>)}
            </List>
          );
        }
        return <p key={i}>{inline(block.trim())}</p>;
      })}
    </div>
  );
}

type Part = { kind: "same" | "add" | "remove"; text: string };

/** Longest common run of words, so a rewrite reads as edits and not as two texts. */
export function diffWords(before: string, after: string) {
  const a = before.match(/\s+|\S+/g) ?? [];
  const b = after.match(/\s+|\S+/g) ?? [];
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const runs: Part[] = [];
  const push = (kind: Part["kind"], text: string) => {
    const last = runs[runs.length - 1];
    if (last?.kind === kind) last.text += text;
    else runs.push({ kind, text });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push("same", a[i++]);
      j++;
    } else if (i < a.length && (j >= b.length || table[i + 1][j] >= table[i][j + 1])) push("remove", a[i++]);
    else push("add", b[j++]);
  }

  // Changes with less than two kept words between them become one: old words first, then the new ones
  const out: Part[] = [];
  let removed = "";
  let added = "";
  const flush = () => {
    // The spaces on both ends belong to the sentence, not to the change
    const lead = /^\s*/.exec(removed)![0] === /^\s*/.exec(added)![0] ? /^\s*/.exec(removed)![0] : "";
    const tail = /\s*$/.exec(removed)![0] === /\s*$/.exec(added)![0] ? /\s*$/.exec(removed)![0] : "";
    const cut = (text: string) => text.slice(lead.length, text.length - tail.length);
    if (lead) out.push({ kind: "same", text: lead });
    if (cut(removed)) out.push({ kind: "remove", text: cut(removed) });
    if (cut(removed) && cut(added)) out.push({ kind: "same", text: " " });
    if (cut(added)) out.push({ kind: "add", text: cut(added) });
    if (tail) out.push({ kind: "same", text: tail });
    removed = added = "";
  };
  runs.forEach((run, n) => {
    if (run.kind === "remove") removed += run.text;
    else if (run.kind === "add") added += run.text;
    else if ((removed || added) && n < runs.length - 1 && !run.text.includes("\n") && run.text.trim().split(/\s+/).length < 2) {
      removed += run.text;
      added += run.text;
    } else {
      if (removed || added) flush();
      out.push(run);
    }
  });
  if (removed || added) flush();
  return out;
}

export function Diff({ before, after }: { before: string; after: string }) {
  return (
    <>
      {diffWords(before, after).map((part, i) =>
        part.kind === "same" ? <React.Fragment key={i}>{part.text}</React.Fragment>
        : part.kind === "add" ? <ins key={i} className="rounded-sm bg-emerald-500/15 text-emerald-800 no-underline dark:text-emerald-300">{part.text}</ins>
        : <del key={i} className="rounded-sm bg-red-500/10 text-red-700/80 decoration-red-500/50 dark:text-red-300/80">{part.text}</del>
      )}
    </>
  );
}
