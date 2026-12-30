"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const CHOSEN = "[aria-pressed=true],[aria-current]:not([aria-current=false]),[aria-checked=true],[data-state=active],[data-state=on]";
const useLayout = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export interface SlidingHighlightProps {
  /** Use "li" directly inside a list. */
  as?: "span" | "li";
  /** Finds the chosen element. By default: pressed, current, checked, active or on. */
  target?: string;
  /** Its look, for example "rounded-lg bg-muted". For a line, "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-foreground". */
  className?: string;
}

/**
 * Slides behind the chosen button of its parent. Give the parent and the buttons "relative".
 * It is measured inside the parent, so it stays on its line when the page around it moves.
 */
export function SlidingHighlight({ as: Tag = "span", target = CHOSEN, className }: SlidingHighlightProps) {
  const own = React.useRef<HTMLElement | null>(null);
  const last = React.useRef<HTMLElement | null>(null);
  const seen = React.useRef<ResizeObserver | null>(null);
  const from = React.useRef<Keyframe | null>(null);
  const [spot, setSpot] = React.useState<{ x: number; y: number; width: number; height: number } | null>(null);
  // Read by place, which runs after every render: only a real change may set state, or renders chain
  const shown = React.useRef(spot);

  const place = React.useCallback(() => {
    const parent = own.current?.parentElement;
    if (!parent) return;
    const found = parent.querySelector<HTMLElement>(target);
    const on = found?.offsetWidth ? found : null;
    const changed = on !== last.current;
    // Slides from one choice to another, but follows at once when the layout itself changes
    if (changed) {
      const now = own.current && getComputedStyle(own.current);
      from.current = on && last.current && now ? { transform: now.transform, width: now.width, height: now.height } : null;
    }
    if (changed) {
      if (last.current) seen.current?.unobserve(last.current);
      if (on) seen.current?.observe(on);
      last.current = on;
    }
    if (!on) {
      if (shown.current) setSpot((shown.current = null));
      return;
    }
    let x = 0;
    let y = 0;
    for (let el: HTMLElement | null = on; el && el !== parent; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft + (el === on ? 0 : el.clientLeft);
      y += el.offsetTop + (el === on ? 0 : el.clientTop);
    }
    const width = on.offsetWidth;
    const height = on.offsetHeight;
    const now = shown.current;
    if (now && now.x === x && now.y === y && now.width === width && now.height === height) return;
    setSpot((shown.current = { x, y, width, height }));
  }, [target]);

  // The choice lives in the parent, so look again each time it renders
  useLayout(place);

  // Not a CSS transition: sites often switch those off while the theme changes
  useLayout(() => {
    const el = own.current;
    el?.getAnimations().forEach((a) => a.cancel());
    if (el && from.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      el.animate([from.current, {}], { duration: 300, easing: "cubic-bezier(.32,.72,0,1)" });
    from.current = null;
  }, [spot]);

  React.useEffect(() => {
    const parent = own.current?.parentElement;
    if (!parent) return;
    const watch = new ResizeObserver(place);
    seen.current = watch;
    watch.observe(parent);
    if (last.current) watch.observe(last.current);
    return () => watch.disconnect();
  }, [place]);

  return (
    <Tag
      ref={(node: HTMLElement | null) => { own.current = node; }}
      aria-hidden
      hidden={!spot}
      style={spot ? { width: spot.width, height: spot.height, transform: `translate(${spot.x}px, ${spot.y}px)` } : undefined}
      className={cn("pointer-events-none absolute left-0 top-0", className)}
    />
  );
}
