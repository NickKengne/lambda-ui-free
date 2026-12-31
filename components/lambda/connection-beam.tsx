"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ConnectionBeamProps {
  /** Relative parent that holds both ends. */
  container: React.RefObject<HTMLElement | null>;
  from: React.RefObject<HTMLElement | null>;
  to: React.RefObject<HTMLElement | null>;
  /** Pixels the middle goes up, or down when negative. */
  curve?: number;
  /** Light goes from the end to the start. */
  reverse?: boolean;
  /** Seconds for one trip. */
  duration?: number;
  delay?: number;
  color?: string;
  className?: string;
}

export function ConnectionBeam({ container, from, to, curve = 0, reverse, duration = 2.4, delay = 0, color = "#3ecf8e", className }: ConnectionBeamProps) {
  const [d, setD] = React.useState("");
  const reduced = useReducedMotion();
  React.useEffect(() => {
    const draw = () => {
      const [c, a, b] = [container, from, to].map((r) => r.current?.getBoundingClientRect());
      if (!c || !a || !b) return;
      const x1 = a.left - c.left + a.width / 2, y1 = a.top - c.top + a.height / 2, x2 = b.left - c.left + b.width / 2, y2 = b.top - c.top + b.height / 2;
      const mid = (x1 + x2) / 2;
      setD(curve ? `M${x1} ${y1}Q${mid} ${(y1 + y2) / 2 - curve} ${x2} ${y2}` : `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`);
    };
    draw();
    const watch = new ResizeObserver(draw);
    [container, from, to].forEach((r) => r.current && watch.observe(r.current));
    return () => watch.disconnect();
  }, [container, from, to, curve]);
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 size-full overflow-visible", className)} fill="none" strokeLinecap="round">
      <path d={d} stroke="var(--color-border, hsl(var(--border)))" strokeWidth="1.5" />
      {d && !reduced && <motion.path d={d} pathLength={1} stroke={color} strokeWidth="2" strokeDasharray="0.22 1.2" initial={{ strokeDashoffset: reverse ? -1 : 0.22 }} animate={{ strokeDashoffset: reverse ? 0.22 : -1 }} transition={{ duration, delay, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" }} />}
    </svg>
  );
}
