"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/utils";

export interface GridFeature { title: string; text: string; icon?: IconSvgElement; /** A small piece of your product. */ media?: React.ReactNode; /** Takes two columns. */ wide?: boolean; href?: string }

export interface FeatureGridProps { title: string; text?: string; features: GridFeature[]; className?: string }

export function FeatureGrid({ title, text, features, className }: FeatureGridProps) {
  return (
    <section className={cn("w-full text-foreground", className)}>
      <div className="mb-8 max-w-xl"><h2 className="text-balance text-2xl font-medium tracking-[-0.02em] sm:text-3xl">{title}</h2>{text && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{text}</p>}</div>
      <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <li key={f.title} className={cn("group relative flex flex-col bg-background p-5 text-[13px]", f.wide && "sm:col-span-2")}>
            {f.media && <div className="mb-5 flex min-h-36 flex-1 items-center justify-center overflow-hidden">{f.media}</div>}
            <h3 className="flex items-center gap-2 text-sm font-medium">{f.icon && <HugeiconsIcon icon={f.icon} aria-hidden className="size-4 text-muted-foreground" />}{f.href ? <a href={f.href} className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring/40 group-hover:underline group-hover:underline-offset-2">{f.title}</a> : f.title}</h3>
            <p className="mt-1.5 max-w-[46ch] leading-relaxed text-muted-foreground">{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
