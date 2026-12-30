"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface SelectionToolbarProps {
  /** The bar shows from one. */
  count: number;
  noun?: [one: string, many: string];
  actions: { label: string; icon: IconSvgElement; danger?: boolean; onSelect: () => void }[];
  onClear: () => void;
  className?: string;
}

/** Place it in a relative parent. It sits at the bottom, in the middle. */
export function SelectionToolbar({ count, noun = ["selected", "selected"], actions, onClear, className }: SelectionToolbarProps) {
  const reduced = useReducedMotion();
  const last = React.useRef(count);
  if (count) last.current = count;
  React.useEffect(() => {
    if (!count) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && onClear();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [count, onClear]);
  return (
    <>
      <span role="status" className="sr-only">{count ? `${count} ${noun[count > 1 ? 1 : 0]}` : ""}</span>
      <AnimatePresence>
        {count > 0 && (
          <div className={cn("pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center", className)}>
            <motion.div role="toolbar" aria-label="Selection" initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : 8 }} transition={{ duration: 0.18, ease: "easeOut" }} className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-xl border border-border bg-popover p-1 text-[13px] text-popover-foreground shadow-lg">
              <span aria-hidden className="whitespace-nowrap pl-2.5 pr-1.5 tabular-nums"><AnimatedCounter value={last.current} /> {noun[last.current > 1 ? 1 : 0]}</span>
              <span aria-hidden className="mx-1 h-4 w-px bg-border" />
              {actions.map((a) => (
                <button key={a.label} type="button" onClick={a.onSelect} className={cn("flex h-8 items-center gap-2 rounded-lg px-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40", a.danger ? "text-red-600 hover:bg-red-500/10 dark:text-red-400" : "hover:bg-muted")}>
                  <HugeiconsIcon icon={a.icon} aria-hidden className="size-4" /><span className="max-sm:sr-only">{a.label}</span>
                </button>
              ))}
              <button type="button" aria-label="Clear the selection" onClick={onClear} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" /></button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
