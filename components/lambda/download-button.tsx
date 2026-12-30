"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface DownloadButtonProps {
  /** For example "Download". */
  label: string;
  /** Shown when it is over. */
  doneLabel?: string;
  /** Call onProgress with 0 to 100. Reject when it failed. */
  download: (onProgress: (percent: number) => void) => Promise<unknown>;
  className?: string;
}

export function DownloadButton({ label, doneLabel = "Saved", download, className }: DownloadButtonProps) {
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "failed">("idle");
  const [percent, setPercent] = React.useState(0);
  const reduced = useReducedMotion();
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  async function run() {
    if (state === "busy") return;
    clearTimeout(timer.current);
    setPercent(0);
    setState("busy");
    try {
      await download((p) => setPercent(Math.min(100, Math.max(0, p))));
      setPercent(100);
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 2400);
    } catch {
      setState("failed");
    }
  }
  const icon = { idle: Download01Icon, busy: Download01Icon, done: Tick02Icon, failed: RefreshIcon }[state];
  const text = { idle: label, busy: "", done: doneLabel, failed: "Try again" }[state];
  return (
    <motion.button
      type="button" layout={!reduced} onClick={run} aria-busy={state === "busy"} style={{ borderRadius: 10 }}
      transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
      className={cn("relative inline-flex h-9 items-center overflow-hidden border border-border bg-background px-3.5 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40", className)}
    >
      <span aria-hidden className="absolute inset-0 origin-left bg-foreground/[.09] transition-[transform,opacity] duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${state === "busy" ? percent / 100 : state === "done" ? 1 : 0})`, opacity: state === "busy" ? 1 : 0 }} />
      <motion.span layout={reduced ? false : "position"} className="relative flex items-center gap-2">
        <span className="relative grid size-4 place-items-center overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={state} initial={{ y: reduced ? 0 : -16, opacity: 0 }} animate={state === "busy" && !reduced ? { y: [-14, 14], opacity: 1, transition: { y: { duration: 0.8, repeat: Infinity, ease: "easeInOut" } } } : { y: 0, opacity: 1 }} exit={{ y: reduced ? 0 : 16, opacity: 0 }}><HugeiconsIcon icon={icon} aria-hidden className="size-4" /></motion.span>
          </AnimatePresence>
        </span>
        <span role="status">{state === "busy" ? <AnimatedCounter value={`${Math.round(percent)}%`} /> : text}</span>
      </motion.span>
    </motion.button>
  );
}
