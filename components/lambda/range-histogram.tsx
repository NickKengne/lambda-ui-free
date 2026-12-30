"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface RangeHistogramProps {
  label: string;
  /** How many items fall in each equal slice between min and max. */
  counts: number[];
  min: number;
  max: number;
  step?: number;
  defaultValue?: [number, number];
  onValueChange?: (range: [number, number]) => void;
  format?: (value: number) => string;
  className?: string;
}

/** Shows where the results are before people narrow the range. */
export function RangeHistogram({ label, counts, min, max, step = 1, defaultValue = [min, max], onValueChange, format = String, className }: RangeHistogramProps) {
  const [range, setRange] = React.useState(defaultValue);
  const top = Math.max(...counts, 1);
  const slice = (max - min) / counts.length;
  const inside = (i: number) => {
    const middle = min + slice * (i + 0.5);
    return middle >= range[0] && middle <= range[1];
  };
  const total = counts.reduce((sum, n, i) => (inside(i) ? sum + n : sum), 0);

  return (
    <div className={cn("w-full text-[13px] text-foreground", className)}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{format(range[0])} to {format(range[1])}</span>
      </div>
      <div aria-hidden className="mx-[7px] flex h-16 items-end gap-0.5">
        {counts.map((n, i) => (
          <span key={i} style={{ height: `${Math.max(3, (n / top) * 100)}%` }} className={cn("flex-1 rounded-t-[2px] transition-colors", inside(i) ? "bg-foreground/70" : "bg-foreground/10")} />
        ))}
      </div>
      <SliderPrimitive.Root
        value={range}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={1}
        onValueChange={(next) => {
          setRange(next as [number, number]);
          onValueChange?.(next as [number, number]);
        }}
        className="relative -mt-2 flex h-5 touch-none select-none items-center"
      >
        <SliderPrimitive.Track className="relative h-px w-full bg-border">
          <SliderPrimitive.Range className="absolute h-px bg-foreground" />
        </SliderPrimitive.Track>
        {["Lowest", "Highest"].map((name, i) => (
          <SliderPrimitive.Thumb
            key={name}
            aria-label={`${name} ${label.toLowerCase()}`}
            aria-valuetext={format(range[i])}
            className="block size-3.5 cursor-grab rounded-full border-[1.5px] border-foreground bg-background outline-none focus-visible:ring-4 focus-visible:ring-ring/20 active:cursor-grabbing"
          />
        ))}
      </SliderPrimitive.Root>
      <p role="status" className="mt-1 text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={`${total.toLocaleString("en-US")} results`} /></p>
    </div>
  );
}
