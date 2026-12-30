"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface WaveTextProps {
  children: string;
  /** Seconds of rest between two waves. */
  pause?: number;
  className?: string;
}

/** A small ripple through the letters, for a short label while something is happening. */
export function WaveText({ children, pause = 1, className }: WaveTextProps) {
  const reduced = useReducedMotion();
  const letters = Array.from(children);
  return (
    <span className={cn("inline-flex text-[13px] text-foreground", className)}>
      <span className="sr-only">{children}</span>
      {letters.map((char, i) => (
        <motion.span
          key={i}
          aria-hidden
          animate={reduced ? undefined : { y: ["0em", "-0.22em", "0em"], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 0.6, ease: "easeInOut", delay: i * 0.05, repeat: Infinity, repeatDelay: pause }}
          className="inline-block whitespace-pre"
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}
