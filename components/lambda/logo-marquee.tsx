"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const QUERY = "(prefers-reduced-motion: reduce)";
const prefers = () => window.matchMedia(QUERY).matches;
const watch = (run: () => void) => { const m = window.matchMedia(QUERY); m.addEventListener("change", run); return () => m.removeEventListener("change", run); };

export interface LogoMarqueeProps { title?: string; logos: { name: string; logo: React.ReactNode }[]; /** Pixels per second. */ speed?: number; className?: string }

export function LogoMarquee({ title, logos, speed = 40, className }: LogoMarqueeProps) {
  // The server cannot know the setting, so the first render always moves
  const reduced = React.useSyncExternalStore(watch, prefers, () => false);
  const strip = React.useRef<HTMLUListElement>(null);
  const [paused, setPaused] = React.useState(false);
  React.useEffect(() => {
    const el = strip.current;
    if (!el || reduced) return;
    const half = el.scrollWidth / 2;
    const run = el.animate([{ transform: "translateX(0)" }, { transform: `translateX(-${half}px)` }], { duration: (half / speed) * 1000, iterations: Infinity });
    if (paused) run.pause();
    return () => run.cancel();
    // Pausing is handled below, without starting again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logos, speed, reduced]);
  React.useEffect(() => { strip.current?.getAnimations().forEach((a) => (paused ? a.pause() : a.play())); }, [paused]);
  const list = reduced ? logos : [...logos, ...logos, ...logos, ...logos];
  return (
    <section aria-label={title ?? "Customers"} className={cn("w-full text-foreground", className)}>
      {title && <p className="mb-6 text-center text-[13px] text-muted-foreground">{title}</p>}
      <div className="group relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <ul ref={strip} className={cn("flex w-max items-center", reduced && "w-full flex-wrap justify-center gap-y-5")}>{list.map((l, i) => <li key={i} aria-hidden={i >= logos.length || undefined} className="flex shrink-0 items-center gap-2 px-7 text-[15px] font-medium tracking-tight text-muted-foreground transition-colors hover:text-foreground [&>svg]:size-5">{l.logo}{l.name}</li>)}</ul>
        {!reduced && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-background px-2 py-1 text-xs opacity-0 focus-visible:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{paused ? "Play" : "Pause"}</button>}
      </div>
    </section>
  );
}
