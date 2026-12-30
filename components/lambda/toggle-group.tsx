"use client";

import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";

export type ToggleGroupProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> & {
  /** `label` names the icon for screen readers and the native title. */
  options: { value: string; label: string; icon: React.ReactNode }[];
};

export function ToggleGroup({ options, className, ...props }: ToggleGroupProps) {
  return (
    <TogglePrimitive.Root
      className={cn("inline-flex overflow-hidden rounded-lg border border-border bg-background", className)}
      {...props}
    >
      {options.map((option) => (
        <TogglePrimitive.Item
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          className="grid h-[30px] w-8 place-items-center border-l border-border text-muted-foreground outline-none transition-colors first:border-l-0 hover:text-foreground focus-visible:bg-muted data-[state=on]:bg-muted data-[state=on]:text-foreground [&_svg]:size-3.5"
        >
          {option.icon}
        </TogglePrimitive.Item>
      ))}
    </TogglePrimitive.Root>
  );
}
