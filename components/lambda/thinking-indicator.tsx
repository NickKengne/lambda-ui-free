"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface ThinkingIndicatorProps {
  /** Shown one after the other while it works. */
  words?: string[];
  /** Tokens used so far. */
  tokens?: number;
  /** Turn off to freeze it on its last state. */
  active?: boolean;
  /** Written once it is over. */
  doneLabel?: string;
  onStop?: () => void;
  color?: string;
  className?: string;
}

const WORDS = ["Reading", "Thinking", "Comparing", "Writing"];
const clock = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

export function ThinkingIndicator({ words = WORDS, tokens, active = true, doneLabel = "Done in", onStop, color = "#d97757", className }: ThinkingIndicatorProps) {
  const [seconds, setSeconds] = React.useState(0);
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (!active) return;
    setSeconds(0);
    const start = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [active]);
  const word = words[Math.floor(seconds / 3) % words.length];
  return (
    <div className={cn("flex h-6 items-center gap-2.5 text-[13px] text-foreground", className)}>
      <svg aria-hidden viewBox="0 0 20 20" className="size-4 shrink-0 overflow-visible" style={{ color }}>
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45} 10 10)`}><motion.rect
            x="8.9" width="2.2" rx="1.1" fill="currentColor" initial={false}
            animate={active && !reduced ? { height: [4, 7.5, 4], y: [3.5, 0, 3.5], opacity: [0.55, 1, 0.55] } : { height: 5, y: 2, opacity: 1 }}
            transition={active && !reduced ? { duration: 1.3, repeat: Infinity, delay: (i % 4) * 0.16, ease: "easeInOut" } : { duration: 0.2 }}
          /></g>
        ))}
      </svg>
      <span role="status" className="sr-only">{active ? "Working" : `${doneLabel} ${clock(seconds)}`}</span>
      <span aria-hidden className="relative inline-flex h-6 items-center overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={active ? word : "done"} className="whitespace-nowrap font-medium" initial={{ y: reduced ? 0 : 14, opacity: 0, filter: "blur(3px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: reduced ? 0 : -14, opacity: 0, filter: "blur(3px)" }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>{active ? `${word}...` : doneLabel}</motion.span>
        </AnimatePresence>
      </span>
      <span aria-hidden className="flex items-center gap-2 tabular-nums text-muted-foreground"><AnimatedCounter value={clock(seconds)} />{tokens !== undefined && <><span>·</span><span><AnimatedCounter value={tokens} /> tokens</span></>}</span>
      {active && onStop && <button type="button" onClick={onStop} className="ml-auto rounded-md px-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">Stop</button>}
    </div>
  );
}
