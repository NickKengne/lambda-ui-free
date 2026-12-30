"use client";

import * as React from "react";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { cn } from "@/lib/utils";

export interface ScrollAreaProps extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  /** Names the area, since people can focus it to scroll. */
  "aria-label": string;
  orientation?: "vertical" | "horizontal" | "both";
}

/** Native scrolling with a thin bar that looks the same everywhere. Give it a height or a width. */
export function ScrollArea({ orientation = "vertical", className, children, "aria-label": label, ...props }: ScrollAreaProps) {
  const bars = orientation === "both" ? (["vertical", "horizontal"] as const) : [orientation];
  return (
    <ScrollAreaPrimitive.Root className={cn("relative overflow-hidden", className)} {...props}>
      <ScrollAreaPrimitive.Viewport tabIndex={0} role="group" aria-label={label} className="size-full max-h-[inherit] rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">
        {children}
      </ScrollAreaPrimitive.Viewport>
      {bars.map((bar) => (
        <ScrollAreaPrimitive.Scrollbar
          key={bar}
          orientation={bar}
          className={cn("group flex touch-none select-none p-0.5 transition-opacity duration-150 data-[state=hidden]:opacity-0", bar === "vertical" ? "h-full w-2.5" : "h-2.5 flex-col")}
        >
          <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-foreground/20 transition-colors group-hover:bg-foreground/35" />
        </ScrollAreaPrimitive.Scrollbar>
      ))}
      {bars.length > 1 && <ScrollAreaPrimitive.Corner />}
    </ScrollAreaPrimitive.Root>
  );
}
