"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SlotTextProps {
  /** A number goes through format first. */
  value: string | number;
  format?: (value: number) => string;
  /** Extra characters each reel passes before it stops. */
  spins?: number;
  /** Seconds between one reel and the next. */
  stagger?: number;
  /** Reads the new value to screen readers. */
  announce?: boolean;
  className?: string;
}

const DIGITS = "0123456789", LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Picks the reel between two characters: digits count through digits, letters through letters. */
function reel(from: string, to: string, spins: number, seed: number) {
  if (from === to) return [to];
  const pool = DIGITS.includes(to) ? DIGITS : /[a-z]/i.test(to) ? (to === to.toLowerCase() ? LETTERS.toLowerCase() : LETTERS) : "";
  const middle = pool ? Array.from({ length: spins }, (_, i) => pool[(pool.indexOf(to) + pool.length - spins + i + seed) % pool.length]) : [];
  return [from || " ", ...middle, to];
}

function Reel({ from, to, spins, delay, seed }: { from: string; to: string; spins: number; delay: number; seed: number }) {
  const strip = React.useMemo(() => reel(from, to, spins, seed), [from, to, spins, seed]);
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-block overflow-hidden align-top" style={{ height: "1.15em", maskImage: "linear-gradient(transparent, #000 10%, #000 90%, transparent)", WebkitMaskImage: "linear-gradient(transparent, #000 10%, #000 90%, transparent)" }}>
      <span className="invisible whitespace-pre">{to}</span>
      <motion.span key={`${from}${to}`} className="absolute left-0 top-0 flex flex-col whitespace-pre leading-[1.15em]"
        initial={{ y: 0 }} animate={{ y: `${-(strip.length - 1) * 1.15}em` }}
        transition={reduced || strip.length === 1 ? { duration: 0 } : { delay, duration: 0.5 + strip.length * 0.04, ease: [0.2, 0.9, 0.25, 1.08] }}>
        {strip.map((c, i) => <span key={i}>{c}</span>)}
      </motion.span>
    </span>
  );
}

/** Text and numbers that spin into their new value on staggered slot reels. */
export function SlotText({ value, format = (v) => v.toLocaleString("en-US"), spins = 6, stagger = 0.04, announce, className }: SlotTextProps) {
  const text = typeof value === "number" ? format(value) : value;
  const [pair, setPair] = React.useState({ from: text, to: text, turn: 0 });
  if (pair.to !== text) setPair({ from: pair.to, to: text, turn: pair.turn + 1 });
  const { from, to, turn } = pair;
  // Line the two texts up from the right, so units and digits keep their place
  const pad = Math.max(from.length, to.length);
  const a = from.padStart(pad), b = to.padStart(pad);
  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span aria-hidden className="inline-flex">
        {Array.from(b).map((c, i) => (c === " " && a[i] === " " ? null : <Reel key={`${i}-${turn}`} from={a[i].trim()} to={c} spins={spins} delay={i * stagger} seed={i + turn} />))}
      </span>
      <span className="sr-only" aria-live={announce ? "polite" : undefined}>{to}</span>
    </span>
  );
}
