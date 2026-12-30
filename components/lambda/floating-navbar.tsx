"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface FloatingNavbarProps {
  logo: React.ReactNode;
  links: { label: string; href: string }[];
  /** The main button, on the right. */
  cta: { label: string; href: string };
  /** A quieter link before it, such as Sign in. */
  secondary?: { label: string; href: string };
  /** The element that scrolls, when it is not the page. */
  scrollRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** A pill navbar that floats over the page. It tightens and frosts once you scroll, hides when you scroll down and comes back when you scroll up. A soft highlight follows the pointer across the links. On phones it opens into a panel. */
export function FloatingNavbar({ logo, links, cta, secondary, scrollRef, className }: FloatingNavbarProps) {
  const { scrollY } = useScroll(scrollRef ? { container: scrollRef } : undefined);
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [hover, setHover] = React.useState<number | null>(null);
  const [menu, setMenu] = React.useState(false);
  const reduced = useReducedMotion();
  const id = React.useId();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 12);
    if (!menu) setHidden(y > 160 && y > prev + 2 ? true : y < prev - 2 ? false : hidden);
  });
  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 34 };
  const link = "relative z-10 flex h-9 items-center rounded-full px-3.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

  return (
    <motion.header initial={false} animate={{ y: hidden ? -96 : 0 }} transition={spring} onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
      className={cn("pointer-events-none sticky top-0 z-40 flex justify-center px-4 pt-3", className)}>
      <motion.div layout transition={spring} style={{ borderRadius: menu ? 22 : 999 }}
        className={cn("pointer-events-auto w-full overflow-hidden border text-foreground transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
          scrolled || menu ? "max-w-3xl border-border bg-background/75 shadow-[0_10px_30px_-14px_rgba(0,0,0,.25)] backdrop-blur-xl" : "max-w-5xl border-transparent bg-transparent")}>
        <div className="flex h-14 items-center gap-2 pl-4 pr-2">
          <a href="/" className="mr-2 flex shrink-0 items-center gap-2 rounded-md font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{logo}</a>
          <nav aria-label="Main" className="hidden flex-1 justify-center md:flex" onPointerLeave={() => setHover(null)}>
            <ul className="relative flex">
              <SlidingHighlight target="[data-hover]" className="rounded-full bg-foreground/[.06]" />
              {links.map((l, i) => (
                <li key={l.label} onPointerEnter={() => setHover(i)}>
                  <a href={l.href} data-hover={hover === i || undefined} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className={link}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {secondary && <a href={secondary.href} className={cn(link, "max-sm:hidden")}>{secondary.label}</a>}
            <a href={cta.href} className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-[13px] font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background">{cta.label}</a>
            <button type="button" aria-label={menu ? "Close the menu" : "Open the menu"} aria-expanded={menu} aria-controls={`${id}-menu`} onClick={() => setMenu(!menu)} className="grid size-9 place-items-center rounded-full outline-none hover:bg-foreground/[.06] focus-visible:ring-2 focus-visible:ring-ring/40 md:hidden">
              <span aria-hidden className="relative block h-2.5 w-4">
                <span className={cn("absolute left-0 top-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-300", menu && "translate-y-[4.5px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-300", menu && "-translate-y-[4.5px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {menu && (
            <motion.nav id={`${id}-menu`} aria-label="Menu" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.25 }} className="md:hidden">
              <ul className="grid gap-0.5 px-2 pb-3">
                {links.map((l, i) => (
                  <motion.li key={l.label} initial={reduced ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, transition: { delay: reduced ? 0 : 0.04 * i } }}>
                    <a href={l.href} className="flex h-11 items-center rounded-xl px-3 text-[15px] font-medium outline-none hover:bg-foreground/[.05] focus-visible:ring-2 focus-visible:ring-ring/40">{l.label}</a>
                  </motion.li>
                ))}
                {secondary && <li><a href={secondary.href} className="flex h-11 items-center rounded-xl px-3 text-[15px] text-muted-foreground outline-none hover:bg-foreground/[.05] focus-visible:ring-2 focus-visible:ring-ring/40">{secondary.label}</a></li>}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.header>
  );
}
