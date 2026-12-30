"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon, CalendarCheckIn01Icon, Menu01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { EventDialog, clock, lanes, shift, tint, type CalendarEvent, type CalendarSource } from "@/components/lambda/event-dialog";
import { AppShell, Segmented, Toolbar, addDays, daysBetween, pill, pillPrimary, ring, toDate, useKeys, write } from "@/components/lambda/page-kit";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface MonthCalendarProps {
  events: CalendarEvent[];
  calendars: CalendarSource[];
  /** Written "2026-12-21". */
  today: string;
  /** Called with every event after each change. */
  onEventsChange?: (events: CalendarEvent[]) => void;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. */
  user?: { name: string; email: string };
  className?: string;
}

const LINES = 3;

/** A month on the app shell: calendars in the menu, events you drag to another day, a day list, an agenda view, and the event dialog. */
export function MonthCalendar({ brand = { name: "Cadence Cal", logo: <HugeiconsIcon icon={Calendar03Icon} aria-hidden className="size-5 text-foreground" /> }, user = { name: "Ana Silva", email: "ana@northwind.app" }, events: initial, calendars, today, onEventsChange, className }: MonthCalendarProps) {
  const [view, setView] = React.useState("month");
  const [events, setEvents] = React.useState(initial);
  const [month, setMonth] = React.useState(`${today.slice(0, 7)}-01`);
  const [picked, setPicked] = React.useState(today);
  const [only, setOnly] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState<{ event: CalendarEvent; isNew: boolean } | null>(null);
  const [drag, setDrag] = React.useState<{ id: string; from: string } | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  const count = React.useRef(0);
  const color = (e: CalendarEvent) => calendars.find((c) => c.id === e.calendar)?.color ?? "#8a8f98";
  const shown = events.filter((e) => !only || e.calendar === only);
  const first = addDays(month, -((toDate(month).getDay() + 6) % 7));
  const next = (by: number) => { const d = toDate(month); d.setMonth(d.getMonth() + by); const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`; setMonth(m); setPicked(m.slice(0, 7) === today.slice(0, 7) ? today : m); };
  const home = () => { setMonth(`${today.slice(0, 7)}-01`); setPicked(today); };
  const rows = Math.ceil((daysBetween(first, month) + new Date(toDate(month).getFullYear(), toDate(month).getMonth() + 1, 0).getDate()) / 7);
  const weeks = Array.from({ length: rows }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d)));
  const on = (d: string) => shown.filter((e) => d >= e.day && d <= (e.until ?? e.day)).sort((a, b) => (a.start ?? -1) - (b.start ?? -1));

  const change = (all: CalendarEvent[]) => { setEvents(all); onEventsChange?.(all); };
  const create = (d: string) => setOpen({ event: { id: `new-${++count.current}`, title: "", calendar: only ?? calendars[0].id, day: d, start: 600, end: 660 }, isNew: true });
  function save(event: CalendarEvent) {
    change(events.some((e) => e.id === event.id) ? events.map((e) => (e.id === event.id ? event : e)) : [...events, event]);
    setOpen(null);
  }
  function remove(event: CalendarEvent) {
    const before = events;
    change(events.filter((e) => e.id !== event.id));
    setOpen(null);
    undoToast({ title: "Event deleted", onUndo: () => change(before) });
  }
  function move(event: CalendarEvent, by: number) {
    if (!by) return;
    const moved = shift(event, by);
    save(moved);
    setSaid(`${moved.title}, ${write(moved.day, { weekday: "long", month: "long", day: "numeric" })}`);
  }
  useKeys({ t: home, j: () => next(1), k: () => next(-1), n: () => create(picked) });

  const row = (e: CalendarEvent) => <li key={e.id}><button type="button" onClick={() => setOpen({ event: e, isNew: false })} className={cn("flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-muted", ring)}><span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: color(e) }} /><span className="min-w-0"><span className="block truncate font-medium">{e.title}</span><span className="block truncate text-xs text-muted-foreground">{e.start === undefined ? "All day" : `${clock(e.start)} to ${clock(e.end!)}`}{e.place && `, ${e.place}`}</span></span></button></li>;
  const nav = cn("grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground", ring);
  const agenda = on(picked);

  return (
    <AppShell brand={brand} value={only ? `cal:${only}` : view} onValueChange={(v) => { if (v.startsWith("cal:")) setOnly(only === v.slice(4) ? null : v.slice(4)); else { setView(v); setOnly(null); } }} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "month", label: "Month", icon: Calendar03Icon }, { id: "agenda", label: "Agenda", icon: Menu01Icon, count: shown.filter((e) => e.day.slice(0, 7) === month.slice(0, 7)).length }] },
        { label: "Calendars", items: calendars.map((c) => ({ id: `cal:${c.id}`, label: c.label, logo: <span className="size-2.5 rounded-full" style={{ background: c.color }} />, count: events.filter((e) => e.calendar === c.id && e.day.slice(0, 7) === month.slice(0, 7)).length })) },
      ]}
      widget={<div className="px-2 py-1.5"><p className="text-xs text-muted-foreground">Next up</p>{(() => { const n = events.filter((e) => e.day >= today).sort((a, b) => (a.day + String(a.start ?? 0).padStart(4, "0")).localeCompare(b.day + String(b.start ?? 0).padStart(4, "0")))[0]; return n ? <button type="button" onClick={() => setOpen({ event: n, isNew: false })} className={cn("mt-1 flex w-full items-center gap-2 rounded-lg text-left", ring)}><span className="h-8 w-1 rounded-full" style={{ background: color(n) }} /><span className="min-w-0"><span className="block truncate font-medium">{n.title}</span><span className="block text-xs text-muted-foreground">{write(n.day, { weekday: "short", month: "short", day: "numeric" })}{n.start !== undefined && `, ${clock(n.start)}`}</span></span></button> : <p>Nothing planned</p>; })()}</div>}>
      <Toolbar className="pb-4">
        <h1 className="font-display text-xl font-semibold tracking-tight">{write(month, { month: "long", year: "numeric" })}</h1>
        <span className="flex"><button type="button" aria-label="Month before" onClick={() => next(-1)} className={nav}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-4" /></button><button type="button" aria-label="Next month" onClick={() => next(1)} className={nav}><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-4" /></button></span>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={home} className={pill}><HugeiconsIcon icon={CalendarCheckIn01Icon} aria-hidden />Today</button>
          <Segmented aria-label="View" value={view} onValueChange={setView} options={[{ value: "month", label: "Month" }, { value: "agenda", label: "Agenda" }]} className="max-sm:hidden" />
          <button type="button" aria-label="New event" onClick={() => create(picked)} className={pillPrimary}><HugeiconsIcon icon={PlusSignIcon} aria-hidden /><span className="max-sm:hidden">New event</span></button>
        </div>
      </Toolbar>
      <span role="status" className="sr-only">{said}</span>
      {view === "agenda" ? (
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-border px-4 py-2 sm:px-6">
          {weeks.flat().filter((d) => d.slice(0, 7) === month.slice(0, 7) && on(d).length).map((d) => (
            <section key={d} className="grid gap-x-6 border-b border-border py-3 sm:grid-cols-[120px_1fr]">
              <h2 className={cn("pt-2 font-medium", d === today && "text-foreground")}>{write(d, { weekday: "short", month: "short", day: "numeric" })}</h2>
              <ul>{on(d).map(row)}</ul>
            </section>
          ))}
          {!shown.some((e) => e.day.slice(0, 7) === month.slice(0, 7)) && <p className="py-20 text-center text-muted-foreground">Nothing planned this month.</p>}
        </div>
      ) : (<>
      <div aria-hidden className="grid shrink-0 grid-cols-7 border-y border-border">{weeks[0].map((d) => <span key={d} className="py-1.5 text-center text-xs text-muted-foreground sm:pr-2.5 sm:text-right">{write(d, { weekday: "short" })}</span>)}</div>
      <div className="grid shrink-0 grid-cols-7 max-sm:auto-rows-[56px] sm:flex-1 sm:auto-rows-[minmax(118px,1fr)]">
        {weeks.map((week) => {
          const placed = lanes(shown, week);
          return week.map((d, column) => {
            const here = placed.filter((p) => column >= p.from && column < p.from + p.span);
            // The last line says how many are left, unless they all fit
            const room = here.length > LINES || here.some((p) => p.lane >= LINES) ? LINES - 1 : LINES;
            const rest = here.filter((p) => p.lane >= room).length;
            const outside = d.slice(0, 7) !== month.slice(0, 7);
            return (
              <div
                key={d}
                onDragOver={(e) => { e.preventDefault(); setOver(d); }} onDragLeave={() => setOver(null)}
                onDrop={() => { const e = events.find((x) => x.id === drag?.id); if (e && drag) move(e, daysBetween(drag.from, d)); setDrag(null); setOver(null); }}
                onDoubleClick={(e) => e.target === e.currentTarget && create(d)}
                className={cn("relative min-w-0 border-b border-border sm:border-r sm:[&:nth-child(7n)]:border-r-0", over === d && drag ? "bg-muted" : outside && "sm:bg-muted/40")}
              >
                <button type="button" aria-label={`${write(d, { weekday: "long", month: "long", day: "numeric" })}, ${here.length} events`} aria-pressed={picked === d} onClick={() => setPicked(d)} className={cn("group absolute inset-0 flex flex-col items-center pt-1.5 focus-visible:ring-inset sm:inset-auto sm:right-1.5 sm:top-1.5 sm:p-0", ring)}>
                  <span aria-current={d === today ? "date" : undefined} className={cn("grid h-6 min-w-6 place-items-center rounded-md px-1 text-xs tabular-nums", d === today ? "bg-foreground font-medium text-background" : outside ? "text-muted-foreground/60" : "", picked === d && d !== today && "max-sm:bg-foreground/[.09]")}>{toDate(d).getDate()}</span>
                  <span aria-hidden className="mt-1 flex gap-0.5 sm:hidden">{here.slice(0, 3).map((p) => <span key={p.event.id} className="size-1.5 rounded-full" style={{ background: color(p.event) }} />)}</span>
                </button>
                <div className="pointer-events-none mt-9 hidden gap-0.5 sm:grid" style={{ gridTemplateRows: `repeat(${LINES}, 22px)` }}>
                  {here.filter((p) => p.lane < room).map(({ event, lane, from, span }) => {
                    const starts = event.day === d;
                    const wide = event.until !== undefined || event.start === undefined;
                    const label = starts || column === 0;
                    return (
                      <button
                        key={event.id} type="button" draggable tabIndex={label ? 0 : -1} aria-hidden={!label || undefined}
                        onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; setDrag({ id: event.id, from: d }); }} onDragEnd={() => { setDrag(null); setOver(null); }}
                        onClick={() => setOpen({ event, isNew: false })}
                        onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (by) { e.preventDefault(); move(event, by); } }}
                        className={cn("pointer-events-auto relative flex min-w-0 items-center gap-1.5 text-left text-xs focus-visible:ring-inset", wide ? "font-medium" : "mx-1 rounded-md hover:bg-muted", wide && (starts ? "ml-1 rounded-l-md" : "-ml-px"), wide && (column === from + span - 1 && (event.until ?? event.day) === d ? "mr-1 rounded-r-md" : ""), "px-1.5", drag?.id === event.id && "opacity-40", ring)}
                        style={{ gridRow: lane + 1, ...(wide && { background: tint(color(event), 24) }) }}
                      >
                        {label && <>{!wide && <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: color(event) }} />}<span className="truncate">{event.title}</span>{!wide && <span className="ml-auto shrink-0 text-[11px] text-muted-foreground max-xl:hidden">{clock(event.start!)}</span>}</>}
                      </button>
                    );
                  })}
                  {rest > 0 && (
                    <Popover>
                      <PopoverTrigger className={cn("pointer-events-auto mx-1 rounded-md px-1.5 text-left text-xs text-muted-foreground hover:bg-muted hover:text-foreground", ring)} style={{ gridRow: LINES }}><AnimatedCounter value={`${rest} more`} /></PopoverTrigger>
                      <PopoverContent className="w-64 p-1.5"><p className="px-2 py-1.5 text-xs text-muted-foreground">{write(d, { weekday: "long", month: "long", day: "numeric" })}</p><ul>{on(d).map(row)}</ul></PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
            );
          });
        })}
      </div>
      </>)}
      <section aria-label="Chosen day" className={cn("min-h-0 flex-1 overflow-y-auto p-3 sm:hidden", view === "agenda" && "hidden")}>
        <h2 className="px-2 pb-1 text-xs text-muted-foreground">{write(picked, { weekday: "long", month: "long", day: "numeric" })}</h2>
        {agenda.length ? <ul>{agenda.map(row)}</ul> : <p className="px-2 py-4 text-muted-foreground">Nothing planned.</p>}
      </section>
      <EventDialog event={open?.event ?? null} isNew={open?.isNew} calendars={calendars} onSave={save} onDelete={remove} onClose={() => setOpen(null)} />
    </AppShell>
  );
}
