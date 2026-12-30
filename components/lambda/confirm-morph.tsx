"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ConfirmMorphProps {
  children: React.ReactNode;
  /** Label of the second step. */
  confirmLabel?: string;
  onConfirm: () => void;
  /** Goes back to the first step after this delay, in ms. */
  timeout?: number;
  className?: string;
}

/** The button asks once more, in place, before it acts. */
export function ConfirmMorph({ children, confirmLabel = "Are you sure?", onConfirm, timeout = 4000, className }: ConfirmMorphProps) {
  const [asking, setAsking] = React.useState(false);
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), timeout);
    return () => clearTimeout(timer);
  }, [asking, timeout]);

  return (
    <motion.div
      ref={root}
      layout={!reduced}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      style={{ borderRadius: 8 }}
      onKeyDown={(e) => e.key === "Escape" && setAsking(false)}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setAsking(false)}
      className={cn("inline-flex h-8 overflow-hidden border text-[13px] font-medium transition-colors", asking ? "border-red-600 bg-red-600 text-white" : "border-border bg-background text-red-600 dark:text-red-400", className)}
    >
      <motion.button
        layout={reduced ? false : "position"}
        type="button"
        aria-live="polite"
        onClick={() => {
          if (asking) onConfirm();
          setAsking(!asking);
        }}
        className={cn("whitespace-nowrap px-3 outline-none focus-visible:underline focus-visible:underline-offset-4", !asking && "hover:bg-red-500/10")}
      >
        {asking ? confirmLabel : children}
      </motion.button>
      {asking && (
        <button type="button" aria-label="Cancel" onClick={() => setAsking(false)} className="grid w-8 place-items-center border-l border-white/25 outline-none hover:bg-white/15 focus-visible:bg-white/25">
          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
        </button>
      )}
    </motion.div>
  );
}
