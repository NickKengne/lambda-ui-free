"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { useStill } from "@/components/lambda/use-still";
import { cn } from "@/lib/utils";

export interface TypewriterProps {
  /** Typed, held, erased, one after the other. */
  phrases: string[];
  /** Milliseconds per letter. */
  speed?: number;
  /** Milliseconds a finished phrase stays. */
  hold?: number;
  loop?: boolean;
  /** Color of the cursor. */
  accent?: string;
  className?: string;
}

export function Typewriter({ phrases, speed = 55, hold = 1800, loop = true, accent = "currentColor", className }: TypewriterProps) {
  const [{ at, letters, back }, set] = React.useState({ at: 0, letters: 0, back: false });
  const reduced = useReducedMotion();
  const still = useStill();
  const phrase = phrases[at % phrases.length];
  const over = !loop && at === phrases.length - 1 && letters === phrase.length;
  React.useEffect(() => {
    if (over) return;
    if (reduced) { const t = setTimeout(() => set((s) => ({ at: s.at + 1, letters: 0, back: false })), hold * 2); return () => clearTimeout(t); }
    const full = letters === phrase.length;
    // A short pause after a comma or a dot, like a hand would do
    const pause = back ? speed / 2.4 : full ? hold : /[,.;:]/.test(phrase[letters - 1] ?? "") ? speed * 6 : speed * (0.7 + ((letters * 7) % 5) / 8);
    const t = setTimeout(() => set((s) => (back ? (s.letters ? { ...s, letters: s.letters - 1 } : { at: s.at + 1, letters: 0, back: false }) : full ? { ...s, back: true } : { ...s, letters: s.letters + 1 })), pause);
    return () => clearTimeout(t);
  }, [letters, back, at, phrase, speed, hold, over, reduced]);
  return <span className={cn("whitespace-pre-wrap", className)}><span className="sr-only">{phrases.join(", ")}</span><span aria-hidden>{still ? phrase : phrase.slice(0, letters)}<span className={cn("ml-[.06em] inline-block h-[.95em] w-[.07em] min-w-[2px] translate-y-[.12em] rounded-full", (letters === phrase.length || !letters) && "animate-pulse motion-reduce:animate-none")} style={{ background: accent }} /></span></span>;
}
