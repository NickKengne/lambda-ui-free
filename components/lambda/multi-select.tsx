"use client";

import * as React from "react";
import { Command } from "cmdk";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { cn } from "@/lib/utils";

export interface MultiSelectProps {
  /** `color` is any CSS color, shown as a dot. */
  options: { value: string; label: string; color?: string }[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  "aria-label": string;
  className?: string;
}

const Dot = ({ color }: { color?: string }) =>
  color ? <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: color }} /> : null;

export function MultiSelect({ options, defaultValue = [], onValueChange, placeholder = "Select", className, "aria-label": label }: MultiSelectProps) {
  const [value, setValue] = React.useState(defaultValue);
  const selected = options.filter((option) => value.includes(option.value));

  function toggle(item: string) {
    const next = value.includes(item) ? value.filter((v) => v !== item) : [...value, item];
    setValue(next);
    onValueChange?.(next);
  }

  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${label}: ${selected.map((o) => o.label).join(", ") || placeholder}`}
        className={cn(
          "flex min-h-8 w-full items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1 text-left text-[13px] outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:border-foreground/30",
          className
        )}
      >
        <span className="flex flex-1 flex-wrap gap-x-3 gap-y-1">
          {selected.map((option) => (
            <span key={option.value} className="inline-flex items-center gap-1.5 text-foreground">
              <Dot color={option.color} /> {option.label}
            </span>
          ))}
          {!selected.length && <span className="text-muted-foreground">{placeholder}</span>}
        </span>
        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-52 p-0">
        <Command label={label}>
          <Command.Input
            placeholder="Filter"
            className="h-9 w-full border-b border-border bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]"
          />
          <Command.List aria-multiselectable className="max-h-60 overflow-y-auto p-1">
            <Command.Empty className="px-2 py-4 text-center text-muted-foreground">No results</Command.Empty>
            {options.map((option) => {
              const checked = value.includes(option.value);
              return (
                <Command.Item
                  key={option.value}
                  value={option.label}
                  onSelect={() => toggle(option.value)}
                  className="flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 data-[selected=true]:bg-muted"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-3.5 place-items-center rounded-[4px] border border-foreground/30",
                      checked && "border-foreground bg-foreground text-background"
                    )}
                  >
                    {checked && <HugeiconsIcon icon={Tick02Icon} className="size-2.5" strokeWidth={3} />}
                  </span>
                  <Dot color={option.color} />
                  <span className="flex-1 truncate">{option.label}</span>
                  {checked && <span className="sr-only">selected</span>}
                </Command.Item>
              );
            })}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
