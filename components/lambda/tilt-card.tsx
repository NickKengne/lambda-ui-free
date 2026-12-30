"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface TiltCardProps {
  children: React.ReactNode;
  /** Most it leans, in degrees. */
  max?: number;
  /** Light that follows the pointer. */
  glare?: boolean;
  className?: string;
}

export function TiltCard({ children, max = 10, glare = true, className }: TiltCardProps) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const on = useSpring(0, { stiffness: 200, damping: 26 });
  const spring = { stiffness: 220, damping: 20, mass: 0.7 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(255 255 255 / .28), transparent 55%)`;
  return (
    <div className="[perspective:900px]">
      <motion.div
        onPointerMove={(e) => {
          if (reduced || e.pointerType === "touch") return;
          const box = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - box.left) / box.width);
          py.set((e.clientY - box.top) / box.height);
          on.set(1);
        }}
        onPointerLeave={() => { px.set(0.5); py.set(0.5); on.set(0); }}
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={cn("relative overflow-hidden rounded-xl border border-border bg-background text-foreground", className)}
      >
        {children}
        {glare && <motion.span aria-hidden className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: light, opacity: on }} />}
      </motion.div>
    </div>
  );
}
