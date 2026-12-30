"use client";

import * as React from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface FloatingButtonGroupProps {
  /** "separator" draws a thin line between two groups. */
  items: ({ value: string; label: string; icon: React.ReactNode } | "separator")[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label": string;
  /** Place it yourself, for example "fixed bottom-4 left-1/2 -translate-x-1/2". */
  className?: string;
}

/** A tool palette that floats above a canvas. One tool is always active. */
export function FloatingButtonGroup({ items, value, defaultValue, onValueChange, className, ...props }: FloatingButtonGroupProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const selected = value ?? inner;
  return (
    <ToggleGroup.Root
      type="single"
      value={selected}
      onValueChange={(next) => {
        if (!next) return;
        setInner(next);
        onValueChange?.(next);
      }}
      className={cn("relative inline-flex items-center gap-0.5 rounded-xl border border-border bg-popover p-1 shadow-lg", className)}
      {...props}
    >
      <SlidingHighlight className="rounded-lg bg-foreground" />
      {items.map((item, i) =>
        item === "separator" ? (
          <span key={i} aria-hidden className="mx-1 h-4 w-px bg-border" />
        ) : (
          <ToggleGroup.Item
            key={item.value}
            value={item.value}
            aria-label={item.label}
            title={item.label}
            className="relative grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=on]:text-background [&_svg]:size-4"
          >
            <span className="relative">{item.icon}</span>
          </ToggleGroup.Item>
        )
      )}
    </ToggleGroup.Root>
  );
}
