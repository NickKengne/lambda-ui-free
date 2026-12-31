"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/** Spread on purpose: in Base UI projects the shadcn CLI rewrites a plain asChild, and these parts are Radix. */
const slot = { asChild: true } as const;

export interface ElasticSliderProps {
  "aria-label": string;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** Icons at both ends. They nod when the track is pulled their way. */
  start?: React.ReactNode;
  end?: React.ReactNode;
  className?: string;
}

const LIMIT = 28;

/** Pull past the end and the track stretches, then springs back. */
export function ElasticSlider({ "aria-label": label, defaultValue = 50, onValueChange, min = 0, max = 100, start, end, className }: ElasticSliderProps) {
  const [value, setValue] = React.useState(defaultValue);
  const track = React.useRef<HTMLSpanElement>(null);
  const pull = useMotionValue(0);
  const reduced = useReducedMotion();
  const width = useTransform(pull, (v) => `calc(100% + ${Math.abs(v)}px)`);
  const shift = useTransform(pull, (v) => Math.min(0, v));
  const height = useTransform(pull, (v) => 6 - Math.abs(v) / LIMIT * 2.5);
  const left = useTransform(pull, (v) => Math.min(0, v));
  const right = useTransform(pull, (v) => Math.max(0, v));

  function stretch(e: React.PointerEvent) {
    if (reduced || !e.buttons || !track.current) return;
    const box = track.current.getBoundingClientRect();
    const over = e.clientX < box.left ? e.clientX - box.left : e.clientX > box.right ? e.clientX - box.right : 0;
    // The further the pull, the harder it gets
    pull.set(Math.sign(over) * LIMIT * (1 - Math.exp(-Math.abs(over) / 80)));
  }
  const release = () => animate(pull, 0, { type: "spring", stiffness: 500, damping: 22 });

  return (
    <div className={cn("flex w-full items-center gap-3 text-muted-foreground [&_svg]:size-4", className)}>
      <motion.span aria-hidden style={{ x: left }}>{start}</motion.span>
      <SliderPrimitive.Root
        value={[value]}
        min={min}
        max={max}
        onValueChange={([next]) => {
          setValue(next);
          onValueChange?.(next);
        }}
        onPointerMove={stretch}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        className="group relative flex h-6 w-full cursor-grab touch-none select-none items-center active:cursor-grabbing"
      >
        <span ref={track} aria-hidden className="absolute inset-x-0" />
        <SliderPrimitive.Track {...slot}>
          <motion.span style={{ width, x: shift, height }} className="relative shrink-0 overflow-hidden rounded-full bg-foreground/10">
            <SliderPrimitive.Range className="absolute h-full bg-foreground" />
          </motion.span>
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb aria-label={label} className="block h-6 w-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60" />
      </SliderPrimitive.Root>
      <motion.span aria-hidden style={{ x: right }}>{end}</motion.span>
    </div>
  );
}
