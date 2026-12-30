"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ActionSwapProps {
  /** Label of the button, for example "Invite". */
  children: React.ReactNode;
  /** What replaces it once done, for example "Invited". */
  done: string;
  undoLabel?: string;
  onAction?: () => void;
  onUndo?: () => void;
  className?: string;
}

/** The button gives way to its result, with a way back. */
export function ActionSwap({ children, done, undoLabel = "Undo", onAction, onUndo, className }: ActionSwapProps) {
  const [active, setActive] = React.useState(false);
  const reduced = useReducedMotion();
  const moved = React.useRef(false);

  /** The clicked button leaves, so focus follows to the one that replaces it, once it is there. */
  const follow = React.useCallback((el: HTMLButtonElement | null) => {
    if (!el || !moved.current) return;
    moved.current = false;
    el.focus({ preventScroll: true });
  }, []);

  const swap = (to: boolean) => {
    moved.current = true;
    setActive(to);
    (to ? onAction : onUndo)?.();
  };
  const motionProps = {
    initial: { opacity: 0, y: reduced ? 0 : 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduced ? 0 : -6 },
    transition: { duration: 0.16 },
  };

  return (
    <div className={cn("inline-flex h-8 items-center text-[13px]", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {active ? (
          <motion.div key="done" {...motionProps} className="flex items-center gap-1.5 text-foreground">
            <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span role="status">{done}</span>
            <button ref={follow} type="button" onClick={() => swap(false)} className="h-7 rounded-md px-2 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
              {undoLabel}
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="action"
            ref={follow}
            type="button"
            onClick={() => swap(true)}
            {...motionProps}
            className="h-8 rounded-lg border border-border bg-background px-3 font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {children}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
