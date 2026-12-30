"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TextMorphProps {
  children: string;
  className?: string;
}

/** When the text changes, shared letters slide to their new place and the others fade. */
export function TextMorph({ children, className }: TextMorphProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const seen: Record<string, number> = {};
  const letters = Array.from(children).map((char) => {
    seen[char] = (seen[char] ?? 0) + 1;
    return { char, key: `${char}${seen[char]}` };
  });

  return (
    <span className={cn("inline-flex text-foreground", className)}>
      <span className="sr-only">{children}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        {letters.map(({ char, key }) => (
          <motion.span
            key={key}
            aria-hidden
            layoutId={reduced ? undefined : `${id}-${key}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0, opacity: { duration: 0.15 } }}
            className="inline-block whitespace-pre"
          >
            {char}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}
