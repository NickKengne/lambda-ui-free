"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Color of the light. */
  color?: string;
  /** Radius of the light, in pixels. */
  size?: number;
}

/** Put several in one parent with data-spotlight: they are lit together, borders included. */
export function SpotlightCard({ color = "var(--color-foreground, hsl(var(--foreground)))", size = 260, className, children, ...props }: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const card = ref.current;
    const area = card?.closest<HTMLElement>("[data-spotlight]") ?? card;
    if (!card || !area) return;
    const move = (e: PointerEvent) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - box.left}px`);
      card.style.setProperty("--y", `${e.clientY - box.top}px`);
      card.style.setProperty("--on", "1");
    };
    const leave = () => card.style.setProperty("--on", "0");
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => { area.removeEventListener("pointermove", move); area.removeEventListener("pointerleave", leave); };
  }, []);
  const light = (share: number, scale = 1) => `radial-gradient(${size * scale}px circle at var(--x, 50%) var(--y, 50%), color-mix(in srgb, ${color} ${share}%, transparent), transparent)`;
  return (
    <div ref={ref} className={cn("relative rounded-xl bg-border p-px text-foreground", className)} {...props}>
      <span aria-hidden className="absolute inset-0 rounded-[inherit] opacity-[var(--on,0)] transition-opacity duration-300" style={{ background: light(75) }} />
      <div className="relative h-full overflow-hidden rounded-[11px] bg-background">
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-[var(--on,0)] transition-opacity duration-300" style={{ background: light(9, 1.4) }} />
        <div className="relative h-full">{children}</div>
      </div>
    </div>
  );
}
