"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface SpoilerDustProps {
  children: React.ReactNode;
  revealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** What screen readers hear while hidden. */
  label?: string;
  className?: string;
}

interface Grain { x: number; y: number; vx: number; vy: number; life: number; r: number }

/** Hidden text or a photo under drifting dust. A tap blows the dust away from the touch point, and tapping again hides it. */
export function SpoilerDust({ children, revealed: controlled, onRevealedChange, label = "Hidden content, press to reveal", className }: SpoilerDustProps) {
  const [inner, setInner] = React.useState(false);
  const revealed = controlled ?? inner;
  const set = (v: boolean) => { if (controlled === undefined) setInner(v); onRevealedChange?.(v); };
  const box = React.useRef<HTMLSpanElement>(null), canvas = React.useRef<HTMLCanvasElement>(null);
  const grains = React.useRef<Grain[]>([]);
  const blast = React.useRef<{ x: number; y: number; t: number } | null>(null);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const el = box.current, cv = canvas.current; if (!el || !cv) return;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0;
    const color = () => getComputedStyle(el).color;
    const seed = () => {
      const b = el.getBoundingClientRect(); w = b.width; h = b.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grains.current = Array.from({ length: Math.round((w * h) / 9) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 1, r: Math.random() * 0.9 + 0.4 }));
    };
    seed();
    const ro = new ResizeObserver(seed); ro.observe(el);
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = color();
      const b = blast.current;
      let alive = 0;
      for (const g of grains.current) {
        if (b) { const dx = g.x - b.x, dy = g.y - b.y, d = Math.max(4, Math.hypot(dx, dy)); g.vx += (dx / d) * 900 * dt * Math.max(0, 1 - (now - b.t) / 300); g.vy += (dy / d) * 900 * dt * Math.max(0, 1 - (now - b.t) / 300); g.life -= dt * (1.6 + 30 / d); }
        else { g.vx += (Math.random() - 0.5) * 30 * dt; g.vy += (Math.random() - 0.5) * 30 * dt; g.vx *= 0.96; g.vy *= 0.96; if (g.x < 0 || g.x > w) g.vx *= -1; if (g.y < 0 || g.y > h) g.vy *= -1; g.life = Math.min(1, g.life + dt * 3); }
        g.x += g.vx * dt; g.y += g.vy * dt;
        if (g.life <= 0) continue;
        alive++;
        ctx.globalAlpha = Math.max(0, g.life) * (0.45 + 0.4 * Math.sin(now / 300 + g.x));
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!(b && alive === 0)) raf = requestAnimationFrame(frame);
    };
    if (!revealed) { blast.current = null; grains.current.forEach((g) => { g.life = reduced ? 1 : 0; g.x = Math.random() * w; g.y = Math.random() * h; }); }
    if (reduced) { frame(performance.now()); cancelAnimationFrame(raf); }
    else raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [revealed, reduced]);

  return (
    <span ref={box} role="button" tabIndex={0} aria-pressed={revealed} aria-label={revealed ? undefined : label}
      onClick={(e) => { const b = box.current!.getBoundingClientRect(); if (!revealed) blast.current = { x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }; set(!revealed); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const b = box.current!.getBoundingClientRect(); if (!revealed) blast.current = { x: b.width / 2, y: b.height / 2, t: performance.now() }; set(!revealed); } }}
      className={cn("relative inline cursor-pointer rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ring/40", className)}>
      <span className={cn("transition-[opacity,filter] duration-500", revealed ? "opacity-100 blur-none" : "opacity-0 blur-[2px]")} aria-hidden={!revealed}>{children}</span>
      <canvas ref={canvas} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", revealed && reduced && "hidden")} />
    </span>
  );
}
