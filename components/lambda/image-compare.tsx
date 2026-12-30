"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ImageCompareProps {
  /** Two images of the same size. Anything else works too. */
  before: React.ReactNode;
  after: React.ReactNode;
  labels?: [string, string];
  /** Where the line starts, in percent. */
  defaultPosition?: number;
  className?: string;
}

export function ImageCompare({ before, after, labels = ["Before", "After"], defaultPosition = 50, className }: ImageCompareProps) {
  const [position, setPosition] = React.useState(defaultPosition);
  const tag = "pointer-events-none absolute bottom-2.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] text-white transition-opacity";
  return (
    <div className={cn("relative w-full select-none overflow-hidden rounded-[10px] border border-border [&_img]:pointer-events-none [&_img]:size-full [&_img]:object-cover", className)}>
      <div className="size-full">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>{before}</div>
      <span aria-hidden className={cn(tag, "left-2.5", position < 18 && "opacity-0")}>{labels[0]}</span>
      <span aria-hidden className={cn(tag, "right-2.5", position > 82 && "opacity-0")}>{labels[1]}</span>
      {/* A real range: drag, tap and arrow keys come for free */}
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={position}
        aria-label={`Compare ${labels[0].toLowerCase()} and ${labels[1].toLowerCase()}`}
        aria-valuetext={`${Math.round(position)}% ${labels[0].toLowerCase()}`}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/.25)] peer-focus-visible:w-[3px]" style={{ left: `${position}%`, transform: "translateX(-50%)" }}>
        <span className="absolute left-1/2 top-1/2 flex h-7 -translate-x-1/2 -translate-y-1/2 items-center rounded-full bg-white px-1 text-black shadow-md">
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3" />
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-3" />
        </span>
      </span>
    </div>
  );
}
