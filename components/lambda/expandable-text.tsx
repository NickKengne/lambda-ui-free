"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ExpandableTextProps {
  children: React.ReactNode;
  /** Lines shown before "Show more". */
  lines?: number;
  moreLabel?: string;
  lessLabel?: string;
  className?: string;
}

/** Cuts long text after a few lines. The button only appears when something is hidden. */
export function ExpandableText({ children, lines = 3, moreLabel = "Show more", lessLabel = "Show less", className }: ExpandableTextProps) {
  const id = React.useId();
  const text = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [heights, setHeights] = React.useState<{ full: number; cut: number } | null>(null);

  React.useEffect(() => {
    const el = text.current;
    if (!el) return;
    const measure = () => {
      const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
      setHeights({ full: el.scrollHeight, cut: Math.round(line * lines) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [lines]);

  const long = !!heights && heights.full > heights.cut + 4;
  return (
    <div className={cn("text-[13px] leading-relaxed text-foreground", className)}>
      <div
        id={id}
        className="overflow-hidden transition-[height] duration-200 ease-out motion-reduce:transition-none"
        style={{
          height: long ? (open ? heights.full : heights.cut) : undefined,
          maxHeight: heights ? undefined : `${lines * 1.625}em`,
          maskImage: long && !open ? "linear-gradient(#000 45%, transparent)" : undefined,
        }}
      >
        <div ref={text}>{children}</div>
      </div>
      {long && (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="mt-1 rounded font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring/40">
          {open ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}
