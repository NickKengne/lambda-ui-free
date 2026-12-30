"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface AiFeatureLaunchProps {
  label: string;
  /** Two to four. The demo starts again each time its step opens. */
  steps: { title: string; text: string; demo: React.ReactNode }[];
  finishLabel?: string;
  onFinish: () => void;
  onDismiss: () => void;
  className?: string;
}

export function AiFeatureLaunch({ label, steps, finishLabel = "Try it", onFinish, onDismiss, className }: AiFeatureLaunchProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(0);
  const step = steps[at];
  const last = at === steps.length - 1;

  return (
    <section aria-label={label} className={cn("relative w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground shadow-lg", className)}>
      <div aria-hidden className="relative h-44 overflow-hidden border-b border-border bg-muted/60">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.15 }} className="grid size-full place-items-center p-6">{step.demo}</motion.div>
        </AnimatePresence>
      </div>
      <Button variant="ghost" size="icon" aria-label="Close" onClick={onDismiss} className="absolute right-2 top-2 size-7 rounded-md"><HugeiconsIcon icon={Cancel01Icon} aria-hidden /></Button>
      <div className="p-4">
        <div aria-live="polite" id={id} className="min-h-[84px]">
          <p className="text-xs text-muted-foreground">{label}<span className="sr-only">, {at + 1} of {steps.length}</span></p>
          <h3 className="mt-1 text-sm font-medium">{step.title}</h3>
          <p className="mt-1 leading-relaxed text-muted-foreground">{step.text}</p>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <div className="mr-auto flex">
            {steps.map((s, i) => (
              <button key={s.title} type="button" aria-label={s.title} aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)} className="grid h-7 place-items-center rounded px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
                <span className={cn("block h-1.5 rounded-full transition-[width,background-color] motion-reduce:transition-none", i === at ? "w-4 bg-foreground" : "w-1.5 bg-foreground/20")} />
              </button>
            ))}
          </div>
          {at > 0 && <Button variant="ghost" size="sm" onClick={() => setAt(at - 1)}>Back</Button>}
          <Button size="sm" onClick={() => (last ? onFinish() : setAt(at + 1))}>{last ? finishLabel : "Next"}</Button>
        </div>
      </div>
    </section>
  );
}
