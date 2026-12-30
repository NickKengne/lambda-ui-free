import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface StepperProps extends React.HTMLAttributes<HTMLOListElement> {
  steps: { title: string; description?: string }[];
  /** Index of the current step. */
  current: number;
}

export function Stepper({ steps, current, className, ...props }: StepperProps) {
  return (
    <ol className={cn("w-full", className)} {...props}>
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step.title} aria-current={active ? "step" : undefined} className="relative flex gap-3 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span aria-hidden className={cn("absolute bottom-0 left-[9.5px] top-5 w-px", done ? "bg-foreground" : "bg-border")} />
            )}
            <span
              aria-hidden
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border text-[10px] font-medium tabular-nums",
                done && "border-foreground bg-foreground text-background",
                active && "border-foreground text-foreground",
                !done && !active && "border-border text-muted-foreground"
              )}
            >
              {done ? <HugeiconsIcon icon={Tick02Icon} className="size-3" /> : i + 1}
            </span>
            <div className="text-[13px] leading-5">
              <p className={cn("font-medium", done || active ? "text-foreground" : "text-muted-foreground")}>
                {step.title}
                {done && <span className="sr-only"> (done)</span>}
              </p>
              {step.description && <p className="text-xs text-muted-foreground">{step.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
