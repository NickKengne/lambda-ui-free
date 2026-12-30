"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface GradientMeshProps {
  /** Four to six hex colors. */
  colors?: string[];
  /** 1 is calm, 2 is twice as fast. */
  speed?: number;
  /** Tilts the lower edge, in degrees. */
  slant?: number;
  children?: React.ReactNode;
  className?: string;
}

const COLORS = ["#ffb86b", "#ff6f91", "#a06cff", "#4cc3ff", "#ffe29a"];

/** Slow silk of color, drawn small and enlarged, so it stays light. Stops when off screen. */
export function GradientMesh({ colors = COLORS, speed = 1, slant = 0, children, className }: GradientMeshProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const key = colors.join();
  React.useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    const W = 96, H = 54, image = ctx.createImageData(W, H);
    const rgb = key.split(",").map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0, then = 0, visible = true;
    const draw = (now: number) => {
      frame = 0;
      if (now - then > 40) {
        then = now;
        const t = still ? 8 : (now / 9000) * speed + 8;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const u = x / W, v = y / H;
          const bend = Math.sin(u * 3.1 + t * 1.7) * 0.3 + Math.sin((u + v) * 4.3 - t * 1.2) * 0.22;
          const f = (Math.sin((v + bend) * 3.4 + u * 1.9 + t) * 0.5 + 0.5 + (Math.sin(u * 5.2 - v * 2.6 + t * 1.4) * 0.5 + 0.5) * 0.45) / 1.45;
          const p = f * (rgb.length - 1), i = Math.min(rgb.length - 2, Math.floor(p)), k = p - i, s = k * k * (3 - 2 * k), o = (y * W + x) * 4;
          for (let c = 0; c < 3; c++) image.data[o + c] = rgb[i][c] + (rgb[i + 1][c] - rgb[i][c]) * s;
          image.data[o + 3] = 255;
        }
        ctx.putImageData(image, 0, 0);
      }
      if (visible && !still) frame = requestAnimationFrame(draw);
    };
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(draw); });
    watch.observe(el);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [key, speed]);
  return <div className={cn("relative isolate overflow-hidden", className)} style={{ clipPath: slant ? `polygon(0 0, 100% 0, 100% calc(100% - ${Math.tan((slant * Math.PI) / 180) * 100}%), 0 100%)` : undefined }}><canvas ref={canvas} aria-hidden width={96} height={54} className="absolute inset-0 -z-10 size-full" />{children}</div>;
}
