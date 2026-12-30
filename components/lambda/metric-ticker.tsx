"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDownRight01Icon, ArrowUpRight01Icon, PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface MetricTickerProps {
  label: string;
  items: { name: string; value: string; /** In percent. */ change: number; /** Set when a decrease is good news. */ lowerIsBetter?: boolean }[];
  /** Seconds for one full pass. */
  duration?: number;
  className?: string;
}

/** Numbers passing by on one line. Stops under the pointer, or with its button. */
export function MetricTicker({ label, items, duration = 30, className }: MetricTickerProps) {
  const [paused, setPaused] = React.useState(false);
  const list = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} className={cn("flex shrink-0", copy && "motion-reduce:hidden")}>
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2 whitespace-nowrap border-r border-border px-4">
          <span className="text-muted-foreground">{item.name}</span>
          <span className="font-medium tabular-nums">{item.value}</span>
          <span className={cn("inline-flex items-center text-xs tabular-nums", item.change >= 0 !== !!item.lowerIsBetter ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
            <HugeiconsIcon icon={item.change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" />
            <span className="sr-only">{item.change >= 0 ? "Up" : "Down"} </span>
            {Math.abs(item.change)}%
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div role="group" aria-label={label} className={cn("group flex h-10 w-full overflow-hidden rounded-[10px] border border-border bg-background text-[13px] text-foreground", className)}>
      <style>{"@keyframes lambda-ticker { to { transform: translateX(-50%) } }"}</style>
      <div className="flex min-w-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto">
        <div
          style={{ animationDuration: `${duration}s`, animationPlayState: paused ? "paused" : undefined }}
          className="flex w-max [animation:lambda-ticker_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:[animation-name:none]"
        >
          {list(false)}
          {list(true)}
        </div>
      </div>
      <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={() => setPaused((v) => !v)} className="grid w-9 shrink-0 place-items-center border-l border-border text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted motion-reduce:hidden">
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} aria-hidden className="size-3.5" />
      </button>
    </div>
  );
}
