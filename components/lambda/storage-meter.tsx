"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { chartColor } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface StoragePart { id: string; label: string; /** Bytes. */ bytes: number }

export interface StorageMeterProps {
  parts: StoragePart[];
  /** Bytes the plan holds. */
  quota: number;
  /** One line and a thin bar, for a sidebar. */
  compact?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export const formatBytes = (n: number) => (n >= 1e12 ? `${(n / 1e12).toFixed(1)} TB` : n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

/** How full a plan is, split by kind of file in one bar. Hover a part, or its line in the legend, to see its size. Turns amber past 80% and red past 95%. */
export function StorageMeter({ parts, quota, compact, action, className }: StorageMeterProps) {
  const [hover, setHover] = React.useState<string | null>(null);
  const reduced = useReducedMotion();
  const used = parts.reduce((n, p) => n + p.bytes, 0);
  const share = used / quota;
  const sorted = [...parts].sort((a, b) => b.bytes - a.bytes);
  const shown = hover ? sorted.find((p) => p.id === hover) : null;
  return (
    <div className={cn("text-[13px] text-foreground", className)}>
      <p className="flex items-baseline justify-between gap-2">
        <span className={cn(compact ? "text-xs" : "font-medium")}>{shown ? shown.label : "Storage"}</span>
        <span className={cn("tabular-nums text-muted-foreground", compact && "text-xs")} aria-live="polite">
          <AnimatedCounter value={formatBytes(shown ? shown.bytes : used)} />{!shown && <> of {formatBytes(quota)}</>}
        </span>
      </p>
      <div role="meter" aria-label="Storage used" aria-valuemin={0} aria-valuemax={quota} aria-valuenow={used} aria-valuetext={`${formatBytes(used)} of ${formatBytes(quota)}`}
        className={cn("mt-2 flex overflow-hidden rounded-full bg-foreground/[.07]", compact ? "h-1.5 gap-px" : "h-2.5 gap-0.5")}>
        {sorted.map((p, i) => (
          <motion.span key={p.id} onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)}
            initial={reduced ? false : { width: 0 }} animate={{ width: `${(p.bytes / quota) * 100}%`, opacity: hover && hover !== p.id ? 0.35 : 1 }} transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
            className="h-full first:rounded-l-full" style={{ background: share > 0.95 ? "hsl(0 72% 51%)" : share > 0.8 && i === 0 ? "hsl(38 92% 50%)" : chartColor(i) }} />
        ))}
      </div>
      {!compact && (
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {sorted.map((p, i) => (
            <li key={p.id} onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)} className={cn("flex items-center gap-2 text-xs transition-opacity", hover && hover !== p.id && "opacity-45")}>
              <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: chartColor(i) }} />
              <span className="flex-1 truncate">{p.label}</span>
              <span className="tabular-nums text-muted-foreground">{formatBytes(p.bytes)}</span>
            </li>
          ))}
        </ul>
      )}
      {share > 0.8 && !compact && <p className="mt-3 text-xs text-muted-foreground">{share > 0.95 ? "Almost full. New uploads will stop soon." : `${Math.round(share * 100)}% used.`}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
