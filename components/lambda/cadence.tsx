"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowLeft01Icon, Archive02Icon, Target02Icon, InboxIcon, Menu01Icon, RepeatIcon, Search01Icon, TaskDone01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { ActivityFeed } from "@/components/lambda/activity-feed";
import { DatePicker } from "@/components/lambda/date-picker";
import { GoalTracker } from "@/components/lambda/goal-tracker";
import { LineChart } from "@/components/lambda/line-chart";
import { MetricCard } from "@/components/lambda/metric-card";
import { PresenceStack } from "@/components/lambda/presence-stack";
import { Textarea } from "@/components/lambda/textarea";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { CommandDialog } from "@/components/lambda/command-palette";
import { Dialog, DialogContent } from "@/components/lambda/dialog";
import { Kbd } from "@/components/lambda/kbd";
import { Select } from "@/components/lambda/select";
import { toast } from "@/components/lambda/toast";
import { AppShell, ShellMenuButton, pillPrimary } from "@/components/lambda/page-kit";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export type CadenceStatus = "Backlog" | "Todo" | "In progress" | "In review" | "Done" | "Canceled";
export interface CadenceEvent { who: string; text: string; when: string; comment?: boolean }
export interface CadenceIssue { id: string; title: string; status: CadenceStatus; priority: 0 | 1 | 2 | 3 | 4; assignee?: string; labels: string[]; description: string; estimate?: number; events: CadenceEvent[]; created: number }
export interface CadenceNotice { id: string; issue: string; who: string; text: string; when: string; read?: boolean }
export interface CadenceProject { id: string; name: string; lead: string; /** Percent done. */ progress: number; target: string }

export interface CadenceProps {
  team: string;
  /** Prefix of issue ids, such as "MOB". */
  prefix: string;
  me: string;
  people: string[];
  issues: CadenceIssue[];
  notices: CadenceNotice[];
  /** Labels with their colors. */
  labels: Record<string, string>;
  cycle: { name: string; start: string; end: string; /** Done count per day so far. */ done: number[]; /** Scope per day so far. */ scope: number[]; days: number };
  /** Projects of the team, with how far they are. */
  projects: CadenceProject[];
  className?: string;
}

const ORDER: CadenceStatus[] = ["In progress", "In review", "Todo", "Backlog", "Done", "Canceled"];
const PRIORITY = ["No priority", "Urgent", "High", "Medium", "Low"];
const btn = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
type View = "inbox" | "mine" | "issues" | "board" | "cycle" | "projects";

export function StatusIcon({ status, className }: { status: CadenceStatus; className?: string }) {
  const c = { Backlog: "#94a3b8", Todo: "#a3a3a3", "In progress": "#eab308", "In review": "#22c55e", Done: "#5e6ad2", Canceled: "#a3a3a3" }[status];
  const part = { "In progress": 0.5, "In review": 0.75 }[status as "In progress"];
  return (
    <svg viewBox="0 0 14 14" aria-label={status} role="img" className={cn("size-3.5 shrink-0", className)}>
      {status === "Done" ? <><circle cx="7" cy="7" r="6" fill={c} /><path d="M4.2 7.2l1.9 1.9 3.7-3.8" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>
        : status === "Canceled" ? <><circle cx="7" cy="7" r="6" fill={c} /><path d="M5 5l4 4M9 5l-4 4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></>
        : <><circle cx="7" cy="7" r="5.75" fill="none" stroke={c} strokeWidth="1.5" strokeDasharray={status === "Backlog" ? "2 2" : undefined} />{part && <circle cx="7" cy="7" r="2.25" fill="none" stroke={c} strokeWidth="4.5" pathLength={1} strokeDasharray={`${part} 1`} transform="rotate(-90 7 7)" />}</>}
    </svg>
  );
}
export function PriorityIcon({ priority, className }: { priority: number; className?: string }) {
  if (priority === 1) return <svg viewBox="0 0 14 14" role="img" aria-label="Urgent" className={cn("size-3.5 shrink-0", className)}><rect x="1" y="1" width="12" height="12" rx="3" fill="#f97316" /><path d="M7 3.8v4M7 10.2v.01" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  return <svg viewBox="0 0 14 14" role="img" aria-label={PRIORITY[priority]} className={cn("size-3.5 shrink-0 text-foreground", className)}>{priority === 0 ? [3, 7, 11].map((x) => <rect key={x} x={x - 1} y="6.25" width="2" height="1.5" rx=".5" fill="currentColor" opacity=".5" />) : [0, 1, 2].map((k) => <rect key={k} x={2 + k * 4} y={10 - (k + 1) * 3 + 1} width="2.5" height={(k + 1) * 3} rx=".7" fill="currentColor" opacity={k < 4 - priority ? 1 : 0.25} />)}</svg>;
}

