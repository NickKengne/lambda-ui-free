"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type DotPattern = "wave" | "ripple" | "orbit" | "bars" | "spin";

export interface DotMatrixLoaderProps {
  pattern?: DotPattern;
  state?: "loading" | "progress" | "success" | "error";
  /** 0 to 1, for the progress state. */
  progress?: number;
  /** Pixel size of the whole grid. */
  size?: number;
  label?: string;
  className?: string;
}

const N = 5;
const CHECK = new Set(["0,2", "1,3", "2,2", "3,1", "4,0"]);
const CROSS = new Set(Array.from({ length: N }, (_, i) => [`${i},${i}`, `${i},${N - 1 - i}`]).flat());
// Progress fills from the center outward in a spiral
const ORDER = (() => {
  const c = (N - 1) / 2, cells: [number, number, number][] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells.push([x, y, Math.hypot(x - c, y - c) * 10 + ((Math.atan2(y - c, x - c) + Math.PI) / (2 * Math.PI))]);
  return new Map(cells.sort((a, b) => a[2] - b[2]).map(([x, y], i) => [`${x},${y}`, i]));
})();

function level(p: DotPattern, x: number, y: number, t: number) {
  const c = (N - 1) / 2;
  switch (p) {
    case "wave": return (Math.sin(t * 4 - x * 0.9 - y * 0.4) + 1) / 2;
    case "ripple": return (Math.sin(t * 4 - Math.hypot(x - c, y - c) * 1.6) + 1) / 2;
    case "orbit": { const a = Math.atan2(y - c, x - c), r = Math.hypot(x - c, y - c); const d = Math.abs(((a - t * 3) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return r > 0.9 && r < 2.3 ? Math.max(0, 1 - d / 1.6) : 0.1; }
    case "bars": { const h = (Math.sin(t * 5 + x * 1.1) + 1) / 2 * N; return N - 1 - y < h ? 1 : 0.12; }
    case "spin": { const a = Math.atan2(y - c, x - c); const d = Math.abs(((a - t * 5) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return d < 0.5 ? 1 : 0.12; }
  }
}

/** A 5 by 5 dot grid that plays a pattern while it waits, fills in as progress arrives, and resolves into a check or a cross drawn in dots. */
export function DotMatrixLoader({ pattern = "wave", state = "loading", progress = 0, size = 48, label, className }: DotMatrixLoaderProps) {
  const reduced = useReducedMotion();
  const dots = React.useRef<(HTMLSpanElement | null)[]>([]);
  React.useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const draw = (now: number) => {
      const t = reduced ? 0 : (now - t0) / 1000;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const el = dots.current[y * N + x]; if (!el) continue;
        const k = `${x},${y}`;
        let v: number;
        if (state === "success") v = CHECK.has(k) ? 1 : 0.08;
        else if (state === "error") v = CROSS.has(k) ? 1 : 0.08;
        else if (state === "progress") v = ORDER.get(k)! < Math.round(progress * N * N) ? 1 : 0.12 + (reduced ? 0 : 0.1 * level(pattern, x, y, t));
        else v = reduced ? 0.35 : 0.12 + 0.88 * level(pattern, x, y, t);
        el.style.opacity = String(v);
        el.style.transform = `scale(${0.7 + 0.3 * v})`;
      }
      if (state === "loading" || state === "progress") raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pattern, state, progress, reduced]);
  const text = label ?? (state === "success" ? "Done" : state === "error" ? "Failed" : state === "progress" ? `${Math.round(progress * 100)}%` : "Loading");
  return (
    <span role={state === "progress" ? "progressbar" : "status"} aria-label={text} {...(state === "progress" ? { "aria-valuenow": Math.round(progress * 100), "aria-valuemin": 0, "aria-valuemax": 100 } : {})}
      className={cn("inline-grid", state === "error" ? "text-red-500" : "text-foreground", className)} style={{ width: size, height: size, gridTemplateColumns: `repeat(${N}, 1fr)`, gap: size * 0.06 }}>
      {Array.from({ length: N * N }, (_, i) => <span key={i} ref={(el) => { dots.current[i] = el; }} className="rounded-full bg-current transition-[opacity,transform] duration-300" style={{ opacity: 0.12 }} />)}
    </span>
  );
}
