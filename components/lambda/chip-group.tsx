"use client";

import * as React from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface ChipGroupProps {
  options: { value: string; label: string; count?: number }[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  "aria-label": string;
  className?: string;
}

export function ChipGroup({ options, defaultValue, onValueChange, className, ...props }: ChipGroupProps) {
  return (
    <ToggleGroup.Root
      type="multiple"
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      className={cn("flex flex-wrap gap-1.5", className)}
      {...props}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
        >
          {option.label}
          {option.count !== undefined && <span className="tabular-nums opacity-60"><AnimatedCounter value={option.count} /></span>}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
