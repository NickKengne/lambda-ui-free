"use client";

import * as React from "react";
import * as Slider from "@radix-ui/react-slider";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, FavouriteIcon, NextIcon, PauseIcon, PlayIcon, PreviousIcon, Queue02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PlayerTrack { id: string; title: string; artist: string; /** An image address. */ cover: string; /** In seconds. */ length: number; liked?: boolean }

export interface PlayerNavbarProps {
  logo: React.ReactNode;
  tabs: { id: string; label: string }[];
  tab: string;
  onTabChange: (id: string) => void;
  /** The playing track is one of them. The ones after it are up next. */
  queue: PlayerTrack[];
  track: string;
  onTrackChange: (id: string) => void;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  /** In seconds. */
  position: number;
  onSeek: (seconds: number) => void;
  onLike: (id: string) => void;
  onSearch: () => void;
  onBack?: () => void;
  onForward?: () => void;
  user: { name: string };
  className?: string;
}

const iconBtn = "grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-35";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Four bars that move with the music, and rest when it stops. */
function Levels({ playing }: { playing: boolean }) {
  const reduced = useReducedMotion();
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0.5, 1, 0.65, 0.85].map((top, i) => (
        <motion.span key={i} className="h-full w-[2px] origin-bottom rounded-full bg-current" initial={false}
          animate={{ scaleY: playing && !reduced ? [0.25, top, 0.4, top * 0.8, 0.25] : 0.25 }} transition={playing && !reduced ? { duration: 0.9 + i * 0.17, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }} />
      ))}
    </span>
  );
}

