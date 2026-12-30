"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Checkbox } from "@/components/lambda/checkbox";
import { cn } from "@/lib/utils";

export interface Task { id: string; title: string; hours: number; done?: boolean; owner?: string; children?: Task[] }

export interface TaskBreakdownProps { title: string; tasks: Task[]; onTasksChange: (tasks: Task[]) => void; className?: string }

const leaves = (t: Task): Task[] => (t.children?.length ? t.children.flatMap(leaves) : [t]);
const edit = (tasks: Task[], id: string, change: (t: Task) => Task): Task[] => tasks.map((t) => (t.id === id ? change(t) : t.children ? { ...t, children: edit(t.children, id, change) } : t));
const mark = (t: Task, done: boolean): Task => ({ ...t, done, children: t.children?.map((c) => mark(c, done)) });

export function TaskBreakdown({ title, tasks, onTasksChange, className }: TaskBreakdownProps) {
  const [closed, setClosed] = React.useState<string[]>([]);
  const [adding, setAdding] = React.useState<{ to: string | null; text: string } | null>(null);
  const count = React.useRef(0);
  const all = tasks.flatMap(leaves);
  const total = all.reduce((n, t) => n + t.hours, 0);
  const left = all.filter((t) => !t.done).reduce((n, t) => n + t.hours, 0);

  function add(e: React.FormEvent) {
    e.preventDefault();
    const text = adding?.text.trim();
    if (!adding || !text) return setAdding(null);
    // "Write the tests 3h" sets the estimate too
    const match = /^(.*?)\s+(\d+(?:\.\d+)?)\s*h$/i.exec(text);
    const task: Task = { id: `new-${++count.current}`, title: match?.[1] ?? text, hours: match ? Number(match[2]) : 1 };
    onTasksChange(adding.to === null ? [...tasks, task] : edit(tasks, adding.to, (t) => ({ ...t, children: [...(t.children ?? []), task] })));
    setAdding({ to: adding.to, text: "" });
  }

  const form = (depth: number) => (
    <form onSubmit={add} style={{ paddingLeft: 40 + depth * 22 }} className="flex h-10 items-center pr-4">
      <input autoFocus aria-label="New task" placeholder="New task, 2h" value={adding!.text} onChange={(e) => setAdding({ ...adding!, text: e.target.value })} onKeyDown={(e) => e.key === "Escape" && setAdding(null)} onBlur={() => !adding?.text.trim() && setAdding(null)} className="h-7 w-full rounded-md bg-muted/60 px-2 text-base outline-none md:text-[13px]" />
    </form>
  );

  const render = (t: Task, depth: number): React.ReactNode => {
    const inner = leaves(t);
    const done = inner.filter((l) => l.done).length;
    const state = done === inner.length ? true : done ? "indeterminate" : false;
    const open = !closed.includes(t.id);
    return (
      <li key={t.id}>
        <div style={{ paddingLeft: 12 + depth * 22 }} className="group flex h-10 items-center gap-2 pr-4 hover:bg-muted/40">
          {t.children?.length ? <button type="button" aria-expanded={open} aria-label={`Steps of ${t.title}`} onClick={() => setClosed(open ? [...closed, t.id] : closed.filter((c) => c !== t.id))} className="grid size-5 place-items-center rounded text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 transition-transform motion-reduce:transition-none", !open && "-rotate-90")} /></button> : <span className="w-5" />}
          <Checkbox aria-label={t.title} checked={state} onCheckedChange={(v) => onTasksChange(edit(tasks, t.id, (x) => mark(x, v === true)))} />
          <span className={cn("min-w-0 flex-1 truncate", state === true && "text-muted-foreground line-through")}>{t.title}</span>
          <button type="button" aria-label={`Add a step to ${t.title}`} onClick={() => { setClosed(closed.filter((c) => c !== t.id)); setAdding({ to: t.id, text: "" }); }} className="grid size-6 place-items-center rounded text-muted-foreground opacity-0 hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3.5" /></button>
          {t.owner && <Avatar name={t.owner} size="xs" />}
          <span className="w-9 text-right tabular-nums text-muted-foreground"><AnimatedCounter value={`${inner.reduce((n, l) => n + l.hours, 0)}h`} /></span>
        </div>
        {open && t.children && <ul>{t.children.map((c) => render(c, depth + 1))}</ul>}
        {adding?.to === t.id && form(depth + 1)}
      </li>
    );
  };

  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="px-4 pb-3 pt-4">
        <div className="flex items-baseline justify-between gap-3"><h3 className="font-medium">{title}</h3><p role="status" className="text-xs text-muted-foreground tabular-nums"><AnimatedCounter value={left ? `${left}h of ${total}h left` : "All done"} /></p></div>
        <div aria-hidden className="mt-3 h-1 rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${total ? ((total - left) / total) * 100 : 0}%` }} /></div>
      </header>
      <ul className="border-t border-border py-1">{tasks.map((t) => render(t, 0))}</ul>
      {adding?.to === null ? <div className="border-t border-border">{form(0)}</div> : <button type="button" onClick={() => setAdding({ to: null, text: "" })} className="flex h-10 w-full items-center gap-2 border-t border-border px-4 text-muted-foreground hover:text-foreground outline-none focus-visible:bg-muted"><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3.5" />Add a task</button>}
    </section>
  );
}
