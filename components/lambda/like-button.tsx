"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface LikeButtonProps {
  /** Likes from everybody else. */
  count: number;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  label?: string;
  color?: string;
  className?: string;
}

const RAYS = Array.from({ length: 10 }, (_, i) => ({ angle: (i / 10) * Math.PI * 2 + 0.2, far: i % 2 ? 22 : 16, size: i % 2 ? 3 : 4 }));

export function LikeButton({ count, defaultLiked = false, onLikedChange, label = "Like", color = "#e5484d", className }: LikeButtonProps) {
  const [liked, setLiked] = React.useState(defaultLiked);
  const [bursts, setBursts] = React.useState(0);
  const reduced = useReducedMotion();
  const total = count + (liked ? 1 : 0);
  return (
    <button
      type="button" aria-pressed={liked} aria-label={`${label}, ${total}`}
      onClick={() => { setLiked(!liked); onLikedChange?.(!liked); if (!liked) setBursts((n) => n + 1); }}
      className={cn("group inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background px-3.5 text-[13px] text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40", className)}
    >
      <span className="relative grid size-4 place-items-center" style={{ color: liked ? color : undefined }}>
        <motion.svg key={`${liked}-${bursts}`} aria-hidden viewBox="0 0 24 24" className="size-4" initial={reduced || !bursts ? false : { scale: liked ? 0.2 : 0.8 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 480, damping: 13 }}>
          <path d="M12 20.5C6 16.300 2.800 12.900 2.800 8.900A4.900 4.900 0 0 1 12 6.600a4.900 4.900 0 0 1 9.200 2.300c0 4-3.200 7.400-9.200 11.600z" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />
        </motion.svg>
        {liked && bursts > 0 && !reduced && RAYS.map((r, i) => (
          <motion.span key={`${bursts}-${i}`} aria-hidden className="absolute rounded-full" style={{ width: r.size, height: r.size, background: i % 3 ? color : "currentColor" }} initial={{ x: 0, y: 0, scale: 0 }} animate={{ x: Math.cos(r.angle) * r.far, y: Math.sin(r.angle) * r.far, scale: [0, 1, 0] }} transition={{ duration: 0.55, ease: [0.2, 0.8, 0.3, 1] }} />
        ))}
      </span>
      <AnimatedCounter value={total} />
    </button>
  );
}
