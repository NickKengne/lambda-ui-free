"use client";

import * as React from "react";
import { Command } from "cmdk";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { cn } from "@/lib/utils";

export interface ComboboxProps {
  options: { value: string; label: string; icon?: React.ReactNode }[];
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  "aria-label": string;
  className?: string;
}

export function Combobox({ options, defaultValue, onValueChange, placeholder = "Select", searchPlaceholder = "Search", className, "aria-label": label }: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(defaultValue);
  const selected = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        className={cn(
          "flex h-8 w-full items-center gap-2 rounded-lg border border-border bg-background px-2.5 text-left text-[13px] outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:border-foreground/30",
          selected ? "text-foreground" : "text-muted-foreground",
          className
        )}
      >
        {selected?.icon}
        <span className="flex-1 truncate">{selected?.label ?? placeholder}</span>
        <HugeiconsIcon icon={UnfoldMoreIcon} aria-hidden className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-52 p-0">
        <Command label={label}>
          <Command.Input
            placeholder={searchPlaceholder}
            className="h-9 w-full border-b border-border bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]"
          />
          <Command.List className="max-h-60 overflow-y-auto p-1">
            <Command.Empty className="px-2 py-4 text-center text-muted-foreground">No results</Command.Empty>
            {options.map((option) => (
              <Command.Item
                key={option.value}
                value={option.label}
                onSelect={() => {
                  setValue(option.value);
                  setOpen(false);
                  onValueChange?.(option.value);
                }}
                className="flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 data-[selected=true]:bg-muted"
              >
                {option.icon}
                <span className="flex-1 truncate">{option.label}</span>
                {option.value === value && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5" />}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