/** A navbar for music and podcasts: the song plays inside the bar, with its controls, the queue, and a line along the bottom edge that you drag to seek. */
export function PlayerNavbar({ logo, tabs, tab, onTabChange, queue, track, onTrackChange, playing, onPlayingChange, position, onSeek, onLike, onSearch, onBack, onForward, user, className }: PlayerNavbarProps) {
  const reduced = useReducedMotion();
  const index = Math.max(0, queue.findIndex((t) => t.id === track));
  const now = queue[index];
  const next = queue.slice(index + 1);
  // While the thumb is held the line follows the finger, and the song moves on release
  const [held, setHeld] = React.useState<number | null>(null);
  const at = Math.min(held ?? position, now.length);

  const pages = (where: string) => (
    <nav aria-label="Main" className={cn("relative flex", where)}>
      <SlidingHighlight target="[aria-current=page]" className="rounded-full bg-muted" />
      {tabs.map((t) => <button key={t.id} type="button" aria-current={t.id === tab ? "page" : undefined} onClick={() => onTabChange(t.id)} className={cn("relative h-8 shrink-0 rounded-full px-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", t.id === tab ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>{t.label}</button>)}
    </nav>
  );

  return (
    <header className={cn("relative w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex h-16 items-center gap-3 px-3 sm:px-4 lg:grid lg:grid-cols-[1fr_minmax(0,420px)_1fr]">
        <div className="flex min-w-0 shrink-0 items-center gap-1">
          <a href="/" aria-label="Home" className="mr-1 grid size-8 shrink-0 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{logo}</a>
          {onBack && <button type="button" aria-label="Back" onClick={onBack} className={cn(iconBtn, "max-xl:hidden")}><HugeiconsIcon icon={ArrowLeft01Icon} size={17} aria-hidden /></button>}
          {onForward && <button type="button" aria-label="Forward" onClick={onForward} className={cn(iconBtn, "max-xl:hidden")}><HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden /></button>}
          {pages("max-lg:hidden")}
        </div>

        <section aria-label="Now playing" className="flex min-w-0 flex-1 items-center gap-3">
          <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
            <AnimatePresence initial={false}>
              <motion.img key={now.id} src={now.cover} alt="" initial={reduced ? false : { opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0 size-full object-cover" />
            </AnimatePresence>
          </span>
          <div className="min-w-0 flex-1" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={now.id} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
                <p className="truncate font-medium">{now.title}</p>
                <p className="truncate text-xs text-muted-foreground">{now.artist}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground max-sm:hidden">{clock(at)} / {clock(now.length)}</span>
          <div className="flex shrink-0 items-center">
            <button type="button" aria-label="Previous" disabled={index === 0 && position < 3} onClick={() => (position > 3 || index === 0 ? onSeek(0) : onTrackChange(queue[index - 1].id))} className={cn(iconBtn, "max-sm:hidden")}><HugeiconsIcon icon={PreviousIcon} size={16} aria-hidden /></button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => onPlayingChange(!playing)} className="mx-0.5 grid size-9 place-items-center rounded-full bg-foreground text-background outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"><HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={16} aria-hidden /></button>
            <button type="button" aria-label="Next" disabled={!next.length} onClick={() => onTrackChange(next[0].id)} className={iconBtn}><HugeiconsIcon icon={NextIcon} size={16} aria-hidden /></button>
          </div>
        </section>

        <div className="flex shrink-0 items-center justify-end gap-0.5">
          <motion.button type="button" aria-label={now.liked ? "Remove from your likes" : "Like"} aria-pressed={!!now.liked} onClick={() => onLike(now.id)} whileTap={reduced ? undefined : { scale: 0.8 }} className={cn(iconBtn, "max-sm:hidden", now.liked && "text-red-500 hover:text-red-500")}><HugeiconsIcon icon={FavouriteIcon} size={17} aria-hidden className={cn(now.liked && "[&_path]:fill-current")} /></motion.button>
          <Popover>
            <PopoverTrigger aria-label={`Queue, ${next.length} up next`} className={iconBtn}><HugeiconsIcon icon={Queue02Icon} size={17} aria-hidden /></PopoverTrigger>
            <PopoverContent align="end" className="w-[min(320px,92vw)] p-1.5">
              <div className="flex items-center gap-3 rounded-lg bg-muted/60 px-2 py-2">
                <span className="grid size-9 place-items-center"><Levels playing={playing} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate font-medium">{now.title}</span><span className="block truncate text-xs text-muted-foreground">{now.artist}</span></span>
              </div>
              <p className="px-2 pb-1 pt-3 text-xs text-muted-foreground">{next.length ? "Up next" : "Nothing up next"}</p>
              <ul className="max-h-64 overflow-y-auto">
                {next.map((t) => (
                  <li key={t.id}><button type="button" onClick={() => onTrackChange(t.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.cover} alt="" className="size-9 rounded object-cover" />
                    <span className="min-w-0 flex-1"><span className="block truncate">{t.title}</span><span className="block truncate text-xs text-muted-foreground">{t.artist}</span></span>
                    <span className="text-xs tabular-nums text-muted-foreground">{clock(t.length)}</span>
                  </button></li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
          <button type="button" aria-label="Search" onClick={onSearch} className={iconBtn}><HugeiconsIcon icon={Search01Icon} size={17} aria-hidden /></button>
          <a href="#account" aria-label="Your account" className="ml-1 flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring/40 max-sm:hidden"><Avatar name={user.name} size="sm" /></a>
        </div>
      </div>
      {pages("overflow-x-auto px-3 pb-3 [scrollbar-width:none] sm:px-4 lg:hidden")}
      <Slider.Root value={[at]} max={now.length} step={1} onValueChange={([v]) => setHeld(v)} onValueCommit={([v]) => { onSeek(v); setHeld(null); }}
        className="group absolute inset-x-0 -bottom-2 z-10 flex h-4 cursor-pointer touch-none select-none items-center">
        <Slider.Track className="relative h-0.5 w-full bg-transparent transition-[height] group-hover:h-1 group-hover:bg-border"><Slider.Range className="absolute h-full bg-foreground" /></Slider.Track>
        <Slider.Thumb aria-label="Position in the song" aria-valuetext={`${clock(at)} of ${clock(now.length)}`} className={cn("block size-3 rounded-full bg-foreground opacity-0 outline-none transition-opacity focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-ring/30 group-hover:opacity-100", held !== null && "opacity-100")} />
      </Slider.Root>
    </header>
  );
}
