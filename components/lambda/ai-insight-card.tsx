"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon, ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { isBusy, RichText, useReply } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { TextShimmer } from "@/components/lambda/text-shimmer";
import { cn } from "@/lib/utils";

export interface InsightDriver { label: string; /** Its share of the change, in points. */ impact: number }

export interface AiInsightCardProps {
  label: string;
  value: string;
  /** In percent, against the period before. */
  change: number;
  lowerIsBetter?: boolean;
  period: string;
  values: number[];
  /** Points of the chart worth a number, by index. */
  notes?: { at: number; text: string }[];
  drivers: InsightDriver[];
  onExplain: (signal: AbortSignal) => AsyncIterable<string>;
  className?: string;
}

export function AiInsightCard({ label, value, change, lowerIsBetter, period, values, notes = [], drivers, onExplain, className }: AiInsightCardProps) {
  const reply = useReply();
  const open = reply.status !== "idle";
  const good = change >= 0 !== !!lowerIsBetter;
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const at = (i: number) => [(i / Math.max(1, values.length - 1)) * 100, 90 - ((values[i] - low) / (high - low || 1)) * 74];
  const line = values.map((_, i) => at(i).join(",")).join(" L");
  const peak = Math.max(...drivers.map((d) => Math.abs(d.impact)), 0.01);

  return (
    <section aria-label={label} className={cn("w-full rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex items-start justify-between gap-3 p-4 pb-0">
        <div>
          <h3 className="text-muted-foreground">{label}</h3>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-medium tracking-tight"><AnimatedCounter value={value} rollIn /></span>
            <span className={cn("inline-flex items-center gap-0.5 text-xs tabular-nums", good ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
              <HugeiconsIcon icon={change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" /><span className="sr-only">{change >= 0 ? "Up" : "Down"}</span>{Math.abs(change)}%
            </span>
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => (open ? reply.reset() : reply.start(onExplain))}>{open ? "Close" : <><HugeiconsIcon icon={AiMagicIcon} aria-hidden /> Explain</>}</Button>
      </div>
      <div className="relative mt-3 h-24">
        <svg role="img" aria-label={`${label}, ${period}: ${change >= 0 ? "up" : "down"} ${Math.abs(change)}%`} viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
          <path d={`M${line} L100,100 L0,100 Z`} className="fill-foreground/[.05]" />
          <path d={`M${line}`} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={1.5} strokeLinejoin="round" className="stroke-foreground/70" />
        </svg>
        {open && notes.map((note, i) => {
          const [x, y] = at(note.at);
          return <span key={note.at} aria-hidden style={{ left: `${x}%`, top: `${y}%` }} className="absolute grid size-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-foreground text-[10px] font-medium text-background ring-2 ring-background animate-in fade-in-0 zoom-in-75 motion-reduce:animate-none">{i + 1}</span>;
        })}
      </div>
      {!open && <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">{period}</p>}
      {open && (
        <div className="grid gap-4 border-t border-border p-4">
          {reply.status === "thinking" ? <TextShimmer>Looking for the reason</TextShimmer> : <RichText text={reply.text} writing={reply.status === "writing"} />}
          {reply.status === "error" && <p role="alert" className="text-red-600 dark:text-red-400">No explanation came back. Close and try again.</p>}
          {!isBusy(reply.status) && reply.status !== "error" && (
            <div className="grid gap-4 animate-in fade-in-0 motion-reduce:animate-none">
              {notes.length > 0 && <ol className="grid gap-1 text-xs text-muted-foreground">{notes.map((n, i) => <li key={n.at}><span className="font-medium text-foreground">{i + 1}</span> {n.text}</li>)}</ol>}
              <ul aria-label="What moved it" className="grid gap-2">
                {drivers.map((d) => (
                  <li key={d.label} className="grid grid-cols-[minmax(0,1fr)_96px_44px] items-center gap-3">
                    <span className="truncate">{d.label}</span>
                    {/* Losses go left of the middle, gains go right */}
                    <span aria-hidden className="relative h-1.5 rounded-full bg-foreground/[.06]"><span className={cn("absolute inset-y-0 rounded-full", d.impact >= 0 ? "left-1/2 bg-emerald-600 dark:bg-emerald-500" : "right-1/2 bg-red-500")} style={{ width: `${(Math.abs(d.impact) / peak) * 50}%` }} /></span>
                    <span className="text-right text-xs tabular-nums text-muted-foreground">{d.impact > 0 ? "+" : d.impact < 0 ? "−" : ""}{Math.abs(d.impact)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
