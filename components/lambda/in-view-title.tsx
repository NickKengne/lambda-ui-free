"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface InViewTitleProps {
  /** You decide where the lines break. */
  lines: string[];
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/** Each line rises from behind an invisible edge, once, when the title enters the screen. */
export function InViewTitle({ lines, as: Tag = "h2", className }: InViewTitleProps) {
  const reduced = useReducedMotion();
  return (
    <Tag className={cn("text-3xl font-medium leading-[1.15] tracking-tight text-foreground", className)}>
      <span className="sr-only">{lines.join(" ")}</span>
      <motion.span aria-hidden initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.08 }} className="block">
        {lines.map((line) => (
          <span key={line} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
            <motion.span
              variants={{
                hidden: reduced ? { opacity: 0 } : { y: "115%" },
                shown: { opacity: 1, y: 0, transition: { duration: reduced ? 0.2 : 0.7, ease: [0.22, 1, 0.36, 1] } },
              }}
              className="block"
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
