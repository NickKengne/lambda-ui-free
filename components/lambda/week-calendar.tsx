"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon, CalendarCheckIn01Icon, PlusSignIcon, Clock01Icon } from "@hugeicons/core-free-icons";
import { Calendar } from "@/components/lambda/calendar";
import { useWidth } from "@/components/lambda/chart-kit";
import { EventDialog, clock, lanes, shift, tint, type CalendarEvent, type CalendarSource } from "@/components/lambda/event-dialog";
import { AppShell, Toolbar, addDays, pill, pillPrimary, ring, toDate, toDay, useKeys, write } from "@/components/lambda/page-kit";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface WeekCalendarProps {
  events: CalendarEvent[];
  calendars: CalendarSource[];
  /** Written "2026-12-21". */
  today: string;
  /** Minutes since midnight, for the line of the current time. */
  now?: number;
  /** Called with every event after each change. */
  onEventsChange?: (events: CalendarEvent[]) => void;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. */
  user?: { name: string; email: string };
  className?: string;
}

const HOUR = 52;
const y = (minutes: number) => (minutes / 60) * HOUR;
const snap = (minutes: number) => Math.round(minutes / 15) * 15;

/** Events at the same time share the width. */
function columns(events: CalendarEvent[]) {
  const placed: { event: CalendarEvent; column: number; of: number }[] = [];
  let group: typeof placed = [];
  let end = -1;
  const close = () => { const of = Math.max(0, ...group.map((g) => g.column + 1)); group.forEach((g) => (g.of = of)); placed.push(...group); group = []; };
  for (const event of [...events].sort((a, b) => a.start! - b.start! || b.end! - a.end!)) {
    if (event.start! >= end) { close(); end = -1; }
    let column = 0;
    while (group.some((g) => g.column === column && g.event.end! > event.start!)) column++;
    group.push({ event, column, of: 1 });
    end = Math.max(end, event.end!);
  }
  close();
  return placed;
}

type Drag = { kind: "move" | "end" | "new"; event: CalendarEvent; x: number; y: number; moved: boolean };

