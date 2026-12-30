"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface StreamTextProps {
  /** Text received so far. Add to it as it arrives. */
  text: string;
  /** Still arriving. */
  streaming?: boolean;
  /** Words per second at most, so bursts stay readable. */
  rate?: number;
  className?: string;
}

/** Text that settles in word by word, at a steady pace, even when it arrives in bursts. */
export function StreamText({ text, streaming = false, rate = 28, className }: StreamTextProps) {
  const words = React.useMemo(() => text.match(/\s*\S+/g) ?? [], [text]);
  const [shown, setShown] = React.useState(streaming ? 0 : words.length);
  const reduced = useReducedMotion();
  const first = React.useRef(!streaming);
  const behind = words.length - shown;
  React.useEffect(() => {
    if (behind < 0) { setShown(streaming ? 0 : words.length); return; }
    if (!behind) return;
    // Far behind: go faster, so it never lags after the end
    const timer = setTimeout(() => setShown((n) => n + 1), reduced ? 0 : 1000 / rate / Math.max(1, behind / 24));
    return () => clearTimeout(timer);
  }, [behind, rate, reduced, streaming, words.length]);
  const calm = first.current || reduced;
  return (
    <p className={cn("whitespace-pre-wrap text-[15px] leading-7 text-foreground", className)}>
      <span className="sr-only" aria-live="polite">{streaming ? "" : text}</span>
      <span aria-hidden>
        {words.slice(0, Math.max(0, shown)).map((word, i) => <span key={i} className={calm ? undefined : "duration-500 animate-in fade-in-0 [animation-timing-function:cubic-bezier(.2,.8,.2,1)]"}>{word}</span>)}
        {(streaming || behind > 0) && <span className="ml-1.5 inline-block size-2.5 translate-y-px animate-pulse rounded-full bg-foreground motion-reduce:animate-none" />}
      </span>
    </p>
  );
}
