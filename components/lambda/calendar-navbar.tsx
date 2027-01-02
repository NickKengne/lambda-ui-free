"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, FilterHorizontalIcon, PlusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Calendar } from "@/components/lambda/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { Tooltip } from "@/components/lambda/tooltip";
import { cn } from "@/lib/utils";

export type CalendarView = "day" | "week" | "month";
export interface CalendarSource { id: string; name: string; /** Any CSS color. */ color: string }

export interface CalendarNavbarProps {
  date: Date;
  onDateChange: (date: Date) => void;
  today: Date;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  calendars: CalendarSource[];
  /** Ids of the calendars that are shown. */
  shown: string[];
  onShownChange: (ids: string[]) => void;
  /** The next meeting. Join appears when it is ten minutes away or less. */
  next?: { title: string; minutes: number; onJoin?: () => void };
  onNew: () => void;
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const iconBtn = cn("grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", ring);
const VIEWS: { value: CalendarView; label: string }[] = [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }];

/** One day, week or month further. From January 31 a month leads to the end of February, not to March. */
function shift(date: Date, view: CalendarView, by: number) {
  if (view !== "month") return new Date(date.getFullYear(), date.getMonth(), date.getDate() + by * (view === "week" ? 7 : 1));
  const last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + by, Math.min(date.getDate(), last));
}

function heading(date: Date, view: CalendarView) {
  const month = (d: Date, style: "long" | "short" = "long") => d.toLocaleDateString("en-US", { month: style });
  if (view === "day") return [date.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" }), String(date.getFullYear())];
  if (view === "month") return [month(date), String(date.getFullYear())];
  const from = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));
  const to = shift(from, "day", 6);
  return [from.getMonth() === to.getMonth() ? month(from) : `${month(from, "short")} to ${month(to, "short")}`, String(to.getFullYear())];
}

/** The top bar of a calendar: today, back and forward, a title that slides the way you go and opens a small month, the calendars to show, day, week or month, and the next meeting. T, D, W, M and the arrows work from the keyboard. */
export function CalendarNavbar({ date, onDateChange, today, view, onViewChange, calendars, shown, onShownChange, next, onNew, className }: CalendarNavbarProps) {
  const reduced = useReducedMotion();
  const [picking, setPicking] = React.useState(false);
  const [way, setWay] = React.useState(1);
  const go = (to: Date) => { setWay(to >= date ? 1 : -1); onDateChange(to); };
  const keys = React.useRef<(e: KeyboardEvent) => void>(() => {});
  React.useEffect(() => {
    keys.current = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.("input,textarea,[contenteditable=true],[role=dialog],[role=radiogroup],[role=menu]")) return;
      const key = e.key.toLowerCase();
      if (key === "t") go(today);
      else if (key === "arrowleft") go(shift(date, view, -1));
      else if (key === "arrowright") go(shift(date, view, 1));
      else { const found = VIEWS.find((v) => v.value[0] === key); if (found) onViewChange(found.value); }
    };
  });
  React.useEffect(() => {
    const press = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
  const [title, year] = heading(date, view);
  const onToday = date.toDateString() === today.toDateString();

  return (
    <header className={cn("w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex h-14 items-center gap-1 px-3 sm:px-4">
        <Tooltip content="Go to today" shortcut="T" side="bottom"><button type="button" onClick={() => go(today)} className={cn("h-8 rounded-lg border border-border px-3 font-medium transition-colors max-sm:px-2 hover:bg-muted", ring, onToday && "text-muted-foreground")}>Today</button></Tooltip>
        <div className="ml-1 flex">
          <button type="button" aria-label={`Previous ${view}`} onClick={() => go(shift(date, view, -1))} className={iconBtn}><HugeiconsIcon icon={ArrowLeft01Icon} size={17} aria-hidden /></button>
          <button type="button" aria-label={`Next ${view}`} onClick={() => go(shift(date, view, 1))} className={iconBtn}><HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden /></button>
        </div>
        <Popover open={picking} onOpenChange={setPicking}>
          <PopoverTrigger aria-label={`${title} ${year}. Choose a date`} className={cn("group flex h-9 min-w-0 items-center gap-1.5 overflow-hidden rounded-lg px-2 text-[17px] tracking-tight max-sm:px-1 max-sm:text-[15px] transition-colors hover:bg-muted data-[state=open]:bg-muted", ring)}>
            <AnimatePresence mode="popLayout" initial={false} custom={way}>
              <motion.span key={title + year} custom={way} variants={{ in: (w: number) => ({ x: reduced ? 0 : w * 18, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (w: number) => ({ x: reduced ? 0 : w * -18, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }} className="truncate"><span className="font-medium">{title}</span> <span className="text-muted-foreground max-sm:hidden">{year}</span></motion.span>
            </AnimatePresence>
            <HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto">
            <Calendar mode="single" today={today} defaultMonth={date} selected={date} onSelect={(day: Date | undefined) => { if (day) go(day); setPicking(false); }} />
          </PopoverContent>
        </Popover>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {next && (
            <div className="flex h-8 items-center gap-2 max-lg:hidden">
              <span className="max-w-40 truncate">{next.title}</span><span className="whitespace-nowrap text-muted-foreground">{next.minutes > 0 ? <>in <AnimatedCounter value={next.minutes} /> min</> : "now"}</span>
              {next.onJoin && next.minutes <= 10 && <button type="button" onClick={next.onJoin} className={cn("h-7 rounded-md bg-emerald-600 px-2.5 font-medium text-white transition-colors hover:bg-emerald-700", ring)}>Join</button>}
              <span aria-hidden className="mx-1 h-4 w-px bg-border" />
            </div>
          )}
          <Popover>
            <PopoverTrigger aria-label={`Calendars, ${shown.length} of ${calendars.length} shown`} className={cn(iconBtn, "data-[state=open]:bg-muted")}><HugeiconsIcon icon={FilterHorizontalIcon} size={17} aria-hidden /></PopoverTrigger>
            <PopoverContent align="end" className="w-56 p-1.5">
              <p className="px-2 pb-1 pt-1 text-xs text-muted-foreground">Calendars</p>
              {calendars.map((c) => {
                const on = shown.includes(c.id);
                return (
                  <button key={c.id} type="button" role="checkbox" aria-checked={on} onClick={() => onShownChange(on ? shown.filter((s) => s !== c.id) : [...shown, c.id])} className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                    <span aria-hidden className={cn("size-2 rounded-full transition-opacity", !on && "opacity-30")} style={{ background: c.color }} /><span className={cn("flex-1 truncate", !on && "text-muted-foreground")}>{c.name}</span>{on && <HugeiconsIcon icon={Tick02Icon} size={14} aria-hidden />}
                  </button>
                );
              })}
            </PopoverContent>
          </Popover>
          <SegmentedControl aria-label="View" value={view} onValueChange={(v) => onViewChange(v as CalendarView)} options={VIEWS} className="max-md:hidden" />
          <button type="button" onClick={onNew} className={cn("flex h-8 items-center gap-1.5 rounded-lg bg-foreground pl-2.5 pr-3 font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background max-sm:px-2", ring)}><HugeiconsIcon icon={PlusSignIcon} size={15} strokeWidth={2} aria-hidden /><span className="max-sm:sr-only">New event</span></button>
        </div>
      </div>
      <div className="border-t border-border px-3 py-2 md:hidden"><SegmentedControl aria-label="View" value={view} onValueChange={(v) => onViewChange(v as CalendarView)} options={VIEWS} className="flex [&>button]:flex-1" /></div>
    </header>
  );
}
