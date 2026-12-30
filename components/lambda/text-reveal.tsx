"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TextRevealProps {
  children: string;
  /** Seconds between two words. */
  stagger?: number;
  className?: string;
}

/** Words come into focus one after the other, the first time they are on screen. */
export function TextReveal({ children, stagger = 0.05, className }: TextRevealProps) {
  const reduced = useReducedMotion();
  return (
    <motion.p
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
      transition={{ staggerChildren: reduced ? 0 : stagger }}
      className={cn("text-balance text-lg leading-relaxed text-foreground", className)}
    >
      <span className="sr-only">{children}</span>
      {children.split(/\s+/).map((word, i) => (
        <React.Fragment key={i}>
          <motion.span
            aria-hidden
            variants={{
              hidden: { opacity: 0, filter: reduced ? "none" : "blur(6px)" },
              shown: { opacity: 1, filter: reduced ? "none" : "blur(0px)", transition: { duration: 0.45, ease: "easeOut" } },
            }}
            className="inline-block"
          >
            {word}
          </motion.span>{" "}
        </React.Fragment>
      ))}
    </motion.p>
  );
}
