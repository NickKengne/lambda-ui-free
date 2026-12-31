"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface DarkCtaProps {
  title: string;
  text?: string;
  /** Main button. */
  primary: { label: string; onClick?: () => void; href?: string };
  /** Second button. */
  secondary?: { label: string; onClick?: () => void; href?: string };
  /** Short facts under the buttons, such as "Free for 14 days". */
  facts?: string[];
  className?: string;
}

const button = "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-background/50";

function Action({ a, main }: { a: NonNullable<DarkCtaProps["secondary"]>; main?: boolean }) {
  const cls = cn(button, main ? "bg-background text-foreground hover:bg-background/90" : "border border-background/20 text-background hover:bg-background/10");
  return a.href ? <a href={a.href} onClick={a.onClick} className={cls}>{a.label}</a> : <button type="button" onClick={a.onClick} className={cls}>{a.label}</button>;
}

/** A closing call in reverse colors, over a field of dots a slow light passes through. */
export function DarkCta({ title, text, primary, secondary, facts, className }: DarkCtaProps) {
  const reduce = useReducedMotion();
  return (
    <section className={cn("relative w-full overflow-hidden rounded-2xl bg-foreground text-background", className)}>
      <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(theme(colors.background/16%)_1px,transparent_1px)] [background-size:18px_18px]" />
      <div aria-hidden className="dark-cta-light absolute inset-0 [background-image:radial-gradient(theme(colors.background/75%)_1.2px,transparent_1.2px)] [background-size:18px_18px] motion-reduce:hidden" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,theme(colors.foreground)_20%,transparent_75%)]" />
      <div className="relative flex flex-col items-center px-6 py-16 text-center sm:py-24">
        <motion.h2 initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }} className="max-w-[18ch] text-balance font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl">{title}</motion.h2>
        {text && <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.6 }} className="mt-4 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-background/60">{text}</motion.p>}
        <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.6 }} className="mt-8 flex flex-wrap justify-center gap-2.5">
          <Action a={primary} main />
          {secondary && <Action a={secondary} />}
        </motion.div>
        {facts && <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-background/50">{facts.map((f) => <li key={f}>{f}</li>)}</ul>}
      </div>
      <style dangerouslySetInnerHTML={{ __html: `.dark-cta-light{-webkit-mask-image:radial-gradient(260px circle at var(--mx,0%) 40%,#000,transparent);mask-image:radial-gradient(260px circle at var(--mx,0%) 40%,#000,transparent);animation:dark-cta-sweep 9s ease-in-out infinite alternate}@property --mx{syntax:"<percentage>";inherits:false;initial-value:0%}@keyframes dark-cta-sweep{from{--mx:0%}to{--mx:100%}}` }} />
    </section>
  );
}
