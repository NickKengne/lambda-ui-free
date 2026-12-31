"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TextShimmerProps {
  children: string;
  /** Seconds per pass. */
  duration?: number;
  className?: string;
}

export function TextShimmer({ children, duration = 2, className }: TextShimmerProps) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      initial={{ backgroundPosition: "100% 0" }}
      animate={reduced ? undefined : { backgroundPosition: "0% 0" }}
      transition={{ duration, ease: "linear", repeat: Infinity }}
      className={cn(
        "inline-block bg-[linear-gradient(100deg,theme(colors.muted.foreground)_40%,theme(colors.foreground)_50%,theme(colors.muted.foreground)_60%)] bg-[length:250%_100%] bg-clip-text text-[13px] text-transparent",
        className
      )}
    >
      {children}
    </motion.span>
  );
}
