"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TextMarkerProps {
  children: React.ReactNode;
  look?: "highlight" | "underline" | "circle" | "strike";
  color?: string;
  /** Seconds before it is drawn. */
  delay?: number;
  className?: string;
}

const PATHS = {
  highlight: "M2 52C40 44 160 50 298 46",
  underline: "M3 88C60 80 120 92 170 84S260 82 297 88",
  circle: "M150 6C60 2 4 22 5 52s70 46 150 44 142-20 140-50S230 2 120 10",
  strike: "M3 54C80 47 180 60 297 50",
};

export function TextMarker({ children, look = "highlight", color = "#ffd84d", delay = 0, className }: TextMarkerProps) {
  const reduced = useReducedMotion();
  const back = look === "highlight";
  return (
    <span className={cn("relative inline-block whitespace-nowrap", look === "circle" && "mx-[.3em]", className)}>
      <svg aria-hidden viewBox="0 0 300 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute overflow-visible", back ? "-left-[.12em] top-0 z-0 h-full w-[calc(100%+.24em)] dark:opacity-60" : look === "circle" ? "-left-[.35em] -top-[.12em] h-[calc(100%+.24em)] w-[calc(100%+.7em)]" : "inset-0 size-full")} style={back ? undefined : { zIndex: 2 }} fill="none">
        <motion.path d={PATHS[look]} stroke={color} strokeWidth={back ? 74 : 3} vectorEffect={back ? undefined : "non-scaling-stroke"} strokeLinecap={back ? "butt" : "round"} initial={reduced ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: look === "circle" ? 0.8 : 0.5, delay, ease: [0.5, 0, 0.2, 1] }} />
      </svg>
      <span className="relative z-[1]">{children}</span>
    </span>
  );
}
