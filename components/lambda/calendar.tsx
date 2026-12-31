"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/** Single day, several days or a range, depending on `mode`. */
export function Calendar({ className, classNames, ...props }: CalendarProps) {
  // It marks today, which a page made ahead of time cannot know: Next.js needs the boundary to prerender the rest
  return (
    <React.Suspense fallback={<div className={cn("h-[252px] w-[224px]", className)} />}>
      <DayPicker
        showOutsideDays
        className={cn("w-fit select-none text-foreground", className)}
        classNames={{
          months: "flex flex-col gap-5 sm:flex-row",
          month: "grid gap-2",
          caption: "relative flex h-7 items-center justify-center",
          caption_label: "text-[13px] font-medium",
          nav_button:
            "grid size-7 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
          nav_button_previous: "absolute left-0 top-0",
          nav_button_next: "absolute right-0 top-0",
          table: "border-collapse",
          head_row: "flex",
          head_cell: "w-8 py-1 text-[11px] font-normal text-muted-foreground",
          row: "mt-0.5 flex",
          cell: "size-8 p-0",
          day: "grid size-8 place-items-center rounded-md text-xs tabular-nums outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40",
          day_today: "font-semibold underline underline-offset-4",
          day_outside: "text-muted-foreground/50",
          day_disabled: "pointer-events-none opacity-30",
          day_selected: "!bg-foreground !text-background",
          day_range_start: "rounded-r-none",
          day_range_middle: "!rounded-none !bg-muted !text-foreground",
          day_range_end: "rounded-l-none",
          ...classNames,
        }}
        components={{
          IconLeft: () => <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" />,
          IconRight: () => <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5" />,
        }}
        {...props}
      />
    </React.Suspense>
  );
}
