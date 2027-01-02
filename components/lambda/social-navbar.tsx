"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowUp02Icon, PlusSignIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface SocialTab { id: string; label: string; icon: IconSvgElement; /** Unread things. Over 99 reads "99+". */ count?: number }

export interface SocialNavbarProps {
  logo: React.ReactNode;
  /** Four or five. On phones they move to the bottom of the screen. */
  tabs: SocialTab[];
  value: string;
  onValueChange: (id: string) => void;
  onSearch: (query: string) => void;
  onPost: () => void;
  /** Posts that came in since the feed was loaded, and who wrote them. A pill under the bar offers to show them. */
  fresh?: { count: number; people: string[] };
  onFresh?: () => void;
  user: { name: string };
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function Tabs({ tabs, value, onValueChange, className }: Pick<SocialNavbarProps, "tabs" | "value" | "onValueChange"> & { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <nav aria-label="Main" className={cn("relative", className)}>
      <SlidingHighlight target="[aria-current=page]" className="after:absolute after:inset-x-5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground max-md:after:bottom-auto max-md:after:top-0" />
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} type="button" aria-label={t.count ? `${t.label}, ${t.count} new` : t.label} title={t.label} aria-current={on ? "page" : undefined} onClick={() => onValueChange(t.id)}
            className={cn("relative grid h-14 place-items-center rounded-md transition-colors focus-visible:ring-inset max-md:flex-1 md:w-20", ring, on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
            <span className="relative">
              <HugeiconsIcon icon={t.icon} size={22} strokeWidth={on ? 2 : 1.5} aria-hidden />
              <AnimatePresence initial={false}>
                {!!t.count && <motion.span initial={reduced ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-1.5 left-3 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-medium text-white ring-2 ring-background"><AnimatedCounter value={t.count > 99 ? "99+" : t.count} /></motion.span>}
              </AnimatePresence>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/** A navbar for a social app: icon tabs in the middle with their unread counts, search, a post button, and a pill that drops in when new posts are waiting. On phones the tabs become a bar at the bottom. */
export function SocialNavbar({ logo, tabs, value, onValueChange, onSearch, onPost, fresh, onFresh, user, className }: SocialNavbarProps) {
  const [q, setQ] = React.useState("");
  const reduced = useReducedMotion();
  return (
    <>
      <header className={cn("sticky top-0 z-40 w-full border-b border-border bg-background/90 text-[13px] text-foreground backdrop-blur-xl", className)}>
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-3 sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <a href="/" aria-label="Home" className={cn("shrink-0 rounded-md", ring)}>{logo}</a>
            <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) onSearch(q.trim()); }} className="flex h-9 w-full min-w-0 max-w-60 items-center gap-2 rounded-full bg-muted px-3.5 text-muted-foreground transition-shadow focus-within:ring-2 focus-within:ring-ring/40">
              <HugeiconsIcon icon={Search01Icon} size={15} aria-hidden />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people and posts" placeholder="Search" className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground max-md:text-base [&::-webkit-search-cancel-button]:hidden" />
            </form>
          </div>
          <Tabs tabs={tabs} value={value} onValueChange={onValueChange} className="flex max-md:hidden" />
          <div className="flex shrink-0 items-center justify-end gap-3">
            <button type="button" onClick={onPost} className={cn("flex h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background", ring)}><HugeiconsIcon icon={PlusSignIcon} size={15} strokeWidth={2} aria-hidden />Post</button>
            <a href="#profile" aria-label="Your profile" className={cn("flex rounded-full", ring)}><Avatar name={user.name} /></a>
          </div>
        </div>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-full flex justify-center pt-3">
          <AnimatePresence>
            {fresh && fresh.count > 0 && (
              <motion.button type="button" onClick={onFresh} initial={reduced ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.94 }} transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={cn("pointer-events-auto flex h-9 items-center gap-2 rounded-full border border-border bg-popover pl-3 pr-3.5 font-medium text-popover-foreground shadow-lg", ring)}>
                <HugeiconsIcon icon={ArrowUp02Icon} size={14} strokeWidth={2} aria-hidden />
                <span aria-hidden className="flex -space-x-1.5">{fresh.people.slice(0, 3).map((name) => <Avatar key={name} name={name} size="xs" className="ring-2 ring-popover" />)}</span>
                <span><AnimatedCounter value={fresh.count} /> new {fresh.count === 1 ? "post" : "posts"}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </header>
      <Tabs tabs={tabs} value={value} onValueChange={onValueChange} className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] text-foreground backdrop-blur-xl md:hidden" />
    </>
  );
}
