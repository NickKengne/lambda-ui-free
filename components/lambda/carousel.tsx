"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface CarouselProps {
  label: string;
  /** One element per slide. */
  children: React.ReactNode;
  /** Width of a slide, for example "80%", to show a part of the next one. */
  slideWidth?: string;
  className?: string;
}

/** Built on native scrolling, so swipes feel right on every device. Never moves by itself. */
export function Carousel({ label, children, slideWidth = "100%", className }: CarouselProps) {
  const track = React.useRef<HTMLUListElement>(null);
  const slides = React.Children.toArray(children);
  const [active, setActive] = React.useState(0);

  function read() {
    const el = track.current;
    if (!el) return;
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) return setActive(slides.length - 1);
    const items = Array.from(el.children) as HTMLElement[];
    const start = items[0]?.offsetLeft ?? 0;
    setActive(items.reduce((best, item, i) => (Math.abs(item.offsetLeft - start - el.scrollLeft) < Math.abs(items[best].offsetLeft - start - el.scrollLeft) ? i : best), 0));
  }
  function go(index: number) {
    const el = track.current;
    const item = el?.children[Math.min(slides.length - 1, Math.max(0, index))] as HTMLElement | undefined;
    if (!el || !item) return;
    el.scrollTo({ left: item.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const arrow = "grid size-7 place-items-center rounded-full border border-border bg-background text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-30";
  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("w-full", className)}>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={`${label}, slides`}
        onScroll={read}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          go(active + (e.key === "ArrowRight" ? 1 : -1));
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-[10px] outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li key={i} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} className="shrink-0 snap-start" style={{ width: slideWidth }}>{slide}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between">
        <div aria-hidden className="flex gap-1.5">
          {slides.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full transition-all duration-200 motion-reduce:transition-none", i === active ? "w-4 bg-foreground" : "w-1.5 bg-foreground/20")} />)}
        </div>
        <span role="status" className="sr-only">Slide {active + 1} of {slides.length}</span>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Previous slide" disabled={active === 0} onClick={() => go(active - 1)} className={arrow}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" /></button>
          <button type="button" aria-label="Next slide" disabled={active === slides.length - 1} onClick={() => go(active + 1)} className={arrow}><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5" /></button>
        </div>
      </div>
    </section>
  );
}
