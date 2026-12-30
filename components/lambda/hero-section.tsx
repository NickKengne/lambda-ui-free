"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface HeroSectionProps { note?: { text: string; href: string }; title: string; text: string; actions: React.ReactNode; /** Small print under the buttons. */ hint?: React.ReactNode; /** Your product, for real. */ media?: React.ReactNode; align?: "center" | "left"; className?: string }

export function HeroSection({ note, title, text, actions, hint, media, align = "center", className }: HeroSectionProps) {
  const center = align === "center";
  return (
    <section className={cn("w-full text-foreground", className)}>
      <div className={cn("mx-auto flex max-w-5xl flex-col px-4 pt-14 sm:pt-20", center ? "items-center text-center" : "items-start")}>
        {note && <a href={note.href} className="group mb-5 flex items-center gap-1 rounded-full border border-border py-1 pl-3 pr-2 text-xs text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{note.text}<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>}
        <h1 className="max-w-[18ch] text-balance text-4xl font-medium leading-[1.06] tracking-[-0.03em] sm:text-5xl md:text-[56px]">{title}</h1>
        <p className="mt-5 max-w-[52ch] text-pretty text-base leading-relaxed text-muted-foreground">{text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-2.5">{actions}</div>
        {hint && <p className="mt-4 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {media && <div className="mx-auto mt-12 max-w-5xl px-4 sm:mt-16"><div className="overflow-hidden rounded-xl border border-border bg-background [&>img]:w-full">{media}</div></div>}
    </section>
  );
}
