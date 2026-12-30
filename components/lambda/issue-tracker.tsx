"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { InboxIcon, Layers01Icon, PlusSignIcon, RecordIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AppShell, Segmented, SoftBadge, Toolbar, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { CommandDialog, type CommandGroup } from "@/components/lambda/command-palette";
import { IssueList, StatusIcon, type Issue } from "@/components/lambda/issue-list";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "issues", label: "My issues", icon: RecordIcon },
  { id: "projects", label: "Projects", icon: Layers01Icon },
];

export interface IssueTrackerProps {
  /** Inside a page that already has a title: the name of the view becomes a second level title. */
  embedded?: boolean;
  workspace: string;
  user: string;
  teams: { name: string; color: string }[];
  issues: Issue[];
  unread?: number;
  onNavigate?: (id: string) => void;
  onCreate?: () => void;
  className?: string;
}

/** Issues on the app shell: an inbox of what changed, your issues by status, projects with their progress, and teams in the menu. Press ⌘K to search. */
export function IssueTracker({ workspace, user, teams, issues: initial, unread = 0, onNavigate, onCreate, className, embedded }: IssueTrackerProps) {
  const Title = embedded ? "h2" : "h1";
  const [issues, setIssues] = React.useState(initial);
  const [page, setPage] = React.useState("issues");
  const [view, setView] = React.useState("active");
  const [palette, setPalette] = React.useState(false);
  const [read, setRead] = React.useState<string[]>([]);
  React.useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(true); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  /** Each issue belongs to one team, the same one every time. */
  const teamOf = (issue: Issue) => teams[issue.id.split("").reduce((n, c) => n + c.charCodeAt(0), 0) % teams.length].name;

  function go(id: string) {
    setPage(id);
    onNavigate?.(id);
  }

  const groups: CommandGroup[] = [
    { heading: "Go to", items: NAV.map(({ id, label, icon: Icon }) => ({ id, label, icon: <HugeiconsIcon icon={Icon} />, onSelect: () => go(id) })) },
    { heading: "Issues", items: issues.map((issue) => ({ id: issue.id, label: `${issue.id} ${issue.title}` })) },
  ];
  const team = teams.find((t) => t.name === page);
  const mine = team ? issues.filter((i) => teamOf(i) === team.name) : issues;
  const visible = mine.filter((issue) => view === "all" || (issue.status === "done") === (view === "done"));
  const news = issues.slice(0, Math.max(unread, 5)).map((i, n) => ({ issue: i, id: `n-${i.id}`, who: i.assignee ?? "Ana Silva", what: ["assigned you", "moved it to review", "left a comment", "changed the date", "closed it"][n % 5], when: ["2m", "18m", "1h", "3h", "Yesterday"][n % 5] }));
  const left = news.filter((n, i) => i < unread && !read.includes(n.id)).length;
  const projects = Array.from(new Set(issues.map((i) => i.label?.name).filter(Boolean))) as string[];
  const progress = (list: Issue[]) => (list.length ? list.filter((i) => i.status === "done").length / list.length : 0);

  return (
    <AppShell className={className} brand={{ name: workspace, logo: <span className="grid size-7 place-items-center rounded-lg bg-indigo-600 text-white"><HugeiconsIcon icon={Layers01Icon} aria-hidden className="size-4" /></span> }} value={page} onValueChange={go} user={{ name: user, detail: (() => { const n = issues.filter((i) => i.assignee === user && i.status !== "done").length; return `${n} open ${n === 1 ? "issue" : "issues"}`; })() }}
      groups={[
        { items: NAV.map(({ id, label, icon }) => ({ id, label, icon, count: id === "inbox" ? left || undefined : id === "issues" ? issues.filter((i) => i.status !== "done").length : id === "projects" ? projects.length : undefined })) },
        { label: "Teams", items: teams.map((t) => ({ id: t.name, label: t.name, logo: <span className="size-2.5 rounded-[3px]" style={{ background: t.color }} />, count: issues.filter((i) => teamOf(i) === t.name && i.status !== "done").length })) },
      ]}
      extra={<button type="button" onClick={() => setPalette(true)} className={cn("mx-1 mt-3 flex h-8 w-[calc(100%-8px)] items-center gap-2 rounded-full border border-border bg-background px-3 text-muted-foreground hover:text-foreground", ring)}><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5" /><span className="flex-1 text-left">Search</span><kbd className="font-sans text-xs">⌘K</kbd></button>}
      widget={<div className="px-2 py-1.5"><p className="flex justify-between text-xs text-muted-foreground"><span>Cycle 24 · 5 days left</span><span className="tabular-nums text-foreground"><AnimatedCounter value={`${Math.round(progress(issues) * 100)}%`} /></span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${progress(issues) * 100}%` }} /></div></div>}>
      <Toolbar className="pb-3">
        <Title className="font-display text-xl font-semibold tracking-tight">{team ? team.name : NAV.find((item) => item.id === page)?.label}</Title>
        <div className="ml-auto flex items-center gap-2">
          {(page === "issues" || team) && <Segmented aria-label="View" value={view} onValueChange={setView} options={[{ value: "active", label: "Active", count: mine.filter((i) => i.status !== "done").length }, { value: "done", label: "Done" }, { value: "all", label: "All" }]} />}
          {page === "inbox" && left > 0 && <button type="button" onClick={() => setRead(news.map((n) => n.id))} className={pill}><HugeiconsIcon icon={Tick02Icon} aria-hidden />Mark all read</button>}
          <button type="button" onClick={onCreate} aria-label="New issue" className={pillPrimary}><HugeiconsIcon icon={PlusSignIcon} aria-hidden /><span className="hidden sm:inline">New issue</span></button>
        </div>
      </Toolbar>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-border">
        {page === "inbox" ? (
          <ul className="divide-y divide-border">{news.map((n, i) => { const fresh = i < unread && !read.includes(n.id); return (
            <li key={n.id}><button type="button" onClick={() => setRead([...read, n.id])} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 sm:px-6", fresh && "bg-foreground/[0.05]", ring)}>
              <Avatar name={n.who} size="sm" />
              <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{n.issue.id}</span><span className="truncate font-medium">{n.issue.title}</span></span><span className="text-xs text-muted-foreground">{n.who} {n.what}</span></span>
              <StatusIcon status={n.issue.status} />
              <span className="w-16 text-right text-xs text-muted-foreground">{n.when}</span>
              <span className={cn("size-2 rounded-full", fresh ? "bg-foreground" : "bg-transparent")} />
            </button></li>
          ); })}</ul>
        ) : page === "projects" ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">{projects.map((p) => { const list = issues.filter((i) => i.label?.name === p), color = list[0].label!.color, done = progress(list); return (
            <section key={p} className="rounded-xl border border-border p-4">
              <p className="flex items-center gap-2 font-medium"><span className="size-2.5 rounded-full" style={{ background: color }} />{p}<SoftBadge tone={done === 1 ? "green" : done > 0.5 ? "blue" : "gray"} className="ml-auto">{done === 1 ? "Done" : done > 0 ? "On track" : "Planned"}</SoftBadge></p>
              <p className="mt-3 text-xs text-muted-foreground">{list.length} issues · {list.filter((i) => i.status === "done").length} done</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${done * 100}%`, background: color }} /></div>
              <div className="mt-4 flex -space-x-1.5">{list.map((i) => i.assignee).filter((a, k, all) => a && all.indexOf(a) === k).slice(0, 5).map((a) => <Avatar key={a} name={a!} size="xs" className="ring-2 ring-background" />)}</div>
            </section>
          ); })}</div>
        ) : (
          <IssueList key={`${page}-${view}`} issues={visible} onStatusChange={(id, status) => setIssues((all) => all.map((issue) => (issue.id === id ? { ...issue, status } : issue)))} />
        )}
      </div>
      <CommandDialog open={palette} onOpenChange={setPalette} groups={groups} placeholder="Search issues and pages" />
    </AppShell>
  );
}
