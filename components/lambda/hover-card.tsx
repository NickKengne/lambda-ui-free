"use client";

import * as React from "react";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { cn } from "@/lib/utils";

/** Spread on purpose: in Base UI projects the shadcn CLI rewrites a plain asChild, and these parts are Radix. */
const slot = { asChild: true } as const;

export interface HoverCardProps {
  /** A link. The card is only a preview of where it goes. */
  children: React.ReactElement;
  content: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  /** Delay before opening, in ms. */
  delay?: number;
  className?: string;
}

export function HoverCard({ children, content, side = "bottom", delay = 300, className }: HoverCardProps) {
  return (
    <HoverCardPrimitive.Root openDelay={delay} closeDelay={120}>
      <HoverCardPrimitive.Trigger {...slot}>{children}</HoverCardPrimitive.Trigger>
      <HoverCardPrimitive.Portal>
        <HoverCardPrimitive.Content
          side={side}
          sideOffset={6}
          collisionPadding={12}
          className={cn(
            "z-50 w-72 origin-[var(--radix-hover-card-content-transform-origin)] rounded-[10px] border border-border bg-popover p-3.5 text-[13px] text-popover-foreground shadow-lg outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 motion-reduce:animate-none",
            className
          )}
        >
          {content}
        </HoverCardPrimitive.Content>
      </HoverCardPrimitive.Portal>
    </HoverCardPrimitive.Root>
  );
}
