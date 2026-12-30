"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface ScrollStackProps {
  children: React.ReactNode[];
  /** Height of the frame. Without it, the cards follow the scroll of the page. */
  height?: number;
  /** Pixels between the tops of two stacked cards. */
  peek?: number;
  /** Pixels from the top where cards stop. */
  top?: number;
  className?: string;
}

function Layer({ i, count, progress, top, children }: { i: number; count: number; progress: MotionValue<number>; top: number; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const start = i / count;
  const scale = useTransform(progress, [start, 1], [1, 1 - (count - 1 - i) * 0.045]);
  const shade = useTransform(progress, [start, Math.min(1, start + 1.4 / count)], [0, i === count - 1 ? 0 : 0.16]);
  return <div className="sticky pb-6" style={{ top }}><motion.div style={reduced ? undefined : { scale, transformOrigin: "50% 0%" }} className="relative overflow-hidden rounded-2xl">{children}<motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: reduced ? 0 : shade }} /></motion.div></div>;
}

export function ScrollStack({ children, height, peek = 14, top = 16, className }: ScrollStackProps) {
  const frame = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll(height ? { container: frame, target: list, offset: ["start start", "end end"] } : { target: list, offset: ["start start", "end end"] });
  return (
    <div ref={frame} tabIndex={height ? 0 : undefined} role="group" aria-label="Cards" style={{ height }} className={cn("relative w-full text-foreground", height && "overflow-y-auto rounded-2xl outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring/40", className)}>
      <div ref={list} className="relative">{children.map((child, i) => <Layer key={i} i={i} count={children.length} progress={scrollYProgress} top={top + i * peek}>{child}</Layer>)}{height && <div aria-hidden style={{ height: height * 0.35 }} />}</div>
    </div>
  );
}
