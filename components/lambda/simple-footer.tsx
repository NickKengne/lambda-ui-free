"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface SimpleFooterProps {
  logo: React.ReactNode;
  links: { label: string; href: string }[];
  /** Small print, such as the year and the company. */
  legal: React.ReactNode;
  /** A live status. */
  status?: { label: string; href: string; ok: boolean };
  /** Shows a button that scrolls to the top. */
  backToTop?: boolean;
  className?: string;
}

/** One line: logo, links with a highlight that follows the pointer, status, and back to top. */
export function SimpleFooter({ logo, links, legal, status, backToTop = true, className }: SimpleFooterProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  return (
    <footer className={cn("w-full border-t border-border text-[13px] text-foreground", className)}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-4 px-5 py-6">
        <div className="flex items-center gap-2 font-medium">{logo}</div>
        <nav aria-label="Footer" className="max-md:order-last max-md:w-full">
          <ul className="relative -mx-2 flex flex-wrap" onPointerLeave={() => setHover(null)}>
            <SlidingHighlight as="li" target="[data-hover=true]" className="rounded-md bg-muted" />
            {links.map((l, i) => (
              <li key={l.label} className="relative" data-hover={hover === i} onPointerEnter={() => setHover(i)}>
                <a href={l.href} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className="relative block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground">
          {status && (
            <a href={status.href} className="flex items-center gap-2 rounded transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
              <span aria-hidden className="relative flex size-1.5"><span className={cn("absolute inset-0 rounded-full motion-safe:animate-ping", status.ok ? "bg-emerald-500/60" : "bg-red-500/60")} /><span className={cn("relative size-1.5 rounded-full", status.ok ? "bg-emerald-500" : "bg-red-500")} /></span>
              {status.label}
            </a>
          )}
          <span>{legal}</span>
          {backToTop && (
            <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
              className="group grid size-8 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
              <HugeiconsIcon icon={ArrowUp01Icon} aria-hidden className="size-3.5 transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
