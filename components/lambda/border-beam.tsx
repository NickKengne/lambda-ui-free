"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  /** Corner radius of the parent, in pixels. The parent must be relative. */
  radius?: number;
  /** Length of the light, in pixels. */
  length?: number;
  /** Seconds for one turn. */
  duration?: number;
  /** From the tail to the head. */
  colors?: [string, string];
  /** Seconds before it starts, to use two beams on one card. */
  offset?: number;
  className?: string;
}

export function BorderBeam({ radius = 12, length = 90, duration = 6, colors = ["transparent", "var(--color-foreground, hsl(var(--foreground)))"], offset = 0, className }: BorderBeamProps) {
  const reduced = useReducedMotion();
  return (
    // The outer box keeps the light from widening the page
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={{ borderRadius: radius }}>
    <span
      className={cn("absolute inset-0 border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]")}
      style={{ borderRadius: radius }}
    >
      {reduced ? (
        <span className="absolute -inset-px" style={{ background: `linear-gradient(110deg, ${colors[0]} 40%, ${colors[1]} 50%, ${colors[0]} 60%)` }} />
      ) : (
        <motion.span
          className="absolute aspect-square"
          style={{ width: length, offsetPath: `rect(0 auto auto 0 round ${radius}px)`, background: `linear-gradient(to left, ${colors[1]}, ${colors[0]})` }}
          initial={{ offsetDistance: "0%" }} animate={{ offsetDistance: "100%" }}
          transition={{ duration, ease: "linear", repeat: Infinity, delay: -offset }}
        />
      )}
    </span>
    </span>
  );
}