/** A project tracker: inbox, issues grouped by status with keyboard, a board, an issue page with activity, and the current cycle with its burn up. */
export function Cadence({ team, prefix, me, people, issues: start, notices: startNotices, labels, cycle, projects, className }: CadenceProps) {
  const [issues, setIssues] = React.useState(start);
  const [notices, setNotices] = React.useState(startNotices);
  const [view, setView] = React.useState<View>("issues");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [cursor, setCursor] = React.useState(0);
  const [creating, setCreating] = React.useState(false);
  const [palette, setPalette] = React.useState(false);
  const [draft, setDraft] = React.useState({ title: "", description: "", status: "Todo" as CadenceStatus, priority: "3", assignee: me });
  const [comment, setComment] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const open = issues.find((i) => i.id === openId);
  const shown = ORDER.flatMap((s) => issues.filter((i) => i.status === s && (view !== "mine" || i.assignee === me)).sort((a, b) => (a.priority || 9) - (b.priority || 9)));

  const change = (iid: string, patch: Partial<CadenceIssue>, what: string) => setIssues((all) => all.map((i) => (i.id === iid ? { ...i, ...patch, events: [...i.events, { who: me, text: what, when: "just now" }] } : i)));
  const create = () => {
    if (!draft.title.trim()) return;
    const n = Math.max(...issues.map((i) => Number(i.id.split("-")[1]))) + 1, iid = `${prefix}-${n}`;
    setIssues((all) => [...all, { id: iid, title: draft.title.trim(), description: draft.description, status: draft.status, priority: Number(draft.priority) as CadenceIssue["priority"], assignee: draft.assignee, labels: [], events: [{ who: me, text: "created the issue", when: "just now" }], created: Date.now() }]);
    setCreating(false); setDraft({ title: "", description: "", status: "Todo", priority: "3", assignee: me });
    toast({ title: `${iid} created`, description: draft.title.trim(), tone: "success", action: { label: "Open", onClick: () => { setOpenId(iid); } } });
  };
  const go = (v: View) => { setView(v); setOpenId(null); setCursor(0); };

  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); return; }
      if (t.closest("input,textarea,[role=dialog],[role=listbox],[contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "c") { e.preventDefault(); setCreating(true); }
      else if (e.key === "Escape" && openId) setOpenId(null);
      else if ((view === "issues" || view === "mine") && !openId) {
        if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(shown.length - 1, c + 1)); }
        else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
        else if (e.key === "Enter" && shown[cursor]) { e.preventDefault(); setOpenId(shown[cursor].id); }
      }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [view, openId, shown, cursor]);
  React.useEffect(() => { list.current?.querySelector<HTMLElement>(`[data-row="${cursor}"]`)?.scrollIntoView({ block: "nearest" }); }, [cursor]);

  const unread = notices.filter((n) => !n.read).length;

  const Row = ({ i, n }: { i: CadenceIssue; n: number }) => (
    <motion.div layout={reduced ? false : "position"} data-row={n} role="row" aria-selected={cursor === n} onClick={() => setOpenId(i.id)} onMouseMove={() => cursor !== n && setCursor(n)}
      className={cn("flex h-10 cursor-pointer items-center gap-3 border-b border-border/60 px-4", cursor === n && "bg-muted/70")}>
      <PriorityIcon priority={i.priority} /><span className="w-16 shrink-0 text-xs tabular-nums text-muted-foreground">{i.id}</span><StatusIcon status={i.status} />
      <span role="gridcell" className={cn("min-w-0 flex-1 truncate", i.status === "Canceled" && "text-muted-foreground line-through")}>{i.title}</span>
      <span className="hidden gap-1 sm:flex">{i.labels.map((l) => <span key={l} className="flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"><span className="size-1.5 rounded-full" style={{ background: labels[l] }} />{l}</span>)}</span>
      {i.estimate ? <span className="hidden w-5 text-right text-xs tabular-nums text-muted-foreground sm:block">{i.estimate}</span> : null}
      {i.assignee ? <Avatar name={i.assignee} size="xs" /> : <span className="size-[18px] rounded-full border border-dashed border-muted-foreground/50" />}
    </motion.div>
  );

  const total = cycle.scope[cycle.scope.length - 1] ?? 0, completed = cycle.done[cycle.done.length - 1] ?? 0, started = issues.filter((i) => i.status === "In progress" || i.status === "In review").length;

  return (
    <AppShell className={className} brand={{ name: team, logo: <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-[#5e6ad2] text-white"><HugeiconsIcon icon={RepeatIcon} className="size-4" /></span> }} user={{ name: me, detail: `${issues.filter((i) => i.assignee === me && i.status !== "Done" && i.status !== "Canceled").length} open` }}
      value={openId ? "" : view} onValueChange={(v) => go(v as View)}
      top={<button type="button" onClick={() => setPalette(true)} className={cn("flex h-8 w-full items-center gap-2 rounded-full border border-border bg-background px-3 text-muted-foreground hover:text-foreground", btn)}><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5" /><span className="flex-1 text-left">Search</span><Kbd keys={["⌘", "K"]} /></button>}
      groups={[
        { items: [{ id: "inbox", label: "Inbox", icon: InboxIcon, count: unread || undefined }, { id: "mine", label: "My issues", icon: UserIcon, count: issues.filter((i) => i.assignee === me && i.status !== "Done" && i.status !== "Canceled").length }] },
        { label: "Your team", onAdd: () => setCreating(true), items: [{ id: "issues", label: "Issues", icon: TaskDone01Icon, count: issues.length }, { id: "board", label: "Board", icon: Menu01Icon }, { id: "cycle", label: cycle.name, icon: RepeatIcon }, { id: "projects", label: "Projects", icon: Target02Icon, count: projects.length }] },
      ]}
      widget={<div className="px-2 py-1.5"><p className="flex justify-between text-xs text-muted-foreground"><span>{cycle.name}</span><span className="tabular-nums text-foreground"><AnimatedCounter value={`${total ? Math.round((completed / total) * 100) : 0}%`} /></span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${total ? (completed / total) * 100 : 0}%` }} /></div><p className="mt-1.5 text-xs text-muted-foreground">{started} in progress</p></div>}>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 sm:px-4">
          <ShellMenuButton />
          {open ? <button type="button" onClick={() => setOpenId(null)} className={cn("flex items-center gap-1 rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted", btn)}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" />{team} <span className="text-foreground">{open.id}</span></button>
            : <p className="font-medium">{{ inbox: "Inbox", mine: "My issues", issues: "Issues", board: "Board", cycle: cycle.name, projects: "Projects" }[view]}</p>}
          {open && <PresenceStack people={[{ name: me }, { name: open.assignee ?? people[1], active: true }]} className="ml-2" />}<span className="ml-auto hidden items-center gap-1.5 text-xs text-muted-foreground lg:flex"><Kbd keys={["C"]} /> new <Kbd keys={["J"]} /><Kbd keys={["K"]} /> move <Kbd keys={["↵"]} /> open</span><button type="button" onClick={() => setCreating(true)} className={cn(pillPrimary, "max-lg:ml-auto")}><HugeiconsIcon icon={Add01Icon} aria-hidden />New issue</button>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto" ref={list}>
            <motion.div key={open ? open.id : view} initial={{ opacity: 0, x: reduced ? 0 : open ? 12 : 0 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.16 }} className="h-full">
              {open ? (
                <div className="grid min-h-full lg:grid-cols-[1fr_260px]">
                  <div className="mx-auto w-full max-w-[720px] px-6 py-8">
                    <input value={open.title} onChange={(e) => setIssues((all) => all.map((i) => (i.id === open.id ? { ...i, title: e.target.value } : i)))} aria-label="Title" className="w-full bg-transparent font-display text-2xl font-semibold outline-none" />
                    <Textarea key={open.id} label="Description" placeholder="Add a description" rows={4} value={open.description ?? ""} onChange={(e) => setIssues((all) => all.map((i) => (i.id === open.id ? { ...i, description: e.target.value } : i)))} className="mt-3" />
                    <h2 className="mb-3 mt-8 border-t border-border pt-5 font-medium">Activity</h2>
                    <ActivityFeed events={open.events.map((ev, k) => ({ id: `${k}`, day: ev.when === "just now" ? "Today" : "Earlier", time: ev.when, person: ev.who, action: ev.comment ? "commented" : ev.text, quote: ev.comment ? ev.text : undefined, type: ev.comment ? "Comments" : "Changes" }))} />
                    <form onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; setIssues((all) => all.map((i) => (i.id === open.id ? { ...i, events: [...i.events, { who: me, text: comment.trim(), when: "just now", comment: true }] } : i))); setComment(""); }} className="mt-4 rounded-lg border border-border focus-within:ring-2 focus-within:ring-ring/40">
                      <textarea value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }} rows={2} aria-label="Comment" placeholder="Leave a comment" className="w-full resize-none bg-transparent p-3 text-base outline-none placeholder:text-muted-foreground md:text-[13px]" />
                      <div className="flex items-center justify-end gap-2 px-2 pb-2"><span className="text-xs text-muted-foreground">⌘↵</span><button type="submit" disabled={!comment.trim()} className={cn("h-7 rounded-md bg-foreground px-3 text-xs font-medium text-background disabled:opacity-30", btn)}>Comment</button></div>
                    </form>
                  </div>
                  <aside aria-label="Properties" className="grid content-start gap-3 border-t border-border p-4 lg:border-l lg:border-t-0">
                    {[["Status", <Select key="s" aria-label="Status" value={open.status} onValueChange={(v) => change(open.id, { status: v as CadenceStatus }, `moved to ${v}`)} options={ORDER.map((s) => ({ value: s, label: s }))} className="h-8" />],
                      ["Priority", <Select key="p" aria-label="Priority" value={String(open.priority)} onValueChange={(v) => change(open.id, { priority: Number(v) as CadenceIssue["priority"] }, `set priority to ${PRIORITY[Number(v)]}`)} options={PRIORITY.map((p, k) => ({ value: String(k), label: p }))} className="h-8" />],
                      ["Assignee", <Select key="a" aria-label="Assignee" value={open.assignee ?? "__none"} onValueChange={(v) => change(open.id, { assignee: v === "__none" ? undefined : v }, v === "__none" ? "removed the assignee" : `assigned ${v}`)} options={[{ value: "__none", label: "No one" }, ...people.map((p) => ({ value: p, label: p }))]} className="h-8" />]].map(([label, el]) => (
                      <div key={label as string} className="grid gap-1"><span className="text-xs text-muted-foreground">{label as string}</span>{el}</div>
                    ))}
                    <DatePicker key={`due-${open.id}`} label="Due date" today={new Date(2026, 11, 22)} onValueChange={(d) => change(open.id, {}, `set the due date to ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`)} presets={[{ label: "End of cycle", date: new Date(2026, 11, 31) }, { label: "Next week", date: new Date(2026, 11, 29) }]} /><div className="grid gap-1.5"><span className="text-xs text-muted-foreground">Labels</span><div className="flex flex-wrap gap-1.5">{Object.entries(labels).map(([l, c]) => { const on = open.labels.includes(l); return <button key={l} type="button" aria-pressed={on} onClick={() => change(open.id, { labels: on ? open.labels.filter((x) => x !== l) : [...open.labels, l] }, `${on ? "removed" : "added"} label ${l}`)} className={cn("flex h-6 items-center gap-1 rounded-full border px-2 text-[11px] transition-colors", on ? "border-foreground/30 bg-muted" : "border-border text-muted-foreground opacity-70 hover:opacity-100", btn)}><span className="size-1.5 rounded-full" style={{ background: c }} />{l}</button>; })}</div></div>
                  </aside>
                </div>
              ) : view === "inbox" ? (
                <ul className="divide-y divide-border">
                  <AnimatePresence initial={false}>
                    {notices.map((n) => { const iss = issues.find((i) => i.id === n.issue); return (
                      <motion.li key={n.id} layout={reduced ? false : "position"} exit={{ opacity: 0, height: 0 }} className="group flex items-center gap-3 px-4 py-3 hover:bg-muted/50">
                        <span aria-label={n.read ? undefined : "Unread"} className={cn("size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-[#5e6ad2]")} />
                        <Avatar name={n.who} size="sm" />
                        <button type="button" onClick={() => { setNotices(notices.map((x) => (x.id === n.id ? { ...x, read: true } : x))); setOpenId(n.issue); }} className={cn("min-w-0 flex-1 text-left", btn)}><span className="block truncate"><span className={cn(!n.read && "font-medium")}>{iss?.title}</span></span><span className="block truncate text-xs text-muted-foreground">{n.who} {n.text} · {n.issue}</span></button>
                        <span className="shrink-0 text-xs text-muted-foreground">{n.when}</span>
                        <button type="button" aria-label="Archive" onClick={() => { const before = notices; setNotices(notices.filter((x) => x.id !== n.id)); undoToast({ title: "Notification archived", onUndo: () => setNotices(before) }); }} className={cn("grid size-7 place-items-center rounded-md text-muted-foreground opacity-0 hover:bg-muted focus-visible:opacity-100 group-hover:opacity-100", btn)}><HugeiconsIcon icon={Archive02Icon} aria-hidden className="size-4" /></button>
                      </motion.li>
                    ); })}
                  </AnimatePresence>
                  {notices.length === 0 && <li className="py-24 text-center text-muted-foreground">Inbox zero. Nice.</li>}
                </ul>
              ) : view === "board" ? (
                <div className="flex h-full gap-3 overflow-x-auto p-3">
                  {ORDER.filter((s) => s !== "Canceled").map((s) => (
                    <section key={s} aria-label={s} className="flex w-[260px] shrink-0 flex-col rounded-xl bg-muted/40 p-2">
                      <p className="flex items-center gap-2 px-1 pb-2"><StatusIcon status={s} />{s}<span className="text-xs tabular-nums text-muted-foreground">{issues.filter((i) => i.status === s).length}</span></p>
                      <ul className="grid gap-2 overflow-y-auto">
                        {issues.filter((i) => i.status === s).map((i) => (
                          <motion.li key={i.id} layoutId={reduced ? undefined : `b-${i.id}`}><button type="button" onClick={() => setOpenId(i.id)} className={cn("w-full rounded-lg border border-border bg-background p-3 text-left shadow-sm hover:border-foreground/20", btn)}>
                            <span className="flex items-center justify-between text-xs text-muted-foreground">{i.id}{i.assignee && <Avatar name={i.assignee} size="xs" />}</span>
                            <span className="mt-1 block leading-snug">{i.title}</span>
                            <span className="mt-2 flex items-center gap-1.5"><PriorityIcon priority={i.priority} />{i.labels.map((l) => <span key={l} className="flex items-center gap-1 rounded-full border border-border px-1.5 text-[10px] text-muted-foreground"><span className="size-1.5 rounded-full" style={{ background: labels[l] }} />{l}</span>)}</span>
                          </button></motion.li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              ) : view === "projects" ? (
                <div className="mx-auto grid max-w-[860px] gap-4 p-6">
                  <GoalTracker period="This quarter" elapsed={0.72} goals={projects.map((p) => ({ id: p.id, title: p.name, owner: p.lead, start: 0, current: p.progress, target: 100, format: (n) => `${Math.round(n)}%` }))} onOpen={(id) => toast({ title: projects.find((p) => p.id === id)?.name ?? "", description: `Target ${projects.find((p) => p.id === id)?.target}` })} />
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">{projects.map((p) => <li key={p.id} className="flex items-center gap-3 px-4 py-3"><HugeiconsIcon icon={Target02Icon} aria-hidden className="size-4 text-muted-foreground" /><span className="min-w-0 flex-1 truncate font-medium">{p.name}</span><span className={cn("rounded-full px-2 py-0.5 text-xs", p.progress >= 72 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300")}>{p.progress >= 72 ? "On track" : "Behind"}</span><span className="hidden w-20 text-xs text-muted-foreground sm:block">{p.target}</span><Avatar name={p.lead} size="xs" /></li>)}</ul>
                </div>
              ) : view === "cycle" ? (
                <div className="mx-auto max-w-[760px] p-6">
                  <p className="text-xs text-muted-foreground">{cycle.start} to {cycle.end}</p>
                  <h1 className="mt-1 font-display text-2xl font-medium">{cycle.name}</h1>
                  <div className="mt-5 grid grid-cols-3 gap-3"><MetricCard label="Scope" value={`${total}`} change={Math.round(((total - cycle.scope[0]) / Math.max(1, cycle.scope[0])) * 100)} period="since the start" lowerIsBetter /><MetricCard label="Started" value={`${started}`} /><MetricCard label="Completed" value={`${completed}`} change={Math.round((completed / Math.max(1, total)) * 100)} period="of the scope" /></div>
                  <LineChart className="mt-5" title="Burn up" labels={Array.from({ length: cycle.done.length }, (_, d) => `Day ${d + 1}`)} series={[{ name: "Scope", values: cycle.scope }, { name: "Completed", values: cycle.done }]} height={220} />
                  <h2 className="mb-2 mt-6 font-medium">In this cycle</h2>
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">{issues.filter((i) => i.status !== "Backlog").map((i) => <li key={i.id}><button type="button" onClick={() => setOpenId(i.id)} className={cn("flex h-10 w-full items-center gap-3 px-3 text-left hover:bg-muted/50", btn)}><PriorityIcon priority={i.priority} /><span className="w-16 text-xs text-muted-foreground">{i.id}</span><StatusIcon status={i.status} /><span className="min-w-0 flex-1 truncate">{i.title}</span>{i.assignee && <Avatar name={i.assignee} size="xs" />}</button></li>)}</ul>
                </div>
              ) : (
                <div role="grid" aria-label={view === "mine" ? "My issues" : "Issues"}>
                  {ORDER.map((s) => { const group = shown.filter((i) => i.status === s); if (!group.length) return null; return (
                    <section key={s}>
                      <h2 className="sticky top-0 z-10 flex h-9 items-center gap-2 border-b border-border bg-muted/60 px-4 backdrop-blur"><StatusIcon status={s} /><span className="font-medium">{s}</span><span className="text-xs tabular-nums text-muted-foreground">{group.length}</span></h2>
                      {group.map((i) => <Row key={i.id} i={i} n={shown.indexOf(i)} />)}
                    </section>
                  ); })}
                  {shown.length === 0 && <p className="py-24 text-center text-muted-foreground">Nothing assigned to you. Press C to create an issue.</p>}
                </div>
              )}
            </motion.div>
        </main>
      </div>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent title={`New issue in ${team}`} footer={<button type="button" onClick={create} disabled={!draft.title.trim()} className={cn("h-8 rounded-md bg-foreground px-3 text-xs font-medium text-background disabled:opacity-30", btn)}>Create issue</button>}>
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} onKeyDown={(e) => e.key === "Enter" && create()} aria-label="Title" placeholder="Issue title" autoFocus className="w-full bg-transparent text-lg font-medium outline-none placeholder:text-muted-foreground" />
          <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} aria-label="Description" placeholder="Add a description" rows={3} className="mt-2 w-full resize-none bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" />
          <div className="mt-3 flex flex-wrap gap-2">
            <Select aria-label="Status" value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as CadenceStatus })} options={ORDER.map((s) => ({ value: s, label: s }))} className="h-8 w-[132px]" />
            <Select aria-label="Priority" value={draft.priority} onValueChange={(v) => setDraft({ ...draft, priority: v })} options={PRIORITY.map((p, k) => ({ value: String(k), label: p }))} className="h-8 w-[132px]" />
            <Select aria-label="Assignee" value={draft.assignee} onValueChange={(v) => setDraft({ ...draft, assignee: v })} options={people.map((p) => ({ value: p, label: p }))} className="h-8 w-[150px]" />
          </div>
        </DialogContent>
      </Dialog>
      <CommandDialog open={palette} onOpenChange={setPalette} placeholder="Search issues or run a command" groups={[{ heading: "Issues", items: issues.map((i) => ({ id: i.id, label: `${i.id} ${i.title}`, keywords: [i.title, i.id, ...i.labels], onSelect: () => setOpenId(i.id) })) }, { heading: "Go to", items: [{ id: "g-inbox", label: "Inbox", onSelect: () => go("inbox") }, { id: "g-cycle", label: cycle.name, onSelect: () => go("cycle") }, { id: "g-board", label: "Board", onSelect: () => go("board") }, { id: "new", label: "Create issue", shortcut: ["C"], onSelect: () => setCreating(true) }] }]} />
    </AppShell>
  );
}
