"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { Dialog, DialogContent } from "@/components/lambda/dialog";
import { Input } from "@/components/lambda/input";
import { AvatarGroup } from "@/components/lambda/avatar-group";
import { addDays, daysBetween, write } from "@/components/lambda/page-kit";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

export interface CalendarSource { id: string; label: string; color: string }
/** Without a start, the event lasts the whole day. Times are minutes since midnight: 570 is 9:30. */
export interface CalendarEvent { id: string; title: string; calendar: string; day: string; /** Last day, for events of several days. */ until?: string; start?: number; end?: number; place?: string; people?: string[] }

export const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
};
export const tint = (color: string, share = 16) => `color-mix(in srgb, ${color} ${share}%, var(--color-background, hsl(var(--background))))`;
export const shift = (e: CalendarEvent, days: number): CalendarEvent => ({ ...e, day: addDays(e.day, days), until: e.until && addDays(e.until, days) });

/** Gives each long event of a week its own line. */
export function lanes(events: CalendarEvent[], days: string[]) {
  const taken: string[][] = [];
  return [...events]
    .filter((e) => (e.until ?? e.day) >= days[0] && e.day <= days[days.length - 1])
    .sort((a, b) => a.day.localeCompare(b.day) || daysBetween(b.day, b.until ?? b.day) - daysBetween(a.day, a.until ?? a.day) || (a.start ?? -1) - (b.start ?? -1))
    .map((event) => {
      const covers = days.filter((d) => d >= event.day && d <= (event.until ?? event.day));
      let lane = 0;
      while (covers.some((d) => taken[lane]?.includes(d))) lane++;
      (taken[lane] ??= []).push(...covers);
      return { event, lane, from: days.indexOf(covers[0]), span: covers.length };
    });
}

/** One entry for each calendar, to show or hide its events. */
export function CalendarFilter({ calendars, hidden, onChange }: { calendars: CalendarSource[]; hidden: string[]; onChange: (hidden: string[]) => void }) {
  return (
    <ul aria-label="Calendars">
      {calendars.map((c) => {
        const on = !hidden.includes(c.id);
        return <li key={c.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => onChange(on ? [...hidden, c.id] : hidden.filter((h) => h !== c.id))} className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"><span aria-hidden className="size-3 rounded-[4px] border-2 transition-colors" style={{ borderColor: c.color, background: on ? c.color : "transparent" }} /><span className={cn(!on && "text-muted-foreground")}>{c.label}</span></button></li>;
      })}
    </ul>
  );
}

const TIMES = Array.from({ length: 96 }, (_, i) => i * 15);

export interface EventDialogProps { event: CalendarEvent | null; /** Not saved yet. */ isNew?: boolean; calendars: CalendarSource[]; onSave: (event: CalendarEvent) => void; onDelete: (event: CalendarEvent) => void; onClose: () => void }

export function EventDialog({ event, isNew, calendars, onSave, onDelete, onClose }: EventDialogProps) {
  const [draft, setDraft] = React.useState(event);
  React.useEffect(() => { if (event) setDraft(event); }, [event]);
  if (!draft) return null;
  const { start, end } = draft;
  const option = (t: number) => ({ value: String(t), label: clock(t) });
  const save = (e: React.FormEvent) => { e.preventDefault(); onSave({ ...draft, title: draft.title.trim() || "Untitled", place: draft.place?.trim() || undefined }); };
  return (
    <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={isNew ? "New event" : "Event"} description={draft.until ? `${write(draft.day)} to ${write(draft.until)}` : write(draft.day, { weekday: "long", month: "long", day: "numeric" })}>
        <form onSubmit={save} className="grid gap-3.5">
          <Input label="Title" autoFocus value={draft.title} placeholder="Coffee with Leo" onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          {start !== undefined && end !== undefined && (
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><span className="text-[13px] font-medium">From</span><Select aria-label="From" value={String(start)} options={TIMES.map(option)} onValueChange={(v) => setDraft({ ...draft, start: Number(v), end: Math.min(1440, Number(v) + end - start) })} /></div>
              <div className="grid gap-1.5"><span className="text-[13px] font-medium">To</span><Select aria-label="To" value={String(end)} options={[...TIMES, 1440].filter((t) => t > start).map(option)} onValueChange={(v) => setDraft({ ...draft, end: Number(v) })} /></div>
            </div>
          )}
          <div className="grid gap-1.5"><span className="text-[13px] font-medium">Calendar</span><Select aria-label="Calendar" value={draft.calendar} options={calendars.map((c) => ({ value: c.id, label: c.label }))} onValueChange={(calendar) => setDraft({ ...draft, calendar })} /></div>
          <Input label="Place" value={draft.place ?? ""} placeholder="Room, address or link" onChange={(e) => setDraft({ ...draft, place: e.target.value })} />
          {draft.people && <div className="flex items-center gap-3"><AvatarGroup people={draft.people.map((name) => ({ name }))} /><span className="text-muted-foreground">{draft.people.join(", ")}</span></div>}
          <div className="mt-1.5 flex items-center gap-2">{!isNew && <Button type="button" variant="ghost" className="mr-auto text-red-600 dark:text-red-400" onClick={() => onDelete(draft)}>Delete</Button>}<Button type="button" variant="secondary" className="ml-auto" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
