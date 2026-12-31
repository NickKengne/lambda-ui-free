"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Calendar03Icon, Folder01Icon, Flag02Icon, UserIcon, ChartBarLineIcon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { AppShell, Segmented, SidePanel, SoftBadge, Toolbar, addDays, daysBetween, pill, ring, toDate, write } from "@/components/lambda/page-kit";
import { Slider } from "@/components/lambda/slider";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface GanttTask { id: string; title: string; start: string; /** Last day of work, included. */ end: string; person?: string; /** 0 to 100. */ progress?: number; /** Has to be over before this one starts. */ after?: string }
export interface GanttGroup { id: string; label: string; color: string; tasks: GanttTask[] }

export interface GanttTimelineProps {
  /** Inside a page that already has a title: the name of the view becomes a second level title. */
  embedded?: boolean;
  title: string;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. Their tasks show under My tasks. */
  me?: string;
  groups: GanttGroup[];
  /** Written "2026-12-21". */
  today: string;
  milestones?: { day: string; label: string }[];
  /** Called when a bar was moved or resized. */
  onTaskChange?: (id: string, start: string, end: string) => void;
  className?: string;
}

const ZOOM = { week: 38, month: 18, quarter: 7 };
const ROW = 38;

/** A roadmap on the app shell: workstreams in the menu, bars you drag or resize, links between tasks, milestones, and a task panel. */
export function GanttTimeline({ title, brand = { name: "Northwind", logo: <span className="grid size-7 place-items-center rounded-lg bg-emerald-600 text-white"><HugeiconsIcon icon={ChartBarLineIcon} aria-hidden className="size-4" /></span> }, me = "Ana Silva", groups: initial, today, milestones = [], onTaskChange, embedded, className }: GanttTimelineProps) {
  const Title = embedded ? "h2" : "h1";
  const [groups, setGroups] = React.useState(initial);
  const [zoom, setZoom] = React.useState<keyof typeof ZOOM>("month");
  const [closed, setClosed] = React.useState<string[]>([]);
  const [drag, setDrag] = React.useState<{ id: string; part: "move" | "start" | "end"; x: number; by: number } | null>(null);
  const [said, setSaid] = React.useState("");
  const [view, setView] = React.useState("all");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const w = ZOOM[zoom];
  const every = groups.flatMap((g) => g.tasks);

  // The range is set once: it must not jump while a bar is dragged
  const [from, length] = React.useMemo(() => {
    const starts = initial.flatMap((g) => g.tasks.map((t) => t.start)).concat(today).sort();
    const ends = initial.flatMap((g) => g.tasks.map((t) => t.end)).concat(today).sort();
    const first = addDays(starts[0], -7 - ((toDate(starts[0]).getDay() + 6) % 7));
    return [first, Math.max(120, daysBetween(first, ends[ends.length - 1]) + 35)] as const;
  }, [initial, today]);
  const days = React.useMemo(() => Array.from({ length }, (_, i) => addDays(from, i)), [from, length]);
  const x = (day: string) => daysBetween(from, day) * w;

  const goToday = React.useCallback(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = Math.max(0, daysBetween(from, today) * w - el.clientWidth * 0.25);
  }, [from, today, w]);
  React.useEffect(goToday, [goToday]);

  const dates = (t: GanttTask): [string, string] => {
    if (drag?.id !== t.id) return [t.start, t.end];
    if (drag.part === "move") return [addDays(t.start, drag.by), addDays(t.end, drag.by)];
    const span = daysBetween(t.start, t.end);
    return drag.part === "start" ? [addDays(t.start, Math.min(drag.by, span)), t.end] : [t.start, addDays(t.end, Math.max(drag.by, -span))];
  };
  function set(t: GanttTask, start: string, end: string) {
    if (end < start || (start === t.start && end === t.end)) return;
    setGroups((all) => all.map((g) => ({ ...g, tasks: g.tasks.map((y) => (y.id === t.id ? { ...y, start, end } : y)) })));
    setSaid(`${t.title}, ${write(start)} to ${write(end)}`);
    onTaskChange?.(t.id, start, end);
  }
  function press(e: React.KeyboardEvent, t: GanttTask) {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    if (e.shiftKey) set(t, t.start, addDays(t.end, by));
    else set(t, addDays(t.start, by), addDays(t.end, by));
  }

  // Where each bar is drawn, from top to bottom
  const seen = groups.filter((g) => !view.startsWith("g:") || g.id === view.slice(2)).map((g) => ({ ...g, tasks: g.tasks.filter((t) => view !== "mine" || t.person === me) })).filter((g) => g.tasks.length);
  const rows: ({ group: GanttGroup } | { task: GanttTask; color: string })[] = seen.flatMap((g) => [{ group: g }, ...(closed.includes(g.id) ? [] : g.tasks.map((task) => ({ task, color: g.color })))]);
  const task = every.find((t) => t.id === openId);
  const late = every.filter((t) => t.end < today && (t.progress ?? 0) < 100);
  const avg = Math.round(every.reduce((a, t) => a + (t.progress ?? 0), 0) / Math.max(1, every.length));
  const line = new Map(rows.map((r, i) => ["task" in r ? r.task.id : "", i]));
  const months = days.reduce<{ label: string; at: number; size: number }[]>((all, d, i) => {
    if (!i || d.endsWith("-01")) all.push({ label: write(d, { month: "long", year: d.slice(5, 7) === "01" ? "numeric" : undefined }), at: i, size: 0 });
    all[all.length - 1].size++;
    return all;
  }, []);
  const left = "sticky left-0 z-20 w-[136px] shrink-0 border-r border-border bg-background sm:w-60";

  return (
    <AppShell brand={brand} value={view} onValueChange={(v) => { if (v === "milestones") { toast({ title: milestones.map((m) => `${m.label}, ${write(m.day)}`).join(" · ") || "No milestones yet" }); return; } setView(v); }} user={{ name: me, detail: "Product lead" }} className={className}
      groups={[
        { items: [{ id: "all", label: title, icon: Folder01Icon, count: every.length }, { id: "mine", label: "My tasks", icon: UserIcon, count: every.filter((t) => t.person === me).length }, { id: "milestones", label: "Milestones", icon: Flag02Icon, count: milestones.length }] },
        { label: "Workstreams", items: groups.map((g) => ({ id: `g:${g.id}`, label: g.label, logo: <span className="size-2.5 rounded-full" style={{ background: g.color }} />, count: g.tasks.length })) },
      ]}
      widget={<div className="px-2 py-1.5"><p className="flex justify-between text-xs text-muted-foreground"><span>Overall progress</span><span className="tabular-nums text-foreground"><AnimatedCounter value={`${avg}%`} /></span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${avg}%` }} /></div>{late.length > 0 && <p className="mt-2 text-xs text-red-600">{late.length} past their end date</p>}</div>}>
      <Toolbar className="pb-4">
        <Title className="font-display text-xl font-semibold tracking-tight">{view.startsWith("g:") ? groups.find((g) => g.id === view.slice(2))?.label : view === "mine" ? "My tasks" : title}</Title>
        <div className="ml-auto flex flex-wrap items-center gap-2"><button type="button" onClick={goToday} className={pill}><HugeiconsIcon icon={Calendar03Icon} aria-hidden />Today</button><Segmented aria-label="Zoom" value={zoom} onValueChange={(v) => setZoom(v as keyof typeof ZOOM)} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }]} /></div>
      </Toolbar>
      <span role="status" className="sr-only">{said}</span>
      <p className="sr-only">Move a bar with the left and right arrows. Hold Shift to change its last day.</p>
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto border-t border-border">
        <div className="relative flex min-h-full w-max flex-col">
          <div className="sticky top-0 z-30 flex h-12 border-b border-border bg-background">
            <div className={cn(left, "flex items-end px-4 pb-1.5 text-xs text-muted-foreground")}>Task</div>
            <div aria-hidden className="relative" style={{ width: length * w }}>
              {months.map((m) => <span key={m.at} className="absolute top-0 border-l border-border" style={{ left: m.at * w, width: m.size * w, height: 48 }}><span className="sticky left-[144px] inline-block px-2 pt-1.5 text-xs font-medium sm:left-[248px]">{m.size * w > 60 && m.label}</span></span>)}
              {days.map((d, i) => {
                const monday = toDate(d).getDay() === 1;
                if (zoom !== "week" && !monday) return null;
                if (zoom === "quarter" && Math.floor(i / 7) % 2) return null;
                return <span key={d} className={cn("absolute bottom-1.5 text-center text-[11px] tabular-nums", d === today ? "font-medium text-foreground" : "text-muted-foreground")} style={{ left: i * w, width: zoom === "week" ? w : 24 }}>{toDate(d).getDate()}</span>;
              })}
            </div>
          </div>
          <div className="relative flex flex-1 flex-col">
            <div aria-hidden className="absolute inset-y-0 left-[136px] sm:left-60" style={{ width: length * w }}>
              {days.map((d, i) => { const day = toDate(d).getDay(); return day === 6 && zoom !== "quarter" ? <span key={d} className="absolute inset-y-0 bg-muted/60" style={{ left: i * w, width: 2 * w }} /> : day === 1 && zoom === "quarter" && !(Math.floor(i / 7) % 2) ? <span key={d} className="absolute inset-y-0 w-px bg-border/60" style={{ left: i * w }} /> : null; })}
              {milestones.map((m) => <span key={m.day} className="absolute inset-y-0 border-l border-dashed border-foreground/40" style={{ left: x(m.day) + w / 2 }} />)}
              <span className="absolute inset-y-0 w-px bg-foreground" style={{ left: x(today) + w / 2 }} />
              <svg className="absolute inset-0 size-full overflow-visible">
                {every.map((t) => {
                  const before = every.find((y) => y.id === t.after);
                  if (!before || !line.has(t.id) || !line.has(before.id)) return null;
                  const [start] = dates(t);
                  const [, end] = dates(before);
                  const x1 = x(end) + w, y1 = line.get(before.id)! * ROW + ROW / 2, x2 = x(start), y2 = line.get(t.id)! * ROW + ROW / 2;
                  const down = y2 > y1 ? 1 : -1;
                  const path = x2 - x1 >= 16 ? `M${x1} ${y1}H${x2 - 10}V${y2}H${x2 - 1}` : `M${x1} ${y1}h6V${y1 + (ROW / 2) * down}H${x2 - 10}V${y2}H${x2 - 1}`;
                  return <g key={t.id} className={start <= end ? "text-red-500" : "text-foreground/35"}><path d={path} fill="none" stroke="currentColor" strokeLinejoin="round" /><path d={`M${x2 - 5} ${y2 - 3}l4 3-4 3`} fill="none" stroke="currentColor" /></g>;
                })}
              </svg>
            </div>
            {rows.map((r) => {
              if ("group" in r) {
                const g = r.group;
                const shut = closed.includes(g.id);
                const starts = g.tasks.map((t) => dates(t)[0]).sort();
                const ends = g.tasks.map((t) => dates(t)[1]).sort();
                return (
                  <div key={g.id} className="flex shrink-0" style={{ height: ROW }}>
                    <div className={left}><button type="button" aria-expanded={!shut} onClick={() => setClosed(shut ? closed.filter((c) => c !== g.id) : [...closed, g.id])} className={cn("flex size-full items-center gap-2 px-4 text-left font-medium focus-visible:ring-inset", ring)}><HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 text-muted-foreground transition-transform motion-reduce:transition-none", shut && "-rotate-90")} /><span className="truncate">{g.label}</span></button></div>
                    <div aria-hidden className="relative" style={{ width: length * w }}><span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full opacity-70" style={{ left: x(starts[0]), width: (daysBetween(starts[0], ends[ends.length - 1]) + 1) * w, background: g.color }} /></div>
                  </div>
                );
              }
              const t = r.task;
              const [start, end] = dates(t);
              const wide = (daysBetween(start, end) + 1) * w;
              const before = every.find((y) => y.id === t.after);
              const early = before && start <= dates(before)[1];
              const outside = wide < t.title.length * 6.2 + 24;
              return (
                <div key={t.id} className="flex shrink-0" style={{ height: ROW }}>
                  <div className={cn(left, "flex items-center gap-2 pl-4 pr-3 sm:pl-9")}><button type="button" onClick={() => setOpenId(t.id)} className={cn("min-w-0 flex-1 truncate rounded text-left hover:text-foreground", openId === t.id && "font-medium text-foreground", ring)}>{t.title}</button>{t.person && <Avatar name={t.person} size="xs" className="max-sm:hidden" />}</div>
                  <div className="relative" style={{ width: length * w }}>
                    <button
                      type="button"
                      aria-label={`${t.title}, ${write(start)} to ${write(end)}, ${t.progress ?? 0}% done${early ? `, starts before ${before.title} is over` : ""}`}
                      onKeyDown={(e) => press(e, t)}
                      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ id: t.id, part: ((e.target as HTMLElement).dataset.part as "start" | "end") ?? "move", x: e.clientX, by: 0 }); }}
                      onPointerMove={(e) => drag?.id === t.id && setDrag({ ...drag, by: Math.round((e.clientX - drag.x) / w) })}
                      onPointerUp={() => { if (drag?.id === t.id) set(t, start, end); setDrag(null); }}
                      onPointerCancel={() => setDrag(null)}
                      className={cn("group absolute top-1.5 h-[26px] cursor-grab touch-pan-y rounded-md active:cursor-grabbing", early && "ring-1 ring-red-500", ring)}
                      style={{ left: x(start), width: wide, background: `color-mix(in srgb, ${r.color} 26%, var(--color-background, hsl(var(--background))))` }}
                    >
                      <span aria-hidden className="absolute inset-y-0 left-0 rounded-md" style={{ width: `${t.progress ?? 0}%`, background: `color-mix(in srgb, ${r.color} 46%, var(--color-background, hsl(var(--background))))` }} />
                      <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 flex items-center whitespace-nowrap text-xs", outside ? "left-full pl-2 text-muted-foreground" : "inset-x-0 px-2.5 text-foreground")}>{drag?.id === t.id ? `${write(start)} to ${write(end)}` : t.title}</span>
                      {(["start", "end"] as const).map((part) => <span key={part} data-part={part} aria-hidden className={cn("absolute inset-y-0 w-2 cursor-ew-resize after:absolute after:inset-y-1.5 after:left-[3px] after:w-0.5 after:rounded-full after:bg-foreground/50 after:opacity-0 group-hover:after:opacity-100", part === "start" ? "left-0" : "right-0")} />)}
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="flex min-h-10 flex-1">
              <div className={left} />
              <div className="relative" style={{ width: length * w }}>{milestones.map((m) => <span key={m.day} className="absolute top-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-background px-2 py-0.5 text-xs" style={{ left: x(m.day) + w / 2 }}>{m.label}, {write(m.day)}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
      <SidePanel open={!!task} onClose={() => setOpenId(null)} title="Task">
        {task && (() => { const g = groups.find((x) => x.tasks.some((y) => y.id === task.id))!; const before = every.find((y) => y.id === task.after); return (
          <div className="overflow-y-auto p-5">
            <p><SoftBadge><span className="size-1.5 rounded-full" style={{ background: g.color }} />{g.label}</SoftBadge></p>
            <h2 className="mt-3 pr-8 font-display text-lg font-semibold">{task.title}</h2>
            <dl className="mt-4 grid grid-cols-[96px_1fr] gap-y-2.5">
              <dt className="text-muted-foreground">Dates</dt><dd>{write(task.start)} to {write(task.end)} <span className="text-muted-foreground">· {daysBetween(task.start, task.end) + 1} days</span></dd>
              <dt className="text-muted-foreground">Owner</dt><dd className="flex items-center gap-2">{task.person ? <><Avatar name={task.person} size="xs" />{task.person}</> : "No one"}</dd>
              {before && <><dt className="text-muted-foreground">After</dt><dd>{before.title}</dd></>}
              <dt className="text-muted-foreground">Status</dt><dd>{(task.progress ?? 0) >= 100 ? <SoftBadge tone="green">Done</SoftBadge> : task.end < today ? <SoftBadge tone="red">Late</SoftBadge> : task.start > today ? <SoftBadge>Not started</SoftBadge> : <SoftBadge tone="blue">In progress</SoftBadge>}</dd>
            </dl>
            <p className="mb-2 mt-6 flex justify-between text-muted-foreground"><span>Progress</span><span className="tabular-nums text-foreground">{task.progress ?? 0}%</span></p>
            <Slider aria-label="Progress" value={[task.progress ?? 0]} max={100} step={5} onValueChange={([v]) => setGroups((all) => all.map((x) => ({ ...x, tasks: x.tasks.map((y) => (y.id === task.id ? { ...y, progress: v } : y)) })))} />
            <div className="mt-6 flex gap-2"><button type="button" onClick={() => set(task, addDays(task.start, 7), addDays(task.end, 7))} className={pill}>Push a week</button><button type="button" onClick={() => set(task, task.start, addDays(task.end, -1))} className={pill}>One day shorter</button></div>
          </div>
        ); })()}
      </SidePanel>
    </AppShell>
  );
}
