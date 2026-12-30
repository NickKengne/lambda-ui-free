"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ExpandingButtonGroupProps {
  /** Accessible name of the main button. */
  label: string;
  actions: { label: string; icon: React.ReactNode; onSelect?: () => void }[];
  className?: string;
}

/** One round button that opens into a row of actions. */
export function ExpandingButtonGroup({ label, actions, className }: ExpandingButtonGroupProps) {
  const [open, setOpen] = React.useState(false);
  const reduced = useReducedMotion();
  const id = React.useId();
  const main = React.useRef<HTMLButtonElement>(null);
  const button = "grid size-8 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60 [&_svg]:size-4";

  return (
    <div
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        main.current?.focus();
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      className={cn("inline-flex items-center rounded-full border border-border bg-popover p-1 shadow-md", className)}
    >
      <button ref={main} type="button" aria-label={label} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className={cn(button, "bg-foreground text-background hover:bg-foreground/90")}>
        <HugeiconsIcon icon={PlusSignIcon} aria-hidden className={cn("transition-transform duration-200 motion-reduce:transition-none", open && "rotate-45")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="group"
            aria-label={label}
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.3, bounce: 0 }}
            className="flex overflow-hidden"
          >
            {actions.map((action, i) => (
              <button
                key={action.label}
                type="button"
                aria-label={action.label}
                title={action.label}
                onClick={() => {
                  setOpen(false);
                  main.current?.focus();
                  action.onSelect?.();
                }}
                className={cn(button, "text-muted-foreground hover:bg-muted hover:text-foreground", i === 0 && "ml-1")}
              >
                {action.icon}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
