"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon, Search01Icon, Settings02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

export interface StreamingTitle { id: string; name: string; detail: string; /** A wide image address. */ image: string }
export interface StreamingProfile { id: string; name: string; /** Such as "Kids". */ note?: string }

export interface StreamingNavbarProps {
  logo: React.ReactNode;
  links: { id: string; label: string }[];
  value: string;
  onValueChange: (id: string) => void;
  /** Shown in the Genres panel. Each one brings up its own titles. */
  genres: { id: string; label: string; titles: StreamingTitle[] }[];
  onGenre?: (id: string) => void;
  /** Called as people type. */
  search: (query: string) => StreamingTitle[];
  onOpen: (title: StreamingTitle) => void;
  profiles: StreamingProfile[];
  profile: string;
  onProfileChange: (id: string) => void;
  /** Lies over the artwork below, clear at first and solid once you scroll. */
  overlay?: boolean;
  /** The element that scrolls, when it is not the page. */
  scrollRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-white/60";

function Poster({ title, onOpen, index, still }: { title: StreamingTitle; onOpen: () => void; index: number; still: boolean }) {
  return (
    <motion.li initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: still ? 0 : index * 0.035 }}>
      <button type="button" onClick={onOpen} className={cn("group/poster block w-full rounded-lg text-left", ring)}>
        <span className="block aspect-video overflow-hidden rounded-lg bg-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={title.image} alt="" className="size-full object-cover transition-transform duration-500 group-hover/poster:scale-105" />
        </span>
        <span className="mt-2 block truncate font-medium">{title.name}</span>
        <span className="block truncate text-xs text-white/60">{title.detail}</span>
      </button>
    </motion.li>
  );
}

