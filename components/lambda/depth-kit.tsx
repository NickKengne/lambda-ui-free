"use client";

import * as React from "react";
import { Avatar } from "@/components/lambda/avatar";
import { cn } from "@/lib/utils";

const FRAME = "mx-auto w-full max-w-[1200px] border-border xl:border-x";
/** Light from above, a floor below. The color is mixed with the page, so it works in both themes. */
const LIGHT = "radial-gradient(90% 70% at 50% 8%, color-mix(in oklab, var(--tone) 5%, var(--color-background, hsl(var(--background)))), transparent 70%), linear-gradient(to bottom, color-mix(in oklab, var(--tone) 15%, var(--color-background, hsl(var(--background)))) 0 58%, color-mix(in oklab, var(--tone) 32%, var(--color-background, hsl(var(--background)))))";

/** A lit, colored surface for an object or a panel to stand on. */
export function DepthStage({ tone, children, className }: { tone: string; children: React.ReactNode; className?: string }) {
  return <div style={{ "--tone": tone, backgroundImage: LIGHT } as React.CSSProperties} className={cn("relative isolate [&_:where(.text-muted-foreground)]:text-[hsl(225_6%_35%)] dark:[&_:where(.text-muted-foreground)]:text-[hsl(0_0%_74%)]", className)}>{children}</div>;
}

/** A panel that floats above the surface behind it. */
export function DepthPanel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-xl border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,.06),0_14px_28px_-12px_rgba(0,0,0,.18),0_44px_72px_-28px_rgba(0,0,0,.3)]", className)}>{children}</div>;
}

/** Tailwind 4 works these out once, at the top of the page. A dark part inside a light page needs its own. */
const OWN_COLORS = "[--color-foreground:theme(colors.foreground)] [--color-border:theme(colors.border)] [--color-muted:theme(colors.muted)] [--color-muted-foreground:theme(colors.muted.foreground)] [--color-chart-1:theme(colors.chart.1)] [--color-chart-2:theme(colors.chart.2)] [--color-chart-3:theme(colors.chart.3)] [--color-chart-4:theme(colors.chart.4)] [--color-chart-5:theme(colors.chart.5)]";

/** A dark part of the page, in both themes. */
export function DepthBand({ children }: { children: React.ReactNode }) {
  return <div className={cn("dark bg-[hsl(225_8%_6%)] text-foreground [--color-background:hsl(225_8%_6%)] [&_:where(.bg-background)]:bg-[hsl(225_8%_6%)]", OWN_COLORS)}>{children}</div>;
}

/** Words on the left, an object on a lit surface on the right, and a panel that overlaps both. */
export function DepthHero({ eyebrow, title, text, actions, note, tone, float, children }: { eyebrow?: React.ReactNode; title: string; text: string; actions: React.ReactNode; note?: React.ReactNode; tone: string; float?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section><div className={cn(FRAME, "grid lg:min-h-[680px] lg:grid-cols-[1fr_1.1fr]")}>
      <div className="flex flex-col justify-center px-6 pb-14 pt-16 sm:px-10 lg:py-20">
        {eyebrow && <div className="mb-8 text-[13px] text-muted-foreground">{eyebrow}</div>}
        <h1 className="max-w-[16ch] text-balance font-display text-[42px] font-medium leading-[1.06] tracking-[-0.042em] sm:text-[56px]">{title}</h1>
        <p className="mt-6 max-w-[44ch] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{text}</p>
        <div className="mt-9 flex flex-wrap gap-3">{actions}</div>
        {note && <div className="mt-6 text-[13px] text-muted-foreground">{note}</div>}
      </div>
      <DepthStage tone={tone} className="flex min-w-0 flex-col justify-center border-border lg:border-l">
        {children}
        {float && <div className="relative z-10 px-6 pb-8 sm:px-10 lg:absolute lg:bottom-10 lg:left-0 lg:w-[320px] lg:-translate-x-14 lg:p-0">{float}</div>}
      </DepthStage>
    </div></section>
  );
}

/** Places a block of the library in the frame of the page, with titles of the same size. */
export function DepthBlock({ id, tone, children, className }: { id?: string; /** Lights the block with a color. */ tone?: string; children: React.ReactNode; className?: string }) {
  const Surface = tone ? DepthStage : "div";
  return <section id={id} className="border-t border-border"><Surface {...(tone ? { tone } : null) as { tone: string }} className={cn(FRAME, tone && "[&_.opacity-40]:opacity-75 [&_.opacity-45]:opacity-75 [&_.opacity-50]:opacity-75", "[&>section]:bg-transparent [&>section>div]:max-w-none [&>section>div]:sm:px-10 [&_h2]:max-w-[33ch] [&_h2]:text-[26px] [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.03em] sm:[&_h2]:text-[36px] sm:[&_h2]:leading-[1.16]", className)}>{children}</Surface></section>;
}

/** A picture that fills its half, and one person's words. */
export function DepthQuote({ quote, name, role, photo, image, alt }: { quote: string; name: string; role: string; photo?: string; image: string; alt: string }) {
  return (
    <section aria-label={`From ${name}`} className="border-t border-border"><div className={cn(FRAME, "grid lg:grid-cols-[1fr_1.2fr]")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={alt} loading="lazy" className="h-72 w-full object-cover sm:h-96 lg:h-full lg:min-h-[480px]" />
      <figure className="flex flex-col justify-between gap-16 bg-muted/40 px-6 py-14 sm:px-10 sm:py-20">
        <blockquote className="max-w-[30ch] text-pretty font-display text-2xl font-medium leading-[1.28] tracking-[-0.025em] sm:text-[34px]">&ldquo;{quote}&rdquo;</blockquote>
        <figcaption className="flex items-center gap-3 text-sm"><Avatar name={name} src={photo} size="lg" /><span><span className="block font-medium">{name}</span><span className="block text-muted-foreground">{role}</span></span></figcaption>
      </figure>
    </div></section>
  );
}
