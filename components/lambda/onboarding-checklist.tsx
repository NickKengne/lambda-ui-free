"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface OnboardingChecklistProps {
  title: string;
  steps: { id: string; label: string; description: string; action: string }[];
  /** Ids of the finished steps. */
  done: string[];
  /** Start the step here. Add its id to done once it is really finished. */
  onStart: (id: string) => void;
  /** Shown when nothing is left. */
  doneLabel?: string;
  className?: string;
}

/** One step open at a time, starting with the first one left. */
export function OnboardingChecklist({ title, steps, done, onStart, doneLabel = "You are all set", className }: OnboardingChecklistProps) {
  const id = React.useId();
  const next = steps.find((step) => !done.includes(step.id))?.id;
  const [picked, setPicked] = React.useState<string | null | undefined>(undefined);
  const count = steps.filter((step) => done.includes(step.id)).length;
  const [last, setLast] = React.useState(count);
  // Finishing a step moves on to the next one
  if (last !== count) {
    setLast(count);
    setPicked(undefined);
  }
  const open = picked === undefined ? next : picked;

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full overflow-hidden rounded-[10px] border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center gap-3 px-3.5 py-3">
        <h2 id={`${id}-title`} className="flex-1 font-medium">{next ? title : doneLabel}</h2>
        <span className="text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={`${count} of ${steps.length}`} /></span>
        <span role="progressbar" aria-label={title} aria-valuenow={count} aria-valuemin={0} aria-valuemax={steps.length} className="h-1 w-16 overflow-hidden rounded-full bg-foreground/10">
          <span className="block h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(count / steps.length) * 100}%` }} />
        </span>
      </header>
      <ol>
        {steps.map((step) => {
          const finished = done.includes(step.id);
          const isOpen = open === step.id;
          return (
            <li key={step.id} className="border-t border-border">
              <button type="button" aria-expanded={isOpen} aria-controls={`${id}-${step.id}`} onClick={() => setPicked(isOpen ? null : step.id)} className="flex h-10 w-full items-center gap-2.5 px-3.5 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted">
                <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border transition-colors", finished ? "border-foreground bg-foreground text-background" : "border-foreground/30")}>
                  {finished && <HugeiconsIcon icon={Tick02Icon} className="size-3" />}
                </span>
                <span className={cn("flex-1", finished && "text-muted-foreground line-through decoration-foreground/30")}>{step.label}</span>
                {finished && <span className="sr-only">Done</span>}
                <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", isOpen && "rotate-180")} />
              </button>
              <div id={`${id}-${step.id}`} hidden={!isOpen} className="pb-3.5 pl-10 pr-3.5">
                <p className="leading-relaxed text-muted-foreground">{step.description}</p>
                {!finished && <Button size="sm" className="mt-2.5" onClick={() => onStart(step.id)}>{step.action}</Button>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
