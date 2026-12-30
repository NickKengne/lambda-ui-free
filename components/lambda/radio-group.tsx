"use client";

import * as React from "react";
import * as RadioPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

export interface RadioGroupProps extends React.ComponentPropsWithoutRef<typeof RadioPrimitive.Root> {
  options: { value: string; label: string; description?: string; disabled?: boolean }[];
}

export function RadioGroup({ options, className, ...props }: RadioGroupProps) {
  const id = React.useId();
  return (
    <RadioPrimitive.Root className={cn("grid gap-3", className)} {...props}>
      {options.map((option) => (
        <div key={option.value} className="flex items-start gap-2.5">
          <RadioPrimitive.Item
            id={`${id}-${option.value}`}
            value={option.value}
            disabled={option.disabled}
            aria-describedby={option.description ? `${id}-${option.value}-text` : undefined}
            className="mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-full border border-foreground/30 outline-none transition-colors hover:border-foreground/50 focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-40 data-[state=checked]:border-foreground data-[state=checked]:bg-foreground"
          >
            <RadioPrimitive.Indicator className="size-1.5 rounded-full bg-background" />
          </RadioPrimitive.Item>
          <div>
            <label htmlFor={`${id}-${option.value}`} className="block cursor-pointer text-[13px] font-medium leading-5 text-foreground">
              {option.label}
            </label>
            {option.description && (
              <p id={`${id}-${option.value}-text`} className="text-xs text-muted-foreground">{option.description}</p>
            )}
          </div>
        </div>
      ))}
    </RadioPrimitive.Root>
  );
}
