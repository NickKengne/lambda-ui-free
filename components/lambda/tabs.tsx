"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface TabsProps {
  tabs: { value: string; label: React.ReactNode; content: React.ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  "aria-label"?: string;
  className?: string;
}

export function Tabs({ tabs, value, defaultValue, onValueChange, className, "aria-label": ariaLabel }: TabsProps) {
  const [inner, setInner] = React.useState(defaultValue ?? tabs[0]?.value);
  const selected = value ?? inner;

  return (
    <TabsPrimitive.Root
      value={selected}
      onValueChange={(next) => {
        setInner(next);
        onValueChange?.(next);
      }}
      className={cn("w-full", className)}
    >
      <TabsPrimitive.List aria-label={ariaLabel} className="relative flex gap-1 border-b border-border">
        <SlidingHighlight className="after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-foreground" />
        {tabs.map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.value}
            value={tab.value}
            className="relative shrink-0 rounded-t-md px-2.5 pb-2 pt-1 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:bg-muted data-[state=active]:text-foreground"
          >
            {tab.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {tabs.map((tab) => (
        <TabsPrimitive.Content
          key={tab.value}
          value={tab.value}
          className="pt-4 text-[13px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-1 motion-reduce:animate-none"
        >
          {tab.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
