"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { PinIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PeekSidebarProps {
  logo: React.ReactNode;
  name: string;
  groups: { label?: string; items: { id: string; label: string; icon: IconSvgElement; count?: number }[] }[];
  value: string;
  onValueChange: (id: string) => void;
  user: { name: string; detail: string };
  defaultPinned?: boolean;
  className?: string;
}

/** A thin rail of icons that opens over the page while the pointer or focus is on it, and closes when it leaves. Pin it to keep it open and push the page instead. */
export function PeekSidebar({ logo, name, groups, value, onValueChange, user, defaultPinned = false, className }: PeekSidebarProps) {
  const [pinned, setPinned] = React.useState(defaultPinned);
  const [peek, setPeek] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  const reduced = useReducedMotion();
  const wide = pinned || peek;
  const enter = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setPeek(true), 120); };
  const leave = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setPeek(false), 200); };
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className={cn("relative h-full shrink-0 transition-[width] duration-200", pinned ? "w-60" : "w-[60px]", className)}>
      <motion.nav aria-label={name} initial={false} animate={{ width: wide ? 240 : 60 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }}
        onPointerEnter={enter} onPointerLeave={leave} onFocus={() => setPeek(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setPeek(false); }}
        className={cn("absolute inset-y-0 left-0 z-30 flex flex-col overflow-hidden border-r border-border bg-background py-3 text-[13px] text-foreground", peek && !pinned && "shadow-[16px_0_40px_-20px_rgba(0,0,0,.3)]")}>
        <div className="flex h-9 items-center gap-2.5 px-[14px]">
          <span className="grid size-8 shrink-0 place-items-center [&>*]:size-full">{logo}</span>
          <span className={cn("flex-1 truncate font-medium transition-opacity", wide ? "opacity-100" : "opacity-0")}>{name}</span>
          <button type="button" aria-label={pinned ? "Unpin the sidebar" : "Pin the sidebar open"} aria-pressed={pinned} tabIndex={wide ? 0 : -1} onClick={() => setPinned(!pinned)}
            className={cn("grid size-7 shrink-0 place-items-center rounded-md outline-none transition-[opacity,color] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40", wide ? "opacity-100" : "opacity-0", pinned ? "text-foreground" : "text-muted-foreground")}>
            <HugeiconsIcon icon={PinIcon} size={15} aria-hidden className={cn("transition-transform", pinned && "-rotate-45")} />
          </button>
        </div>
        <div className="relative mt-4 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-2.5">
          <SlidingHighlight target="[aria-current=page]" className="rounded-lg bg-muted" />
          {groups.map((g, gi) => (
            <div key={g.label ?? gi}>
              {g.label && <p className={cn("h-6 whitespace-nowrap px-2 text-xs text-muted-foreground transition-opacity", wide ? "opacity-100" : "opacity-0")}>{g.label}</p>}
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-px">
                {g.items.map((it) => (
                  <li key={it.id}>
                    <button type="button" aria-current={it.id === value ? "page" : undefined} aria-label={wide ? undefined : it.label} onClick={() => onValueChange(it.id)}
                      className={cn("relative flex h-9 w-full items-center gap-3 whitespace-nowrap rounded-lg px-[10px] text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", it.id === value ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
                      <span className="relative grid shrink-0"><HugeiconsIcon icon={it.icon} size={18} aria-hidden />{!!it.count && !wide && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-foreground ring-2 ring-background" />}</span>
                      <span className={cn("flex-1 transition-opacity", wide ? "opacity-100" : "opacity-0")}>{it.label}</span>
                      {!!it.count && <span className={cn("text-xs tabular-nums transition-opacity", wide ? "opacity-100" : "opacity-0")}><AnimatedCounter value={it.count} /></span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2.5 whitespace-nowrap px-[14px] pt-2">
          <Avatar name={user.name} size="sm" />
          <span className={cn("min-w-0 leading-tight transition-opacity", wide ? "opacity-100" : "opacity-0")}><span className="block truncate font-medium">{user.name}</span><span className="block truncate text-xs text-muted-foreground">{user.detail}</span></span>
        </div>
      </motion.nav>
    </div>
  );
}
