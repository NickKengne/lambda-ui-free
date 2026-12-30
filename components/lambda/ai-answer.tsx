"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, RefreshIcon, ThumbsDownIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons";
import { isBusy, Mark, RichText, type ReplyStatus, type Source } from "@/components/lambda/ai-kit";
import { CopyButton } from "@/components/lambda/copy-button";
import { TextShimmer } from "@/components/lambda/text-shimmer";
import { cn } from "@/lib/utils";

export interface AiAnswerProps {
  text: string;
  status?: ReplyStatus;
  sources?: Source[];
  /** How the model got there, folded under one line. */
  thought?: string;
  onRetry?: () => void;
  onFeedback?: (value: "good" | "bad" | null) => void;
  /** Questions to ask next. */
  followUps?: string[];
  onFollowUp?: (question: string) => void;
  className?: string;
}

const tool = "grid size-7 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 aria-pressed:text-foreground aria-pressed:bg-muted";

export function AiAnswer({ text, status = "done", sources, thought, onRetry, onFeedback, followUps, onFollowUp, className }: AiAnswerProps) {
  const [active, setActive] = React.useState<number | null>(null);
  const [vote, setVote] = React.useState<"good" | "bad" | null>(null);
  const busy = isBusy(status);

  const rate = (value: "good" | "bad") => {
    const next = vote === value ? null : value;
    setVote(next);
    onFeedback?.(next);
  };

  return (
    <div className={cn("grid w-full min-w-0 gap-3 text-[13px] text-foreground", className)}>
      <span role="status" className="sr-only">{status === "thinking" ? "Thinking" : status === "writing" ? "Writing" : status === "done" ? "Answer ready" : status === "stopped" ? "Stopped" : ""}</span>
      {status === "thinking" ? <TextShimmer>Thinking</TextShimmer> : thought && (
        <details className="group">
          <summary className="flex w-fit cursor-default list-none items-center gap-1 rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-details-marker]:hidden">
            How it got there
            <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
          </summary>
          <p className="mt-2 border-l border-border pl-3 leading-relaxed text-muted-foreground">{thought}</p>
        </details>
      )}
      {!!sources?.length && status !== "thinking" && (
        <ol aria-label="Sources" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-0.5 [scrollbar-width:none]">
          {sources.map((source, i) => (
            <li key={source.title} className="w-40 shrink-0">
              <a
                href={source.url ?? "#"}
                onClick={(e) => !source.url && e.preventDefault()}
                target={source.url ? "_blank" : undefined}
                rel="noopener noreferrer"
                onMouseEnter={() => setActive(i + 1)}
                onMouseLeave={() => setActive(null)}
                className={cn("block rounded-lg border bg-background px-2.5 py-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", active === i + 1 ? "border-foreground/40" : "border-border")}
              >
                <span className="block truncate text-xs font-medium">{source.title}</span>
                <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Mark logo={source.logo} className="size-3.5" />
                  <span className="min-w-0 flex-1 truncate">{source.site}</span>
                  <span className="tabular-nums">{i + 1}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
      {text && <RichText text={text} sources={sources} active={active} onActiveChange={setActive} writing={status === "writing"} />}
      {status === "stopped" && <p className="text-xs text-muted-foreground">Stopped before the end.</p>}
      {status === "error" && <p role="alert" className="text-red-600 dark:text-red-400">The answer was cut off. Check the connection and try again.</p>}
      {!busy && status !== "idle" && (
        <div className="-ml-1.5 flex items-center gap-0.5">
          {text && <CopyButton value={text.replace(/ ?\[\d+\]/g, "")} className="size-7 rounded-md" />}
          {onRetry && <button type="button" aria-label="Answer again" onClick={onRetry} className={tool}><HugeiconsIcon icon={RefreshIcon} aria-hidden className="size-3.5" /></button>}
          {onFeedback && text && (
            <>
              <button type="button" aria-label="Good answer" aria-pressed={vote === "good"} onClick={() => rate("good")} className={tool}><HugeiconsIcon icon={ThumbsUpIcon} aria-hidden className="size-3.5" /></button>
              <button type="button" aria-label="Bad answer" aria-pressed={vote === "bad"} onClick={() => rate("bad")} className={tool}><HugeiconsIcon icon={ThumbsDownIcon} aria-hidden className="size-3.5" /></button>
            </>
          )}
        </div>
      )}
      {status === "done" && !!followUps?.length && (
        <ul aria-label="Ask next" className="border-t border-border">
          {followUps.map((question) => (
            <li key={question} className="border-b border-border last:border-b-0">
              <button type="button" onClick={() => onFollowUp?.(question)} className="flex w-full items-center justify-between gap-3 rounded-md py-2 text-left text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
                {question}
                <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
