"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface FormStep {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
  /** Return a message to stay on this step. */
  check?: () => string | undefined;
}

export interface MultiStepFormProps { label: string; steps: FormStep[]; submitLabel?: string; onSubmit: () => Promise<void>; done?: React.ReactNode; className?: string }

export function MultiStepForm({ label, steps, submitLabel = "Send", onSubmit, done, className }: MultiStepFormProps) {
  const [at, setAt] = React.useState(0);
  const [far, setFar] = React.useState(0);
  const [error, setError] = React.useState<string>();
  const [phase, setPhase] = React.useState<"idle" | "sending" | "sent">("idle");
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const step = steps[at];
  const last = at === steps.length - 1;
  React.useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [at]);
  const go = (next: number) => { moved.current = true; setError(undefined); setAt(next); setFar(Math.max(far, next)); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = step.check?.();
    if (problem) return setError(problem);
    if (!last) return go(at + 1);
    setPhase("sending");
    try {
      await onSubmit();
      setPhase("sent");
    } catch (reason) {
      setPhase("idle");
      setError(reason instanceof Error ? reason.message : "It did not go through. Try again.");
    }
  }

  if (phase === "sent") return <div role="status" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground grid min-h-64 place-content-center p-6 text-center", className)}>{done ?? <p className="font-medium">Thank you, we got it.</p>}</div>;
  return (
    <form noValidate aria-label={label} onSubmit={submit} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <ol className="relative flex border-b border-border">
        <SlidingHighlight as="li" className="after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-foreground" />
        {steps.map((s, i) => (
          <li key={s.id} className="min-w-0 flex-1">
            <button type="button" disabled={i > far} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className={cn("relative flex h-10 w-full items-center justify-center gap-2 px-2 transition-colors outline-none focus-visible:bg-muted", i === at ? "font-medium" : "text-muted-foreground", i <= far && i !== at && "hover:text-foreground")}>
              {i < at ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5 shrink-0" /> : <span className="text-xs tabular-nums text-muted-foreground">{i + 1}</span>}
              <span className={cn("truncate", i !== at && "max-sm:sr-only")}>{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="min-h-56 p-5"><h3 ref={heading} tabIndex={-1} className="text-sm font-medium outline-none">{step.title}</h3>{step.description && <p className="mt-1 text-muted-foreground">{step.description}</p>}<div className="mt-4">{step.content}</div></div>
      <footer className="flex items-center gap-2 border-t border-border p-3">
        {at > 0 && <Button variant="ghost" onClick={() => go(at - 1)}>Back</Button>}
        <p role="alert" className="min-w-0 flex-1 px-1 text-xs text-red-600 dark:text-red-400">{error}</p>
        <Button type="submit" loading={phase === "sending"}>{last ? submitLabel : "Continue"}</Button>
      </footer>
    </form>
  );
}
