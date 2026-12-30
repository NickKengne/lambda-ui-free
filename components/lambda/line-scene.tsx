"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** A point in 3D space. */
export type V3 = [number, number, number];

export const rotX = ([x, y, z]: V3, a: number): V3 => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
export const rotY = ([x, y, z]: V3, a: number): V3 => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
/** Perspective: the camera sits at distance d on the z axis. Returns screen x, y and a depth from 0 (far) to 1 (near). */
export const project = ([x, y, z]: V3, d: number, scale: number, cx: number, cy: number): [number, number, number] => {
  const k = d / (d - z);
  return [cx + x * k * scale, cy + y * k * scale, k];
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** A color along a list of hex stops, t from 0 to 1. */
export function along(stops: string[], t: number) {
  const s = Math.max(0, Math.min(1, t)) * (stops.length - 1);
  const k = Math.min(stops.length - 2, Math.floor(s));
  const [a, b] = [hex(stops[k]), hex(stops[k + 1])];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * (s - k))).join(",")})`;
}

export interface SceneFrame { ctx: CanvasRenderingContext2D; w: number; h: number; /** Seconds, frozen at 0 with reduced motion. */ t: number; /** Pointer from -1 to 1, eased. */ px: number; py: number; dark: boolean }

/** A canvas that redraws every frame while it is on screen, at the right pixel density, with an eased pointer. */
export function LineCanvas({ draw, className }: { draw: (f: SceneFrame) => void; className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const paint = React.useRef(draw);
  paint.current = draw;
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const el = ref.current, ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let raf = 0, w = 0, h = 0, seen = true, start = performance.now();
    const target = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = el.clientWidth; h = el.clientHeight;
      el.width = w * dpr; el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) frame(start);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const frame = (now: number) => {
      eased.x += (target.x - eased.x) * 0.05; eased.y += (target.y - eased.y) * 0.05;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
      paint.current({ ctx, w, h, t: reduce ? 0 : (now - start) / 1000, px: reduce ? 0 : eased.x, py: reduce ? 0 : eased.y, dark: document.documentElement.classList.contains("dark") });
      if (!reduce && seen) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(raf); if (seen && !reduce) raf = requestAnimationFrame(frame); });
    const watch = new ResizeObserver(size);
    size(); watch.observe(el); io.observe(el);
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); watch.disconnect(); io.disconnect(); window.removeEventListener("pointermove", move); start = 0; };
  }, [reduce]);

  return <canvas ref={ref} aria-hidden className={className} />;
}

export interface HeroFrameProps {
  /** Small line above the title. */
  eyebrow?: React.ReactNode;
  /** First sentence, in full color. */
  title: string;
  /** The rest, in a softer tone right after it. */
  subtitle: string;
  actions: React.ReactNode;
  logos?: { name: string; logo: React.ReactNode }[];
  /** Where the words sit. */
  align?: "left" | "center";
  /** The scene behind the words. */
  scene: React.ReactNode;
  /** Anything under the actions, for example figures. */
  footer?: React.ReactNode;
  className?: string;
}

/** The frame the line heroes share: a scene behind, guide lines, a statement in two tones that rises in, and a strip of customers. */
export function HeroFrame({ eyebrow, title, subtitle, actions, logos = [], align = "left", scene, footer, className }: HeroFrameProps) {
  const reduce = useReducedMotion();
  const rise = (i: number) => ({ initial: { opacity: 0, y: 18, filter: "blur(6px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { delay: reduce ? 0 : 0.1 + i * 0.1, duration: reduce ? 0 : 0.8, ease: [0.2, 0.8, 0.2, 1] as const } });
  const center = align === "center";
  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}>
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 1.6 }} className="absolute inset-0 -z-10">{scene}</motion.div>
      <div className="mx-auto max-w-6xl border-x border-border/70">
        <div className={cn("px-6 pb-20 pt-24 sm:px-12 sm:pt-32 lg:pb-28", center && "flex flex-col items-center text-center")}>
          {eyebrow && <motion.div {...rise(0)} className="text-[13px]">{eyebrow}</motion.div>}
          <motion.h1 {...rise(1)} className={cn("mt-6 text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.035em] sm:text-6xl lg:text-[68px]", center ? "max-w-[20ch]" : "max-w-[18ch]")}>
            <span>{title}</span> <span className="text-muted-foreground/90">{subtitle}</span>
          </motion.h1>
          <motion.div {...rise(2)} className={cn("mt-10 flex flex-wrap items-center gap-3", center && "justify-center")}>{actions}</motion.div>
          {footer && <motion.div {...rise(3)} className="mt-14 w-full">{footer}</motion.div>}
        </div>
        {logos.length > 0 && (
          <motion.ul {...rise(4)} aria-label="Customers" className="grid grid-cols-3 border-t border-border/70 bg-background/70 backdrop-blur-sm sm:grid-cols-6">
            {logos.map((l) => <li key={l.name} title={l.name} className="flex h-20 items-center justify-center px-4 text-muted-foreground grayscale transition duration-300 hover:text-foreground hover:grayscale-0 [&_svg]:max-h-7 [&_svg]:w-auto">{l.logo}</li>)}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
