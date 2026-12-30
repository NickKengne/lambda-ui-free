"use client";

import * as React from "react";
import { format } from "date-fns";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Calendar } from "@/components/lambda/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { cn } from "@/lib/utils";

export interface DatePickerProps {
  label: string;
  defaultValue?: Date;
  onValueChange?: (date: Date) => void;
  /** Shortcuts listed next to the calendar. */
  presets?: { label: string; date: Date }[];
  /** Overrides the current day, useful in tests. */
  today?: Date;
  className?: string;
}

export function DatePicker({ label, defaultValue, onValueChange, presets, today, className }: DatePickerProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState(defaultValue);

  function pick(next?: Date) {
    if (!next) return;
    setDate(next);
    setOpen(false);
    onValueChange?.(next);
  }

  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <span id={`${id}-label`} className="text-[13px] font-medium text-foreground">{label}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={`${id}-trigger`}
          aria-labelledby={`${id}-label ${id}-trigger`}
          className={cn(
            "flex h-8 w-full items-center gap-2 rounded-lg border border-border bg-background px-2.5 text-left text-[13px] outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:border-foreground/30",
            date ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <HugeiconsIcon icon={Calendar03Icon} aria-hidden className="size-3.5 text-muted-foreground" />
          {date ? format(date, "MMM d, yyyy") : "Pick a date"}
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-auto flex-col p-0 sm:flex-row">
          {presets && (
            <div className="flex flex-wrap gap-0.5 border-b border-border p-2 sm:w-32 sm:flex-col sm:flex-nowrap sm:border-b-0 sm:border-r">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => pick(preset.date)}
                  className="rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
          <Calendar mode="single" selected={date} onSelect={pick} defaultMonth={date ?? today} today={today} className="p-3" />
        </PopoverContent>
      </Popover>
    </div>
  );
}
