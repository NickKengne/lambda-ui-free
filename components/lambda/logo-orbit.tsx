"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface OrbitItem { id: string; label: string; icon: React.ReactNode }

export interface LogoOrbitProps {
  /** One list per ring, from the inside. */
  rings: OrbitItem[][];
  /** What turns in the middle, usually your logo. */
  children: React.ReactNode;
  /** Diameter of the largest ring, in pixels. */
  size?: number;
  /** Seconds for a full turn of the first ring. */
  duration?: number;
  className?: string;
}

export function LogoOrbit({ rings, children, size = 420, duration = 36, className }: LogoOrbitProps) {
  return (
    <div className={cn("group relative mx-auto aspect-square w-full overflow-x-clip text-foreground", className)} style={{ maxWidth: size }}>
      <style>{"@keyframes orbit-turn{to{transform:rotate(360deg)}}"}</style>
      {rings.map((ring, r) => {
        const share = ((r + 1.4) / (rings.length + 0.4)) * 100;
        const turn = { animation: `orbit-turn ${duration * (1 + r * 0.45)}s linear infinite`, animationDirection: r % 2 ? "reverse" : "normal" } as const;
        const run = "group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:![animation:none]";
        return (
          <ul key={r} className={cn("absolute rounded-full border border-dashed border-border", run)} style={{ inset: `calc(${(100 - share) / 2}% + 23px)`, ...turn }}>
            {ring.map((item, i) => {
              const a = (i / ring.length) * Math.PI * 2 + r * 0.6;
              return <li key={item.id} className="absolute" style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%`, transform: "translate(-50%, -50%)" }}><span tabIndex={0} aria-label={item.label} role="img" className={cn("group/item relative grid size-11 place-items-center rounded-xl border border-border bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring/40 [&>svg]:size-5", run)} style={{ ...turn, animationDirection: r % 2 ? "normal" : "reverse" }}>{item.icon}<span aria-hidden className="pointer-events-none absolute left-1/2 top-full z-10 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-1.5 py-0.5 text-xs opacity-0 transition-opacity group-hover/item:opacity-100 group-focus-visible/item:opacity-100">{item.label}</span></span></li>;
            })}
          </ul>
        );
      })}
      <div className="absolute left-1/2 top-1/2 grid size-[21%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[26%] border border-border bg-background">{children}</div>
    </div>
  );
}
