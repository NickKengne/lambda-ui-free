"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /** Text in the bubble above the thumb. */
  format?: (value: number) => string;
  /** Turn off when the value is already written next to the slider. */
  bubble?: boolean;
}

export function Slider({ format = String, bubble = true, value, defaultValue = [50], onValueChange, className, "aria-label": ariaLabel, ...props }: SliderProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;

  return (
    <SliderPrimitive.Root
      value={current}
      onValueChange={(next) => {
        setInner(next);
        onValueChange?.(next);
      }}
      className={cn("relative flex h-5 w-full touch-none select-none items-center data-[disabled]:opacity-50", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-foreground/10">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-foreground" />
      </SliderPrimitive.Track>
      {current.map((v, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={ariaLabel}
          aria-valuetext={format(v)}
          className="group relative block size-3.5 cursor-grab rounded-full border-[1.5px] border-foreground bg-background outline-none focus-visible:ring-4 focus-visible:ring-ring/20 active:cursor-grabbing"
        >
          {bubble && (
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 translate-y-1 scale-90 whitespace-nowrap rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-background opacity-0 transition duration-150 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 group-active:translate-y-0 group-active:scale-100 group-active:opacity-100"
            >
              {format(v)}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  );
}