/** A week on the app shell: a small month and calendars in the menu, events you draw, drag and resize, the time now, and focus time left today. */
export function WeekCalendar({ brand = { name: "Cadence Cal", logo: <HugeiconsIcon icon={Calendar03Icon} aria-hidden className="size-5 text-foreground" /> }, user = { name: "Ana Silva", email: "ana@northwind.app" }, events: initial, calendars, today, now, onEventsChange, className }: WeekCalendarProps) {
  const [events, setEvents] = React.useState(initial);
  const [day, setDay] = React.useState(today);
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState<{ event: CalendarEvent; isNew: boolean } | null>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [said, setSaid] = React.useState("");
  const [ref, width] = useWidth(1000);
  const scroller = React.useRef<HTMLDivElement>(null);
  const grid = React.useRef<HTMLDivElement>(null);
  const count = React.useRef(0);
  const dragged = React.useRef(false);
  const size = width < 640 ? 3 : 7;
  const first = size === 7 ? addDays(day, -((toDate(day).getDay() + 6) % 7)) : day;
  const days = Array.from({ length: size }, (_, i) => addDays(first, i));
  const color = (e: CalendarEvent) => calendars.find((c) => c.id === e.calendar)?.color ?? "#8a8f98";
  const shown = events.filter((e) => !hidden.includes(e.calendar));
  const long = lanes(shown.filter((e) => e.start === undefined), days);
  const template = { gridTemplateColumns: `52px repeat(${size}, minmax(0, 1fr))` };

  React.useEffect(() => { if (scroller.current) scroller.current.scrollTop = y(7.75 * 60); }, []);

  const change = (next: CalendarEvent[]) => { setEvents(next); onEventsChange?.(next); };
  const fresh = (d: string, start: number, end = Math.min(1440, start + 60)): CalendarEvent => ({ id: `new-${++count.current}`, title: "", calendar: calendars[0].id, day: d, start, end });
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
  function point(e: React.PointerEvent) {
    const box = grid.current!.getBoundingClientRect();
    const column = Math.min(size - 1, Math.max(0, Math.floor(((e.clientX - box.left - 52) / (box.width - 52)) * size)));
    return { day: days[column], minutes: Math.min(1440, Math.max(0, ((e.clientY - box.top) / HOUR) * 60)) };
  }
  function start(e: React.PointerEvent, kind: Drag["kind"], event: CalendarEvent) {
    if (e.button) return;
    e.stopPropagation();
    dragged.current = false;
    // A finger scrolls the day: it opens events and picks hours with a tap
    if (e.pointerType === "touch") return;
    grid.current!.setPointerCapture(e.pointerId);
    setDrag({ kind, event, x: e.clientX, y: e.clientY, moved: false });
  }
  function move(e: React.PointerEvent) {
    if (!drag || (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4)) return;
    dragged.current = true;
    const at = point(e);
    setDrag({ ...drag, moved: true, event: preview(drag, at, ((e.clientY - drag.y) / HOUR) * 60) });
  }
  function preview(d: Drag, at: { day: string; minutes: number }, by: number): CalendarEvent {
    const from = events.find((x) => x.id === d.event.id) ?? d.event;
    const long = from.end! - from.start!;
    if (d.kind === "move") { const s = Math.min(1440 - long, Math.max(0, snap(from.start! + by))); return { ...from, day: at.day, start: s, end: s + long }; }
    return { ...from, end: Math.max(from.start! + 15, snap(at.minutes)) };
  }
  function stop() {
    if (!drag) return;
    const { kind, event, moved } = drag;
    setDrag(null);
    if (kind === "new") setOpen({ event: moved ? event : { ...event, end: Math.min(1440, event.start! + 60) }, isNew: true });
    else if (!moved) setOpen({ event, isNew: false });
    else save(event);
  }
  function press(e: React.KeyboardEvent, event: CalendarEvent) {
    const v = e.key === "ArrowDown" ? 15 : e.key === "ArrowUp" ? -15 : 0;
    const h = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!v && !h) return;
    e.preventDefault();
    const next = h ? shift(event, h) : { ...event, start: event.start! + (e.shiftKey ? 0 : v), end: event.end! + v };
    if (next.start! < 0 || next.end! > 1440 || next.end! - next.start! < 15) return;
    save(next);
    if (!days.includes(next.day)) setDay(next.day);
    setSaid(`${write(next.day, { weekday: "long" })}, ${clock(next.start!)} to ${clock(next.end!)}`);
  }
  const go = (by: number) => setDay(size === 7 ? addDays(first, by * 7) : addDays(day, by * 3));
  useKeys({ t: () => setDay(today), j: () => go(1), k: () => go(-1), n: () => setOpen({ event: fresh(days.includes(today) ? today : first, 600), isNew: true }) });

  const last = days[size - 1];
  const title = first.slice(0, 7) === last.slice(0, 7) ? write(first, { month: "long", year: "numeric" }) : `${write(first, { month: "short" })} to ${write(last, { month: "short", year: "numeric" })}`;
  const nav = "grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground";
  const box = (event: CalendarEvent, column: number, of: number, lifted?: boolean) => {
    const short = event.end! - event.start! <= 30;
    return (
      <button
        key={event.id} type="button" aria-label={`${event.title || "New event"}, ${write(event.day, { weekday: "long", month: "long", day: "numeric" })}, ${clock(event.start!)} to ${clock(event.end!)}`}
        onPointerDown={(e) => start(e, "move", event)} onKeyDown={(e) => press(e, event)}
        onClick={(e) => { if (dragged.current) { dragged.current = false; return; } if (!drag || e.detail === 0) setOpen({ event, isNew: false }); }}
        className={cn("group absolute z-10 cursor-pointer overflow-hidden rounded-md px-2 text-left leading-tight", short ? "py-0.5" : "py-1", lifted && "z-30 shadow-lg", drag?.event.id === event.id && !lifted && "opacity-30", ring)}
        style={{ top: y(event.start!) + 1, height: y(event.end! - event.start!) - 2, left: `calc(${(column / of) * 100}% + 1px)`, width: `calc(${100 / of}% - 3px)`, background: tint(color(event), 24) }}
      >
        <span className={cn("block text-xs font-medium", short ? "truncate" : "line-clamp-2")}>{event.title || "New event"}</span>
        {!short && <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{lifted ? `${clock(event.start!)} to ${clock(event.end!)}` : `${clock(event.start!)}${event.place ? `, ${event.place}` : ""}`}</span>}
        <span aria-hidden onPointerDown={(e) => start(e, "end", event)} className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize" />
      </button>
    );
  };

  return (
    <AppShell brand={brand} value={hidden.length === 1 ? "" : "week"} onValueChange={(v) => { if (v.startsWith("cal:")) { const id = v.slice(4); setHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]); } else setHidden([]); }} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "week", label: "This week", icon: Calendar03Icon, count: shown.filter((e) => days.includes(e.day)).length }] },
        { label: "Calendars", items: calendars.map((c) => ({ id: `cal:${c.id}`, label: c.label, logo: <span className={cn("grid size-3.5 place-items-center rounded-[4px] border-2 transition-colors")} style={{ borderColor: c.color, background: hidden.includes(c.id) ? "transparent" : c.color }} />, hint: hidden.includes(c.id) ? "Hidden" : undefined })) },
      ]}
      extra={<div className="mt-2 rounded-xl border border-border bg-background p-1.5"><Calendar key={day.slice(0, 7)} className="w-full" classNames={{ month: "grid w-full gap-2", table: "w-full border-collapse", head_cell: "flex-1 py-1 text-[11px] font-normal text-muted-foreground", cell: "h-8 flex-1 p-0", day: "grid h-8 w-full place-items-center rounded-md text-xs tabular-nums outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40" }} mode="single" weekStartsOn={1} selected={toDate(day)} today={toDate(today)} defaultMonth={toDate(day)} onSelect={(d) => d && setDay(toDay(d))} /></div>}
      widget={(() => { const busy = shown.filter((e) => e.day === today && e.start !== undefined).reduce((a, e) => a + (e.end! - e.start!), 0), free = Math.max(0, 8 * 60 - busy); return <div className="px-2 py-1.5"><p className="flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><HugeiconsIcon icon={Clock01Icon} aria-hidden className="size-3.5" />Focus time today</span><span className="tabular-nums text-foreground">{Math.floor(free / 60)}h {free % 60}m</span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${(free / 480) * 100}%` }} /></div></div>; })()}>
      <Toolbar className="pb-4">
        <h1 className="font-display text-xl font-semibold tracking-tight">{title}</h1>
        <span className="flex"><button type="button" aria-label="Before" onClick={() => go(-1)} className={cn(nav, ring)}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-4" /></button><button type="button" aria-label="Next" onClick={() => go(1)} className={cn(nav, ring)}><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-4" /></button></span>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => setDay(today)} className={pill}><HugeiconsIcon icon={CalendarCheckIn01Icon} aria-hidden />Today</button>
          <button type="button" aria-label="New event" onClick={() => setOpen({ event: fresh(days.includes(today) ? today : first, 600), isNew: true })} className={pillPrimary}><HugeiconsIcon icon={PlusSignIcon} aria-hidden /><span className="max-sm:hidden">New event</span></button>
        </div>
      </Toolbar>
      <span role="status" className="sr-only">{said}</span>
      <div ref={ref} className="flex min-h-0 flex-1 flex-col">
        <div ref={scroller} className="flex-1 overflow-y-auto border-t border-border">
          <div className="sticky top-0 z-40 border-b border-border bg-background">
            <div className="grid h-11 items-center" style={template}><span />{days.map((d) => <span key={d} className="flex items-center justify-center gap-1.5"><span className="text-xs text-muted-foreground">{write(d, { weekday: "short" })}</span><span aria-current={d === today ? "date" : undefined} className={cn("grid h-6 min-w-6 place-items-center rounded-md px-1 font-medium tabular-nums", d === today && "rounded-full bg-foreground text-background")}>{toDate(d).getDate()}</span></span>)}</div>
            {long.length > 0 && (
              <div className="grid auto-rows-[24px] gap-y-0.5 pb-1.5" style={template}>
                {long.map(({ event, lane, from, span }) => <button key={event.id} type="button" onClick={() => setOpen({ event, isNew: false })} className={cn("mx-px truncate rounded-md px-2 text-left text-xs font-medium", ring)} style={{ gridRow: lane + 1, gridColumn: `${from + 2} / span ${span}`, background: tint(color(event), 24) }}>{event.title}</button>)}
              </div>
            )}
          </div>
          <div ref={grid} onPointerMove={move} onPointerUp={stop} onPointerCancel={() => setDrag(null)} className="relative grid select-none" style={{ ...template, height: 24 * HOUR }}>
            <div aria-hidden className="relative">{Array.from({ length: 23 }, (_, i) => <span key={i} className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-muted-foreground" style={{ top: (i + 1) * HOUR }}>{clock((i + 1) * 60)}</span>)}</div>
            {days.map((d) => (
              <div
                key={d}
                onPointerDown={(e) => start(e, "new", fresh(d, Math.floor(point(e).minutes / 15) * 15, Math.floor(point(e).minutes / 15) * 15 + 15))}
                onClick={(e) => { if (e.target === e.currentTarget && (e.nativeEvent as PointerEvent).pointerType === "touch") setOpen({ event: fresh(d, Math.floor((e.clientY - e.currentTarget.getBoundingClientRect().top) / HOUR) * 60), isNew: true }); }}
                className={cn("relative border-l border-border", [0, 6].includes(toDate(d).getDay()) && "bg-muted/40")}
                style={{ backgroundImage: "linear-gradient(var(--color-border, hsl(var(--border))) 1px, transparent 1px)", backgroundSize: `100% ${HOUR}px` }}
              >
                {columns(shown.filter((e) => e.day === d && e.start !== undefined)).map((p) => box(p.event, p.column, p.of))}
                {drag && (drag.moved || drag.kind === "new") && drag.event.day === d && box(drag.event, 0, 1, true)}
                {d === today && now !== undefined && <span aria-hidden className="pointer-events-none absolute inset-x-0 z-20 h-px bg-red-500 before:absolute before:-left-1 before:-top-[3px] before:size-[7px] before:rounded-full before:bg-red-500" style={{ top: y(now) }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
      <EventDialog event={open?.event ?? null} isNew={open?.isNew} calendars={calendars} onSave={save} onDelete={remove} onClose={() => setOpen(null)} />
    </AppShell>
  );
}
