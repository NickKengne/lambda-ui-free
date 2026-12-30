"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface AccordionProps {
  items: { title: string; content: React.ReactNode }[];
  /** Index open on first render. */
  defaultOpen?: number;
  className?: string;
}

/** One item open at a time, separated by hairlines. */
export function Accordion({ items, defaultOpen, className }: AccordionProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState<number | undefined>(defaultOpen);

  return (
    <div className={cn("w-full border-t border-border", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.title}
            className="border-b border-border"
          >
            <h3>
              <button
                type="button"
                id={`${id}-trigger-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => setOpen(isOpen ? undefined : i)}
                className="flex w-full items-center justify-between gap-4 rounded-md py-2.5 text-left text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                {item.title}
                <HugeiconsIcon icon={PlusSignIcon}
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                    isOpen && "rotate-45"
                  )}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${id}-panel-${i}`}
                  role="region"
                  aria-labelledby={`${id}-trigger-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-3.5 pr-10 text-[13px] leading-relaxed text-muted-foreground">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
