"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { GradientMesh } from "@/components/lambda/gradient-mesh";
import { WordRotate } from "@/components/lambda/word-rotate";
import { cn } from "@/lib/utils";

export interface MeshHeroProps {
  /** Words before the one that changes. */
  title: string;
  /** The word that changes. */
  words: string[];
  text: string;
  /** Buttons. */
  actions: React.ReactNode;
  /** Your product, shown over the color. */
  children?: React.ReactNode;
  /** A small line under the buttons. */
  note?: React.ReactNode;
  colors?: string[];
  className?: string;
}

export function MeshHero({ title, words, text, actions, children, note, colors, className }: MeshHeroProps) {
  const reduced = useReducedMotion();
  const rise = (i: number) => ({ initial: { opacity: 0, y: reduced ? 0 : 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { delay: i * 0.08, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] as const } });
  return (
    <section className={cn("relative w-full overflow-hidden bg-background text-foreground", className)}>
      <div className="mx-auto max-w-5xl px-5 pt-16 sm:px-10 sm:pt-24">
        <motion.h1 {...rise(0)} className="max-w-[14ch] font-display text-5xl font-medium leading-[1.04] tracking-[-.045em] sm:text-7xl">{title} <WordRotate words={words} /></motion.h1>
        <motion.p {...rise(1)} className="mt-6 max-w-[46ch] text-lg leading-7 text-muted-foreground">{text}</motion.p>
        <motion.div {...rise(2)} className="mt-8 flex flex-wrap items-center gap-3">{actions}</motion.div>
        {note && <motion.div {...rise(3)} className="mt-4 text-[13px] text-muted-foreground">{note}</motion.div>}
      </div>
      <div className="relative mt-14"><div aria-hidden className="absolute inset-x-0 bottom-0 top-[18%]" style={{ clipPath: "polygon(0 14%, 100% 0, 100% 100%, 0 100%)" }}><GradientMesh colors={colors} className="size-full" /></div>{children && <motion.div {...rise(4)} className="relative mx-auto max-w-5xl px-5 pb-14 sm:px-10">{children}</motion.div>}</div>
    </section>
  );
}
