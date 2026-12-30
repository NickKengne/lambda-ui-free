"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { RotateClockwiseIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface FlipCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  /** Name of the button that turns the card. */
  label?: string;
  className?: string;
}

export function FlipCard({ front, back, label = "Turn the card", className }: FlipCardProps) {
  const [turns, setTurns] = React.useState(0);
  const reduced = useReducedMotion();
  const flipped = turns % 2 === 1;
  const side = (content: React.ReactNode, isBack: boolean) => (
    <div {...(flipped === isBack ? {} : ({ inert: "" } as object))} aria-hidden={flipped !== isBack} className={cn("absolute inset-0 overflow-hidden rounded-xl border border-border bg-background [backface-visibility:hidden]", isBack && "[transform:rotateY(180deg)]")}>{content}</div>
  );
  return (
    <div className={cn("relative h-52 w-80 max-w-full text-[13px] text-foreground [perspective:1200px]", className)}>
      <motion.div className="size-full [transform-style:preserve-3d]" initial={false} animate={{ rotateY: turns * 180 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18 }}>
        {side(front, false)}{side(back, true)}
      </motion.div>
      <button type="button" aria-label={label} aria-pressed={flipped} onClick={() => setTurns((n) => n + 1)} className="group absolute right-2.5 top-2.5 z-10 grid size-8 place-items-center rounded-lg border border-border bg-background text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={RotateClockwiseIcon} aria-hidden className="size-3.5 transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none" /></button>
    </div>
  );
}
