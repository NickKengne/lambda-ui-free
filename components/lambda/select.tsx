"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root> {
  options: { value: string; label: string; description?: string; disabled?: boolean }[];
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
}

export function Select({ options, placeholder = "Select", className, "aria-label": ariaLabel, ...props }: SelectProps) {
  return (
    <SelectPrimitive.Root {...props}>
      <SelectPrimitive.Trigger
        aria-label={ariaLabel}
        className={cn(
          "group flex h-8 w-full items-center justify-between gap-3 rounded-lg border border-border bg-background px-2.5 text-left text-[13px] text-foreground outline-none",
          "transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:border-foreground/30 data-[placeholder]:text-muted-foreground disabled:opacity-50",
          className
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <HugeiconsIcon icon={UnfoldMoreIcon} aria-hidden className="size-3.5 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] origin-[var(--radix-select-content-transform-origin)] overflow-hidden rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="relative flex cursor-default select-none flex-col rounded-md py-1.5 pl-2 pr-8 text-[13px] outline-none data-[highlighted]:bg-muted data-[disabled]:opacity-40"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                {option.description && <span className="text-xs text-muted-foreground">{option.description}</span>}
                <SelectPrimitive.ItemIndicator className="absolute right-2 top-1/2 -translate-y-1/2">
                  <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
