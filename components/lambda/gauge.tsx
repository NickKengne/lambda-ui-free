"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { SERIES } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface GaugeProps {
  label: string;
  value: number;
  max?: number;
  /** The arc turns amber, then red, from these values. The state is also written out. */
  warnAt?: number;
  dangerAt?: number;
  format?: (value: number) => string;
  className?: string;
}

/** Three quarters of a circle, open at the bottom. */
const ARC = "M23.4,80.6A40,40 0 1 1 80.6,80.6";

export function Gauge({ label, value, max = 100, warnAt, dangerAt, format = (v) => `${v}%`, className }: GaugeProps) {
  const reduced = useReducedMotion();
  const ratio = Math.min(1, Math.max(0, value / max));
  const state = dangerAt !== undefined && value >= dangerAt ? "Critical" : warnAt !== undefined && value >= warnAt ? "High" : null;
  const color = state === "Critical" ? "text-red-500" : state === "High" ? "text-amber-500" : SERIES[0];

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={`${format(value)}${state ? `, ${state}` : ""}`}
      className={cn("relative size-36", className)}
    >
      <svg aria-hidden viewBox="0 0 104 104" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" className={cn("size-full transition-colors", color)}>
        <path d={ARC} opacity={0.18} />
        {ratio > 0 && (
          <motion.path
            d={ARC}
            initial={{ pathLength: reduced ? ratio : 0 }}
            animate={{ pathLength: ratio }}
            transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
      <div aria-hidden className="absolute inset-0 grid place-content-center text-center">
        <span className="text-xl font-medium tracking-tight text-foreground">{format(value)}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      {state && <span aria-hidden className="absolute inset-x-0 bottom-1 text-center text-xs text-foreground">{state}</span>}
    </div>
  );
}
