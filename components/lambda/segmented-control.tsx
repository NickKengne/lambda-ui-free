"use client";

import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface SegmentedControlProps {
  options: { value: string; label: React.ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label": string;
  className?: string;
}

export function SegmentedControl({ options, value, defaultValue, onValueChange, className, ...props }: SegmentedControlProps) {
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value);
  const selected = value ?? inner;

  return (
    <RadioGroup.Root
      orientation="horizontal"
      value={selected}
      onValueChange={(next) => {
        setInner(next);
        onValueChange?.(next);
      }}
      className={cn("relative inline-flex rounded-lg bg-foreground/[.06] p-0.5", className)}
      {...props}
    >
      <SlidingHighlight className="rounded-md border border-border bg-background" />
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "relative h-7 rounded-md px-3 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40",
            selected === option.value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span className="relative">{option.label}</span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
