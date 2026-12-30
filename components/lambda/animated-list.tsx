"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface AnimatedListProps {
  /** Shown one after the other, then again from the start. Each needs a key. */
  children: React.ReactElement[];
  /** Rows on screen. */
  show?: number;
  /** Milliseconds between two rows. */
  every?: number;
  /** Height of the list, in pixels. */
  height?: number;
  label?: string;
  className?: string;
}

/** A feed that lives: new rows push the others down, and the last one fades out. */
export function AnimatedList({ children, show = 5, every = 1600, height = 340, label = "Latest activity", className }: AnimatedListProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const reduced = useReducedMotion();
  const [count, setCount] = React.useState(show);
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => { if (!seen || held || reduced) return; const t = setInterval(() => setCount((n) => n + 1), every); return () => clearInterval(t); }, [seen, held, reduced, every]);
  const rows = Array.from({ length: Math.min(show, children.length) }, (_, i) => { const n = count - 1 - i; return { n, el: children[((n % children.length) + children.length) % children.length] }; });
  return (
    <div ref={root} aria-label={label} role="group" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} style={{ height }} className={cn("relative w-full overflow-hidden [mask-image:linear-gradient(#000_70%,transparent)]", className)}>
      <ul className="grid content-start gap-2"><AnimatePresence initial={false} mode="popLayout">{rows.map(({ n, el }) => <motion.li key={n} layout={!reduced} initial={{ opacity: 0, scale: 0.9, y: -30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>{el}</motion.li>)}</AnimatePresence></ul>
    </div>
  );
}
