"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Location01Icon, MinusSignIcon, PlusSignIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Calendar } from "@/components/lambda/calendar";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface TravelPlace { id: string; name: string; detail: string; /** An image address. */ image?: string }
export interface TravelGuests { id: string; label: string; detail?: string; max?: number }
export interface TravelTrip { place: string | null; from?: Date; to?: Date; guests: Record<string, number> }

export interface TravelNavbarProps {
  logo: React.ReactNode;
  /** What can be booked, such as stays and experiences. */
  kinds: { id: string; label: string }[];
  kind: string;
  onKindChange: (id: string) => void;
  places: TravelPlace[];
  /** Such as adults, children and pets. */
  guests: TravelGuests[];
  trip: TravelTrip;
  onTripChange: (trip: TravelTrip) => void;
  onSearch: (trip: TravelTrip) => void;
  /** The first day that can be booked. By default the day it is opened. */
  today?: Date;
  savedCount?: number;
  user: { name: string };
  className?: string;
}

type Part = "place" | "dates" | "guests";
const day = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function useWide() {
  const [wide, setWide] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const read = () => setWide(media.matches);
    read();
    media.addEventListener("change", read);
    return () => media.removeEventListener("change", read);
  }, []);
  return wide;
}

/** A navbar for booking trips. A small pill sums up the trip; it opens into a full search where the place leads to the dates, and the dates to the guests. */
export function TravelNavbar({ logo, kinds, kind, onKindChange, places, guests, trip, onTripChange, onSearch, today, savedCount = 0, user, className }: TravelNavbarProps) {
  const [part, show] = React.useState<Part | null>(null);
  const [typed, setTyped] = React.useState<string | null>(null);
  // What was typed without choosing is forgotten when people move on
  const setPart = (next: Part | null) => { show(next); if (next !== "place") setTyped(null); };
  const reduced = useReducedMotion();
  const wide = useWide();
  const root = React.useRef<HTMLElement>(null);
  const pill = React.useRef<HTMLButtonElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const open = part !== null;

  React.useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { show(null); setTyped(null); } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  React.useEffect(() => { if (part === "place") input.current?.focus(); }, [part]);

  const place = places.find((p) => p.id === trip.place);
  const count = Object.values(trip.guests).reduce((a, b) => a + b, 0);
  const dates = trip.from ? `${day(trip.from)}${trip.to ? ` to ${day(trip.to)}` : ""}` : null;
  const people = count ? `${count} ${count === 1 ? "guest" : "guests"}` : null;
  const nights = trip.from && trip.to ? Math.round((trip.to.getTime() - trip.from.getTime()) / 864e5) : 0;
  const found = places.filter((p) => !typed?.trim() || `${p.name} ${p.detail}`.toLowerCase().includes(typed.trim().toLowerCase()));
  const close = () => { setPart(null); requestAnimationFrame(() => pill.current?.focus()); };
  const search = () => { onSearch(trip); close(); };
  const choose = (p: TravelPlace) => { onTripChange({ ...trip, place: p.id }); setPart("dates"); };

  const segment = (id: Part, label: string, value: string | null, empty: string) => (
    <button type="button" aria-expanded={part === id} data-on={part === id || undefined} onClick={() => setPart(id)} className={cn("relative min-w-0 flex-1 rounded-full px-4 py-2.5 text-left sm:px-6", ring)}>
      <span className="block text-xs font-medium">{label}</span>
      <span className={cn("block truncate", !value && "text-muted-foreground")}>{value ?? empty}</span>
    </button>
  );

  return (
    <header ref={root} onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }} className={cn("relative z-40 w-full border-b border-border bg-background text-[13px] text-foreground", open && "border-transparent", className)}>
      <div className="mx-auto grid h-[72px] max-w-7xl grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <a href="/" className={cn("w-fit rounded-md max-md:hidden", ring)}>{logo}</a>
        <div className="flex justify-center max-md:justify-stretch">
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.div key="kinds" role="group" aria-label="What to book" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }} className="relative flex">
                <SlidingHighlight target="[aria-pressed=true]" className="after:absolute after:inset-x-3 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-foreground" />
                {kinds.map((k) => <button key={k.id} type="button" aria-pressed={k.id === kind} onClick={() => onKindChange(k.id)} className={cn("relative h-10 rounded-md px-3 transition-colors", ring, k.id === kind ? "font-medium" : "text-muted-foreground hover:text-foreground")}>{k.label}</button>)}
              </motion.div>
            ) : (
              <motion.button key="pill" ref={pill} type="button" aria-haspopup="dialog" aria-label={`Search: ${[place?.name ?? "anywhere", dates ?? "any week", people ?? "no guests yet"].join(", ")}`} onClick={() => setPart("place")} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}
                className={cn("flex h-11 min-w-0 items-center rounded-full border border-border bg-background pl-2 pr-1.5 shadow-sm transition-shadow hover:shadow-md max-md:w-full", ring)}>
                <span className="truncate px-3 font-medium">{place?.name ?? "Anywhere"}</span>
                <span className="whitespace-nowrap border-l border-border px-3 font-medium">{dates ?? "Any week"}</span>
                <span className={cn("truncate border-l border-border px-3 max-sm:hidden", !people && "text-muted-foreground")}>{people ?? "Add guests"}</span>
                <span className="ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-background"><HugeiconsIcon icon={Search01Icon} size={14} strokeWidth={2} aria-hidden /></span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <div className="flex items-center justify-end gap-2">
          <a href="#saved" aria-label={`Saved, ${savedCount}`} className={cn("flex h-9 items-center gap-1.5 rounded-full px-3 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", ring)}><HugeiconsIcon icon={FavouriteIcon} size={17} aria-hidden /><AnimatedCounter value={savedCount} /></a>
          <a href="#account" aria-label="Your account" className={cn("flex rounded-full max-sm:hidden", ring)}><Avatar name={user.name} /></a>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div key="search" role="dialog" aria-label="Plan a trip" initial={reduced ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -14 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full border-b border-border bg-background pb-5 shadow-[0_24px_40px_-24px_rgba(0,0,0,.25)]">
            <div className="mx-auto max-w-3xl px-4">
              <div className="relative flex items-center rounded-full border border-border bg-muted/60 pr-2">
                <SlidingHighlight target="[data-on]" className="rounded-full bg-background shadow-[0_4px_16px_-4px_rgba(0,0,0,.2)] ring-1 ring-border" />
                <label data-on={part === "place" || undefined} className="relative min-w-0 flex-1 cursor-text rounded-full px-4 py-2.5 sm:px-6">
                  <span className="block text-xs font-medium">Where</span>
                  <input ref={input} value={typed ?? place?.name ?? ""} onFocus={() => setPart("place")} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && found[0]) { e.preventDefault(); choose(found[0]); } }} placeholder="Search places" className="w-full bg-transparent outline-none placeholder:text-muted-foreground max-sm:text-base max-sm:leading-5" />
                </label>
                {segment("dates", "When", dates, "Add dates")}
                {segment("guests", "Who", people, "Add guests")}
                <button type="button" onClick={search} className={cn("relative flex h-10 shrink-0 items-center gap-2 rounded-full bg-foreground px-3 font-medium text-background transition-opacity hover:opacity-90 sm:px-4", ring)}><HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={2} aria-hidden /><span className="max-sm:sr-only">Search</span></button>
              </div>

              <motion.div key={part} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="pt-5">
                {part === "place" && (found.length ? (
                  <ul aria-label="Places" className="grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
                    {found.map((p) => (
                      <li key={p.id}><button type="button" onClick={() => choose(p)} aria-pressed={p.id === trip.place} className={cn("flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted", ring, p.id === trip.place && "bg-muted")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.image ? <img src={p.image} alt="" className="size-12 rounded-lg object-cover" /> : <HugeiconsIcon icon={Location01Icon} size={20} aria-hidden className="mx-3 text-muted-foreground" />}
                        <span className="min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{p.detail}</span></span>
                      </button></li>
                    ))}
                  </ul>
                ) : <p className="py-8 text-center text-muted-foreground">No place matches &ldquo;{typed}&rdquo;.</p>)}
                {part === "dates" && (
                  <div className="grid justify-items-center gap-3">
                    <Calendar mode="range" showOutsideDays={false} classNames={{ month: "grid content-start gap-2" }} numberOfMonths={wide ? 2 : 1} today={today} defaultMonth={trip.from ?? today} disabled={{ before: today ?? new Date() }} selected={{ from: trip.from, to: trip.to }}
                      onSelect={(range: { from?: Date; to?: Date } | undefined) => onTripChange({ ...trip, from: range?.from, to: range?.to })} />
                    <div className="flex w-full max-w-lg items-center justify-between">
                      <p aria-live="polite" className="text-muted-foreground">{nights ? <><AnimatedCounter value={nights} /> {nights === 1 ? "night" : "nights"}</> : trip.from ? "Now the day you leave" : "Choose the day you arrive"}</p>
                      <span className="flex gap-1">
                        <button type="button" disabled={!trip.from} onClick={() => onTripChange({ ...trip, from: undefined, to: undefined })} className={cn("h-8 rounded-full px-3 text-muted-foreground hover:text-foreground disabled:opacity-40", ring)}>Clear</button>
                        <button type="button" disabled={!nights} onClick={() => setPart("guests")} className={cn("h-8 rounded-full border border-border px-3 font-medium hover:bg-muted disabled:opacity-40", ring)}>Next</button>
                      </span>
                    </div>
                  </div>
                )}
                {part === "guests" && (
                  <ul className="mx-auto max-w-md divide-y divide-border">
                    {guests.map((g) => {
                      const n = trip.guests[g.id] ?? 0;
                      const set = (next: number) => onTripChange({ ...trip, guests: { ...trip.guests, [g.id]: next } });
                      const step = cn("grid size-8 place-items-center rounded-full border border-border transition-colors hover:border-foreground/40 disabled:opacity-35", ring);
                      return (
                        <li key={g.id} className="flex items-center justify-between py-3">
                          <span><span className="block font-medium">{g.label}</span>{g.detail && <span className="text-xs text-muted-foreground">{g.detail}</span>}</span>
                          <span role="group" aria-label={g.label} className="flex items-center gap-1">
                            <button type="button" aria-label={`Fewer ${g.label.toLowerCase()}`} disabled={n === 0} onClick={() => set(n - 1)} className={step}><HugeiconsIcon icon={MinusSignIcon} size={13} aria-hidden /></button>
                            <span className="grid w-8 place-items-center" aria-live="polite"><AnimatedCounter value={n} /></span>
                            <button type="button" aria-label={`More ${g.label.toLowerCase()}`} disabled={n >= (g.max ?? 16)} onClick={() => set(n + 1)} className={step}><HugeiconsIcon icon={PlusSignIcon} size={13} aria-hidden /></button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
