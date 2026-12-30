"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface CtaSectionProps { title: string; text?: string; actions: React.ReactNode; /** Bottom right, cut by the edge. */ media?: React.ReactNode; className?: string }

export function CtaSection({ title, text, actions, media, className }: CtaSectionProps) {
  return (
    <section className={cn("relative w-full overflow-hidden rounded-xl border border-border bg-muted/50 text-foreground", media && "grid md:grid-cols-[1.1fr_1fr]", className)}>
      <div className={cn("p-8 sm:p-12", !media && "flex flex-col items-center text-center")}><h2 className="max-w-[20ch] text-balance text-2xl font-medium leading-tight tracking-[-0.025em] sm:text-[34px]">{title}</h2>{text && <p className="mt-3 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-muted-foreground">{text}</p>}<div className="mt-6 flex flex-wrap gap-2.5">{actions}</div></div>
      {media && <div aria-hidden className="relative min-h-52 max-md:hidden"><div className="absolute left-0 top-10 w-[560px] overflow-hidden rounded-tl-xl border-l border-t border-border bg-background">{media}</div></div>}
    </section>
  );
}
