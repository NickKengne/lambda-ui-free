"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DotFieldProps {
  /** Pixels between two dots. */
  gap?: number;
  /** Radius of a dot at rest. */
  size?: number;
  /** Pixels around the pointer that react. */
  reach?: number;
  /** Any CSS color. The text color by default. */
  color?: string;
  children?: React.ReactNode;
  className?: string;
}

/** A quiet grid of dots. They grow and move away from the pointer, and a wave starts where you click. */
export function DotField({ gap = 18, size = 1, reach = 110, color, children, className }: DotFieldProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const box = root.current!, el = canvas.current!, ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0, force = 0, near = 0;
    const p = { x: -999, y: -999 };
    let waves: { x: number; y: number; at: number }[] = [];
    const draw = (now: number) => {
      frame = 0;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color ?? getComputedStyle(box).color;
      force += (near - force) * 0.12;
      waves = waves.filter((v) => now - v.at < 1400);
      for (let x = (w % gap) / 2; x < w; x += gap) for (let y = (h % gap) / 2; y < h; y += gap) {
        const dx = x - p.x, dy = y - p.y, far = Math.hypot(dx, dy);
        let k = Math.max(0, 1 - far / reach) ** 2 * force;
        const push = k * 9;
        for (const v of waves) { const age = (now - v.at) / 1400; k = Math.max(k, Math.max(0, 1 - Math.abs(Math.hypot(x - v.x, y - v.y) - age * 420) / 36) * (1 - age)); }
        ctx.globalAlpha = 0.16 + k * 0.7;
        ctx.beginPath();
        ctx.arc(x + (far ? (dx / far) * push : 0), y + (far ? (dy / far) * push : 0), size + k * 1.6, 0, 7);
        ctx.fill();
      }
      // Sleeps as soon as nothing moves
      if (waves.length || Math.abs(near - force) > 0.004) wake();
    };
    const wake = () => { frame ||= requestAnimationFrame(draw); };
    const fit = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      w = box.clientWidth; h = box.clientHeight;
      el.width = w * ratio; el.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };
    const at = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const move = (e: PointerEvent) => { if (still) return; Object.assign(p, at(e)); near = 1; wake(); };
    const leave = () => { near = 0; wake(); };
    const down = (e: PointerEvent) => { if (still) return; waves.push({ ...at(e), at: performance.now() }); wake(); };
    const size_ = new ResizeObserver(fit);
    size_.observe(box);
    // Colors change with the theme
    const theme = new MutationObserver(wake);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    box.addEventListener("pointermove", move); box.addEventListener("pointerleave", leave); box.addEventListener("pointerdown", down);
    return () => { cancelAnimationFrame(frame); size_.disconnect(); theme.disconnect(); box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); box.removeEventListener("pointerdown", down); };
  }, [gap, size, reach, color]);
  return <div ref={root} className={cn("relative overflow-hidden text-foreground", className)}><canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" /><div className="relative">{children}</div></div>;
}
