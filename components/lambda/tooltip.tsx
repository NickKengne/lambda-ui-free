"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

/** Spread on purpose: in Base UI projects the shadcn CLI rewrites a plain asChild, and these parts are Radix. */
const slot = { asChild: true } as const;

export interface TooltipProps {
  content: React.ReactNode;
  shortcut?: string;
  side?: "top" | "right" | "bottom" | "left";
  /** Delay before opening, in ms. */
  delay?: number;
  /** A single focusable element. */
  children: React.ReactElement;
}

export function Tooltip({ content, shortcut, side = "top", delay = 250, children }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delay}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger {...slot}>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={6}
            className="z-50 flex origin-[var(--radix-tooltip-content-transform-origin)] items-center gap-2 rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none"
          >
            {content}
            {shortcut && <kbd className="rounded border border-border px-1 font-sans text-[10px] text-muted-foreground">{shortcut}</kbd>}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
