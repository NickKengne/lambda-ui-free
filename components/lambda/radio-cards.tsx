"use client";

import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

export interface RadioCardsProps extends React.ComponentPropsWithoutRef<typeof RadioGroup.Root> {
  options: { value: string; label: string; description?: string; meta?: React.ReactNode; disabled?: boolean }[];
}

export function RadioCards({ options, className, ...props }: RadioCardsProps) {
  return (
    <RadioGroup.Root className={cn("grid w-full gap-2", className)} {...props}>
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "group relative flex items-center gap-3 rounded-[10px] border border-border bg-background px-3 py-2.5 text-left outline-none",
            "transition-colors duration-150 hover:border-foreground/20 disabled:opacity-50",
            "data-[state=checked]:border-foreground/50",
            "focus-visible:ring-2 focus-visible:ring-ring/40"
          )}
        >
          <span
            aria-hidden
            className="grid size-3.5 shrink-0 place-items-center rounded-full border border-foreground/30 group-data-[state=checked]:border-foreground group-data-[state=checked]:bg-foreground"
          >
            <span className="size-1.5 scale-0 rounded-full bg-background transition-transform duration-150 group-data-[state=checked]:scale-100" />
          </span>
          <span className="grid flex-1 gap-0.5">
            <span className="text-[13px] font-medium text-foreground">{option.label}</span>
            {option.description && <span className="text-xs text-muted-foreground">{option.description}</span>}
          </span>
          {option.meta && <span className="text-[13px] tabular-nums text-foreground">{option.meta}</span>}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
