"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export interface CoverItem { id: string; title: string; subtitle?: string; /** An image URL, or any background such as a gradient. */ src?: string; surface?: string }

export interface CoverFlowProps {
  items: CoverItem[];
  index: number;
  onIndexChange: (index: number) => void;
  /** Shown under the rail for the item in front. */
  children?: React.ReactNode;
  className?: string;
}

const STEP = 150;

function Cover({ item, i, pos, onPick }: { item: CoverItem; i: number; pos: MotionValue<number>; onPick: () => void }) {
  const d = useTransform(pos, (p) => i - p);
  const x = useTransform(d, (v) => (Math.abs(v) < 1 ? v * STEP : Math.sign(v) * (STEP + (Math.abs(v) - 1) * 70)));
  const rotateY = useTransform(d, (v) => -Math.max(-1, Math.min(1, v)) * 52);
  const z = useTransform(d, (v) => -Math.min(2.5, Math.abs(v)) * 90);
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.max(0, Math.abs(v) - 3) ));
  const face = item.src ? { backgroundImage: `url(${item.src})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: item.surface };
  return (
    <motion.button type="button" tabIndex={-1} aria-hidden onClick={onPick} className="absolute left-1/2 top-0 -ml-[110px] size-[220px] outline-none" style={{ x, rotateY, z, zIndex, opacity }}>
      <span className="block size-full rounded-xl shadow-[0_22px_30px_-18px_rgba(0,0,0,.55)]" style={face} />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-full mt-1 block h-[90px] rounded-xl opacity-25 [transform:scaleY(-1)]" style={{ ...face, maskImage: "linear-gradient(to top, #000, transparent 65%)", WebkitMaskImage: "linear-gradient(to top, #000, transparent 65%)" }} />
    </motion.button>
  );
}

/** A depth rail of covers you can drag and throw, scroll sideways on a trackpad, or step with the arrow keys. The front cover's details sit underneath. */
export function CoverFlow({ items, index, onIndexChange, children, className }: CoverFlowProps) {
  const pos = useMotionValue(index);
  const reduced = useReducedMotion();
  const drag = React.useRef<{ x: number; p: number; t: number; v: number } | null>(null);
  const wheel = React.useRef<number | undefined>(undefined);
  const settle = (to: number) => { const n = Math.max(0, Math.min(items.length - 1, Math.round(to))); void animate(pos, n, reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }); if (n !== index) onIndexChange(n); };
  React.useEffect(() => { if (!drag.current && Math.round(pos.get()) !== index) settle(index); }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-roledescription="carousel" aria-label="Covers" className={cn("w-full max-w-3xl text-foreground", className)}>
      <div tabIndex={0} aria-label={`${items[index].title}, ${index + 1} of ${items.length}. Arrow keys move.`}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); settle(index + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); settle(index - 1); } if (e.key === "Home") settle(0); if (e.key === "End") settle(items.length - 1); }}
        onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, p: pos.get(), t: performance.now(), v: 0 }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const now = performance.now(); const p = d.p - (e.clientX - d.x) / STEP; d.v = (p - pos.get()) / Math.max(1, now - d.t) * 1000; d.t = now; pos.set(Math.max(-0.4, Math.min(items.length - 0.6, p))); }}
        onPointerUp={() => { const d = drag.current; drag.current = null; if (d) settle(pos.get() + d.v * 0.18); }}
        onWheel={(e) => { if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; pos.set(Math.max(-0.4, Math.min(items.length - 0.6, pos.get() + e.deltaX / 220))); window.clearTimeout(wheel.current); wheel.current = window.setTimeout(() => settle(pos.get()), 120); }}
        className="relative h-[330px] cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring/40" style={{ perspective: 900 }}>
        <div className="absolute inset-x-0 top-6" style={{ transformStyle: "preserve-3d" }}>
          {items.map((it, i) => <Cover key={it.id} item={it} i={i} pos={pos} onPick={() => settle(i)} />)}
        </div>
      </div>
      <div className="mt-2 text-center" aria-live="polite">
        <p className="text-[15px] font-medium">{items[index].title}</p>
        {items[index].subtitle && <p className="text-[13px] text-muted-foreground">{items[index].subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
