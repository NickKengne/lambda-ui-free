"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface FeatureRow { id: string; label: string; title: string; text: string; points?: string[]; media: React.ReactNode; link?: { label: string; href: string } }

export interface FeatureRowsProps { rows: FeatureRow[]; className?: string }

/** Text and picture side by side, swapping sides each row. The picture opens like a curtain when it comes into view. */
export function FeatureRows({ rows, className }: FeatureRowsProps) {
  const reduce = useReducedMotion();
  return (
    <section className={cn("flex w-full flex-col gap-20 text-foreground sm:gap-28", className)}>
      {rows.map((r, i) => (
        <div key={r.id} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} className={cn(i % 2 === 1 && "md:order-2")}>
            <p className="text-xs text-muted-foreground">{r.label}</p>
            <h3 className="mt-2 max-w-[20ch] text-balance text-2xl font-medium tracking-[-0.02em]">{r.title}</h3>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">{r.text}</p>
            {r.points && (
              <ul className="mt-5 grid gap-2 text-[13px]">
                {r.points.map((p, j) => (
                  <motion.li key={p} initial={reduce ? false : { opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + j * 0.07, duration: 0.4 }} className="flex items-start gap-2">
                    <HugeiconsIcon icon={Tick02Icon} aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{p}
                  </motion.li>
                ))}
              </ul>
            )}
            {r.link && <a href={r.link.href} className="mt-6 inline-block rounded text-[13px] font-medium underline-offset-4 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{r.link.label} →</a>}
          </motion.div>
          {/* The wrapper is watched, the inside is clipped: a clipped element never counts as in view */}
          <motion.div initial={reduce ? false : "hidden"} whileInView="shown" viewport={{ once: true, amount: 0.4 }}>
            <motion.div
              variants={{ hidden: { clipPath: i % 2 ? "inset(0% 0% 0% 100% round 12px)" : "inset(0% 100% 0% 0% round 12px)" }, shown: { clipPath: "inset(0% 0% 0% 0% round 12px)" } }}
              transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
              className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/40 [&>*]:size-full">
              {r.media}
            </motion.div>
          </motion.div>
        </div>
      ))}
    </section>
  );
}
