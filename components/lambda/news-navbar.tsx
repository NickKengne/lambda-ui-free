"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PauseIcon, PlayIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface NewsNavbarProps {
  /** The name of the paper, set large. */
  name: string;
  /** Already written out, such as "Monday, December 21". */
  date: string;
  /** A short line across from the date, such as the edition or the weather. */
  edition?: string;
  sections: { id: string; label: string }[];
  section: string;
  onSectionChange: (id: string) => void;
  /** Headlines of the moment, one after the other. */
  live?: { text: string; href: string }[];
  /** How long each one stays, in ms. */
  every?: number;
  onSearch: () => void;
  subscribe: { label: string; href: string };
  /** The element that scrolls, when it is not the page. */
  scrollRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** The masthead leaves with the page: the bar sticks this far above the top, so only the sections stay. */
const MASTHEAD = 112;
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function Live({ items, every }: { items: { text: string; href: string }[]; every: number }) {
  const [at, setAt] = React.useState(0);
  const [stopped, setStopped] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const reduced = useReducedMotion();
  React.useEffect(() => {
    if (stopped || held || items.length < 2) return;
    const timer = setInterval(() => setAt((n) => n + 1), every);
    return () => clearInterval(timer);
  }, [stopped, held, items.length, every]);
  const item = items[at % items.length];
  return (
    <section aria-label="Live headlines" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} className="border-b border-border">
      <div className="mx-auto flex h-9 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <span className="flex shrink-0 items-center gap-1.5 font-medium text-red-600 dark:text-red-400"><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" />Live</span>
        <div className="relative h-5 min-w-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.a key={at} href={item.href} initial={reduced ? { opacity: 0 } : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduced ? { opacity: 0 } : { y: -20, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 truncate leading-5 outline-none hover:underline focus-visible:underline">{item.text}</motion.a>
          </AnimatePresence>
        </div>
        {items.length > 1 && <button type="button" aria-label={stopped ? "Play the headlines" : "Pause the headlines"} onClick={() => setStopped(!stopped)} className={cn("grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:text-foreground", ring)}><HugeiconsIcon icon={stopped ? PlayIcon : PauseIcon} size={13} aria-hidden /></button>}
      </div>
    </section>
  );
}

/** A navbar for a newspaper or a magazine. The large name scrolls away and comes back small beside the sections, which stay, with a line that tells how much is left to read. */
export function NewsNavbar({ name, date, edition, sections, section, onSectionChange, live = [], every = 5000, onSearch, subscribe, scrollRef, className }: NewsNavbarProps) {
  const { scrollY, scrollYProgress } = useScroll(scrollRef ? { container: scrollRef } : undefined);
  const [small, setSmall] = React.useState(false);
  const reduced = useReducedMotion();
  useMotionValueEvent(scrollY, "change", (y) => setSmall(y > MASTHEAD - 20));
  return (
    <>
      <header style={{ top: -MASTHEAD }} className={cn("sticky z-40 w-full bg-background text-[13px] text-foreground", className)}>
        <div style={{ height: MASTHEAD }} className="mx-auto grid max-w-6xl grid-cols-2 content-center items-center gap-y-1 px-4 sm:grid-cols-[1fr_auto_1fr] sm:px-6">
          <p className="text-muted-foreground max-sm:order-2"><span className="block">{date}</span>{edition && <span className="block text-xs max-sm:hidden">{edition}</span>}</p>
          <a href="/" tabIndex={small ? -1 : undefined} className={cn("rounded-md px-2 text-center font-display text-[clamp(30px,6vw,52px)] leading-none tracking-tight max-sm:order-1 max-sm:col-span-2", ring)}>{name}</a>
          <span className="flex justify-end max-sm:order-3"><a href={subscribe.href} tabIndex={small ? -1 : undefined} className={cn("flex h-8 items-center rounded-full bg-foreground px-4 font-medium text-background transition-opacity hover:opacity-90 max-sm:h-7 max-sm:px-3 max-sm:text-xs", ring)}>{subscribe.label}</a></span>
        </div>
        <div className="border-y border-border">
          <div className="mx-auto flex h-11 max-w-6xl items-center px-4 sm:px-6">
            <motion.a href="/" aria-hidden={!small} tabIndex={small ? undefined : -1} initial={false} animate={{ width: small ? "auto" : 0, opacity: small ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }} className="shrink-0 overflow-hidden whitespace-nowrap font-display text-lg tracking-tight outline-none focus-visible:underline"><span className="pr-5">{name}</span></motion.a>
            <nav aria-label="Sections" className="relative -ml-3 flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
              <SlidingHighlight target="[aria-current=page]" className="after:absolute after:inset-x-3 after:bottom-0 after:h-[1.5px] after:bg-foreground" />
              {sections.map((s) => <button key={s.id} type="button" aria-current={s.id === section ? "page" : undefined} onClick={() => onSectionChange(s.id)} className={cn("relative h-11 shrink-0 px-3 transition-colors focus-visible:ring-inset", ring, s.id === section ? "font-medium" : "text-muted-foreground hover:text-foreground")}>{s.label}</button>)}
            </nav>
            <button type="button" aria-label="Search" onClick={onSearch} className={cn("ml-2 grid size-8 shrink-0 place-items-center rounded-full transition-colors hover:bg-muted", ring)}><HugeiconsIcon icon={Search01Icon} size={16} aria-hidden /></button>
          </div>
        </div>
        <motion.span aria-hidden style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 -bottom-px block h-0.5 origin-left bg-foreground" />
      </header>
      {live.length > 0 && <div className="bg-background text-[13px] text-foreground"><Live items={live} every={every} /></div>}
    </>
  );
}