/** A navbar for films and series. It lies clear over the artwork and turns solid as you scroll, opens genres onto their titles, searches with pictures, and switches profile. Always dark. */
export function StreamingNavbar({ logo, links, value, onValueChange, genres, onGenre, search, onOpen, profiles, profile, onProfileChange, overlay = true, scrollRef, className }: StreamingNavbarProps) {
  const { scrollY } = useScroll(scrollRef ? { container: scrollRef } : undefined);
  const [scrolled, setScrolled] = React.useState(false);
  const [panel, setPanel] = React.useState<"genres" | "search" | null>(null);
  const [genre, setGenre] = React.useState(genres[0]?.id);
  const [q, setQ] = React.useState("");
  const root = React.useRef<HTMLElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const searchButton = React.useRef<HTMLButtonElement>(null);
  const reduced = !!useReducedMotion();
  const id = React.useId();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));
  React.useEffect(() => { if (panel === "search") input.current?.focus(); }, [panel]);
  React.useEffect(() => {
    if (!panel) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setPanel(null); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [panel]);

  const close = () => { setPanel(null); setQ(""); };
  const who = profiles.find((p) => p.id === profile) ?? profiles[0];
  const query = q.trim();
  const shown = panel === "search" ? (query ? search(query).slice(0, 4) : []) : panel === "genres" ? (genres.find((g) => g.id === genre)?.titles ?? []).slice(0, 4) : [];
  const solid = scrolled || !!panel || !overlay;
  const open = (title: StreamingTitle) => { onOpen(title); close(); };

  return (
    <header ref={root} onKeyDown={(e) => { if (e.key === "Escape" && panel) { if (panel === "search") searchButton.current?.focus(); close(); } }}
      className={cn("dark sticky top-0 z-40 w-full text-[13px] text-white", overlay && "-mb-16", className)}>
      <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/70 to-transparent" />
      <span aria-hidden className={cn("absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-xl transition-opacity duration-300", solid ? "opacity-100" : "opacity-0")} />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-5 px-4 sm:px-8">
        <a href="/" className={cn("shrink-0 rounded-md", ring)}>{logo}</a>
        <nav aria-label="Main" className={cn("flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]", panel === "search" && "max-md:hidden")}>
          {links.map((l) => <button key={l.id} type="button" aria-current={l.id === value ? "page" : undefined} onClick={() => { onValueChange(l.id); close(); }} className={cn("h-8 shrink-0 rounded-md px-2.5 transition-colors", ring, l.id === value ? "font-medium text-white" : "text-white/65 hover:text-white")}>{l.label}</button>)}
          <button type="button" aria-expanded={panel === "genres"} aria-controls={`${id}-panel`} onClick={() => setPanel(panel === "genres" ? null : "genres")} className={cn("flex h-8 shrink-0 items-center gap-1 rounded-md px-2.5 transition-colors", ring, panel === "genres" ? "text-white" : "text-white/65 hover:text-white")}>
            Genres <HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className={cn("transition-transform", panel === "genres" && "rotate-180")} />
          </button>
        </nav>
        <div className={cn("ml-auto flex items-center gap-2", panel === "search" && "max-md:flex-1")}>
          <div role="search" className={cn("flex h-9 items-center overflow-hidden rounded-full transition-[width,background-color] duration-300 [transition-timing-function:cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none", panel === "search" ? "w-64 bg-white/10 max-md:w-full" : "w-9")}>
            <button ref={searchButton} type="button" aria-label="Search" aria-expanded={panel === "search"} onClick={() => setPanel("search")} className={cn("grid size-9 shrink-0 place-items-center rounded-full text-white/80 hover:text-white", ring)}><HugeiconsIcon icon={Search01Icon} size={17} aria-hidden /></button>
            {panel === "search" && <>
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Titles, people, genres" placeholder="Titles, people, genres" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-white/45 max-md:text-base" />
              <button type="button" aria-label="Close search" onClick={close} className={cn("grid size-9 shrink-0 place-items-center rounded-full text-white/60 hover:text-white", ring)}><HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden /></button>
            </>}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Profile: ${who.name}`} className={cn("flex rounded-full", ring)}><Avatar name={who.name} size="md" className="size-8" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="dark w-56">
              <DropdownMenuLabel>Who is watching?</DropdownMenuLabel>
              {profiles.map((p) => (
                <DropdownMenuItem key={p.id} onSelect={() => onProfileChange(p.id)}>
                  <Avatar name={p.name} size="sm" /><span className="flex-1 truncate">{p.name}</span>
                  {p.note && <span className="text-xs text-muted-foreground">{p.note}</span>}
                  {p.id === profile && <HugeiconsIcon icon={Tick02Icon} aria-label="Watching now" />}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<HugeiconsIcon icon={Settings02Icon} aria-hidden />}>Manage profiles</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <AnimatePresence>
        {(panel === "genres" || (panel === "search" && query)) && (
          <motion.div key="panel" id={`${id}-panel`} initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -8 }} transition={{ duration: 0.2 }} className="absolute inset-x-0 top-full border-t border-white/10 bg-[#0a0a0a]/95 shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 max-md:flex-col max-md:gap-4 sm:px-8">
              {panel === "genres" && (
                <ul className="grid w-40 shrink-0 content-start gap-0.5 max-md:flex max-md:w-full max-md:overflow-x-auto [scrollbar-width:none]">
                  {genres.map((g) => <li key={g.id}><button type="button" onPointerEnter={(e) => e.pointerType === "mouse" && setGenre(g.id)} onFocus={() => setGenre(g.id)} onClick={() => { setGenre(g.id); onGenre?.(g.id); }} aria-pressed={g.id === genre} className={cn("flex h-9 w-full items-center whitespace-nowrap rounded-lg px-3 transition-colors", ring, g.id === genre ? "bg-white/10 text-white" : "text-white/60 hover:text-white")}>{g.label}</button></li>)}
                </ul>
              )}
              <div className="min-w-0 flex-1" aria-live="polite">
                {shown.length
                  ? <ul key={panel === "genres" ? genre : "results"} className="grid grid-cols-2 gap-4 lg:grid-cols-4">{shown.map((t, i) => <Poster key={t.id} title={t} index={i} still={reduced} onOpen={() => open(t)} />)}</ul>
                  : <p className="py-8 text-center text-white/60">Nothing matches &ldquo;{query}&rdquo;. Try a title or an actor.</p>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
