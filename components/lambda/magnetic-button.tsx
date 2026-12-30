"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Button, type ButtonProps } from "@/components/lambda/button";

export interface MagneticButtonProps extends ButtonProps {
  /** How far it follows, from 0 to 1. */
  strength?: number;
  /** Pixels around the button where it starts to follow. */
  reach?: number;
}

export function MagneticButton({ strength = 0.35, reach = 28, children, ...props }: MagneticButtonProps) {
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 18, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 18, mass: 0.6 });
  // The words move a little more than the button, so it feels closer
  const tx = useTransform(x, (v) => v * 0.35);
  const ty = useTransform(y, (v) => v * 0.35);
  const reset = () => { mx.set(0); my.set(0); };
  return (
    <span
      onPointerMove={(e) => {
        if (reduced || e.pointerType === "touch") return;
        const box = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - box.left - box.width / 2) * strength);
        my.set((e.clientY - box.top - box.height / 2) * strength);
      }}
      onPointerLeave={reset}
      className="inline-block" style={{ padding: reach, margin: -reach }}
    >
      <motion.span className="inline-block" style={{ x, y }}>
        <Button {...props}><motion.span className="inline-flex items-center gap-2" style={{ x: tx, y: ty }}>{children}</motion.span></Button>
      </motion.span>
    </span>
  );
}
