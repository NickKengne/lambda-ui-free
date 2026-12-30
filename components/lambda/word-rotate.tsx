"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface WordRotateProps { words: string[]; /** Milliseconds each word stays. */ every?: number; className?: string }

/** One word of a sentence that changes. The rest of the line moves over to make room. */
export function WordRotate({ words, every = 2200, className }: WordRotateProps) {
  const [at, setAt] = React.useState(0);
  const [width, setWidth] = React.useState<number>();
  const face = React.useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const word = words[at];
  React.useEffect(() => { const t = setInterval(() => setAt((n) => (n + 1) % words.length), every); return () => clearInterval(t); }, [words.length, every]);
  React.useLayoutEffect(() => { const el = face.current; if (!el) return; const read = () => setWidth(el.offsetWidth); read(); const o = new ResizeObserver(read); o.observe(el); return () => o.disconnect(); }, [word]);
  return (
    <motion.span className={cn("relative inline-flex overflow-hidden whitespace-nowrap align-bottom [perspective:600px]", className)} initial={false} animate={{ width }} transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.5, bounce: 0.1 }}>
      <span className="sr-only">{words.join(", ")}</span>
      <span ref={face} aria-hidden className="invisible absolute left-0 top-0 pr-[.08em]">{word}</span>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={word} aria-hidden className="inline-block pr-[.08em]" exit={reduced ? { opacity: 0 } : { opacity: 0, y: "-60%" }} transition={{ duration: 0.22 }}>
          {Array.from(word).map((l, i) => <motion.span key={i} className="inline-block whitespace-pre" initial={reduced ? { opacity: 0 } : { y: "80%", opacity: 0, rotateX: -70 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22, delay: reduced ? 0 : i * 0.022 }}>{l}</motion.span>)}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
