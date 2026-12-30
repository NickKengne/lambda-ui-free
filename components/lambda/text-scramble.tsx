"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface TextScrambleProps {
  text: string;
  /** Milliseconds for the whole line. */
  duration?: number;
  /** Letters used while it searches. */
  letters?: string;
  /** Also play the first time it is on screen. */
  playIn?: boolean;
  className?: string;
}

/** Letters search, then lock from left to right. Plays each time the text changes. */
export function TextScramble({ text, duration = 520, letters = "abcdefghijkmnopqrstuvwxyz0123456789", playIn = false, className }: TextScrambleProps) {
  const root = React.useRef<HTMLSpanElement>(null);
  const face = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(root, { once: true });
  const reduced = useReducedMotion();
  const last = React.useRef(playIn ? "" : text);
  React.useEffect(() => {
    const el = face.current;
    if (!el || !seen || last.current === text) return;
    const from = last.current;
    last.current = text;
    if (reduced) { el.textContent = text; return; }
    const start = performance.now();
    let frame = 0, then = 0;
    const draw = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      if (now - then > 32 || p === 1) {
        then = now;
        const locked = Math.floor(p * text.length), size = Math.round(from.length + (text.length - from.length) * Math.min(1, p * 1.6));
        el.textContent = p === 1 ? text : Array.from({ length: Math.max(size, locked) }, (_, i) => (i < locked || text[i] === " " || text[i] === from[i] ? (text[i] ?? "") : letters[Math.floor(Math.random() * letters.length)])).join("");
      }
      if (p < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); el.textContent = text; };
  }, [text, seen, reduced, duration, letters]);
  // React keeps the real text. The moving letters live next to it.
  const [first] = React.useState(text);
  return <span ref={root} className={cn(className)}><span className="sr-only">{text}</span><span ref={face} aria-hidden>{first}</span></span>;
}
