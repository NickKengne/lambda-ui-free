"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  label?: React.ReactNode;
  description?: string;
}

export function Checkbox({ label, description, id, className, ...props }: CheckboxProps) {
  const auto = React.useId();
  const fieldId = id ?? auto;

  return (
    <div className="flex items-start gap-2.5">
      <CheckboxPrimitive.Root
        id={fieldId}
        aria-describedby={description ? `${fieldId}-description` : undefined}
        className={cn(
          "group mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-[4px] border border-foreground/30 bg-background outline-none",
          "transition-colors duration-150 hover:border-foreground/50",
          "data-[state=checked]:border-foreground data-[state=checked]:bg-foreground",
          "data-[state=indeterminate]:border-foreground data-[state=indeterminate]:bg-foreground",
          "focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50",
          className
        )}
        {...props}
      >
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3 text-background"
        >
          <path
            d="M3.5 8.5l3 3 6-7"
            pathLength={1}
            className="opacity-0 transition-[stroke-dashoffset] duration-200 [stroke-dasharray:1] [stroke-dashoffset:1] group-data-[state=checked]:opacity-100 group-data-[state=checked]:[stroke-dashoffset:0] motion-reduce:transition-none"
          />
          <path d="M4 8h8" className="opacity-0 group-data-[state=indeterminate]:opacity-100" />
        </svg>
      </CheckboxPrimitive.Root>
      {label && (
        <div className="grid gap-0.5">
          <label htmlFor={fieldId} className="cursor-pointer select-none text-[13px] leading-5 font-medium text-foreground">
            {label}
          </label>
          {description && (
            <p id={`${fieldId}-description`} className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
