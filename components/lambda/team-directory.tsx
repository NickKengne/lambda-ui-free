"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Location01Icon, Mail01Icon, UserGroupIcon, UserMultipleIcon, HierarchyIcon, Search01Icon, UserAdd01Icon, Clock01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { CopyButton } from "@/components/lambda/copy-button";
import { DataTable } from "@/components/lambda/data-table";
import { Dialog, DialogContent } from "@/components/lambda/dialog";
import { InvitePeople } from "@/components/lambda/invite-people";
import { PresenceStack } from "@/components/lambda/presence-stack";
import { TeamMembers } from "@/components/lambda/team-members";
import { undoToast } from "@/components/lambda/undo-toast";
import { AppShell, Segmented, SidePanel, SoftBadge, Toolbar, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface Teammate { id: string; name: string; role: string; team: string; city: string; /** For example "Europe/Lisbon". */ zone: string; email: string; presence?: "online" | "away" | "offline"; /** Id of their manager. */ manager?: string; about?: string; since?: string; skills?: string[] }

export interface TeamDirectoryProps {
  people: Teammate[];
  /** Used for the local times. Leave it out for the real time. */
  now?: Date;
  onMessage: (id: string) => void;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. */
  me?: string;
  className?: string;
}

/** People on the app shell: teams in the menu, a grid, a list or the org chart, local times, and a profile panel. */
export function TeamDirectory({ brand = { name: "Northwind", logo: <span className="grid size-7 place-items-center rounded-lg bg-amber-500 text-white"><HugeiconsIcon icon={UserGroupIcon} aria-hidden className="size-4" /></span> }, me = "Ana Silva", people: start, now, onMessage, className }: TeamDirectoryProps) {
  const [people, setPeople] = React.useState(start);
  const [roles, setRoles] = React.useState<Record<string, string>>(() => Object.fromEntries(start.map((p) => [p.id, p.name === me ? "Owner" : p.manager ? "Member" : "Admin"])));
  const [inviting, setInviting] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [team, setTeam] = React.useState("Everyone");
  const [view, setView] = React.useState("grid");
  const [id, setId] = React.useState<string | null>(null);
  const [last, setLast] = React.useState(people[0]);
  const [clock, setClock] = React.useState(now);
  React.useEffect(() => {
    if (now) return;
    const tick = () => setClock(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, [now]);
  const time = (zone: string) => (clock ? clock.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }) : "");
  const asleep = (zone: string) => { if (!clock) return false; const h = Number(clock.toLocaleTimeString("en-GB", { hour: "2-digit", timeZone: zone }).slice(0, 2)); return h < 8 || h >= 20; };
  const teams = ["Everyone", ...Array.from(new Set(people.map((p) => p.team)))];
  const match = (p: Teammate) => `${p.name} ${p.role} ${p.city} ${(p.skills ?? []).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase());
  const shown = people.filter((p) => (team === "Everyone" || p.team === team) && match(p));
  const open = (p: Teammate) => { setLast(p); setId(p.id); };
  const reports = people.filter((p) => p.manager === last.id);
  const boss = people.find((p) => p.id === last.manager);
  const card = cn("w-full text-left transition-colors hover:border-foreground/25", ring);
  const small = (p: Teammate) => <button key={p.id} type="button" onClick={() => open(p)} className={cn("-mx-2 flex w-[calc(100%+16px)] items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted", ring)}><Avatar name={p.name} size="sm" /><span className="min-w-0"><span className="block truncate">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{p.role}</span></span></button>;

  /** People who report to someone, and the people below them. */
  function branch(manager?: string, seen: string[] = []): React.ReactNode {
    const list = people.filter((p) => (manager ? p.manager === manager : !people.some((x) => x.id === p.manager)) && !seen.includes(p.id));
    if (!list.length) return null;
    return (
      <ul className={cn("grid gap-2", manager && "ml-5 border-l border-border pl-5 pt-2")}>
        {list.map((p) => (
          <li key={p.id} className="relative">
            {manager && <span aria-hidden className="absolute -left-5 top-6 h-px w-5 bg-border" />}
            <button type="button" onClick={() => open(p)} className={cn(card, "flex max-w-sm items-center gap-3 rounded-[10px] border border-border bg-background p-2.5", !(match(p) && (team === "Everyone" || p.team === team)) && "opacity-40")}><Avatar name={p.name} presence={p.presence} /><span className="min-w-0"><span className="block truncate font-medium">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{p.role}</span></span></button>
            {branch(p.id, [...seen, p.id])}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <AppShell brand={brand} value={view === "chart" || view === "manage" ? view : team} onValueChange={(v) => { if (v === "chart" || v === "manage") setView(v); else { setTeam(v); if (view === "chart" || view === "manage") setView("grid"); } }} user={{ name: me, detail: people.find((p) => p.name === me)?.role ?? "Member" }} className={className}
      groups={[
        { items: [{ id: "Everyone", label: "Everyone", icon: UserMultipleIcon, count: people.length }, { id: "chart", label: "Org chart", icon: HierarchyIcon }, { id: "manage", label: "Members and roles", icon: Settings01Icon }] },
        { label: "Teams", onAdd: () => toast({ title: "New team", description: "Name it and pick who is in." }), items: teams.filter((t) => t !== "Everyone").map((t) => ({ id: t, label: t, icon: UserGroupIcon, count: people.filter((p) => p.team === t).length })) },
      ]}
      widget={<div className="px-2 py-1.5"><p className="flex items-center justify-between text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" />Online now</span><span className="tabular-nums text-foreground"><AnimatedCounter value={people.filter((p) => p.presence === "online").length} /></span></p><PresenceStack people={people.filter((p) => p.presence === "online").map((p) => ({ name: p.name }))} max={6} className="mt-2" /></div>}>
      <Toolbar className="pb-4">
        <h1 className="font-display text-xl font-semibold tracking-tight">{view === "chart" ? "Org chart" : view === "manage" ? "Members and roles" : team}</h1>
        <span className="text-muted-foreground"><AnimatedCounter value={`${shown.length} ${shown.length === 1 ? "person" : "people"}`} /></span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label className="flex h-8 w-48 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40 max-sm:hidden"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, role or city" aria-label="Find a person" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></label>
          {view !== "chart" && view !== "manage" && <Segmented aria-label="View" value={view} onValueChange={setView} options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />}
          <button type="button" onClick={() => setInviting(true)} className={pillPrimary}><HugeiconsIcon icon={UserAdd01Icon} aria-hidden />Invite</button>
        </div>
      </Toolbar>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-border p-4 sm:p-6">
        {view === "manage" ? <TeamMembers members={people.map((p) => ({ id: p.id, name: p.name, email: p.email, role: roles[p.id], seen: p.presence === "online" ? "Online" : p.presence === "away" ? "Away" : "Yesterday" }))} roles={["Owner", "Admin", "Member", "Guest"]} me={people.find((p) => p.name === me)?.id} onRoleChange={(pid, role) => { setRoles({ ...roles, [pid]: role }); toast({ title: "Role changed", description: `${people.find((p) => p.id === pid)?.name} is now ${role}` }); }} onRemove={(pid) => { const before = people; setPeople(people.filter((p) => p.id !== pid)); undoToast({ title: `${before.find((p) => p.id === pid)?.name} removed`, onUndo: () => setPeople(before) }); }} onInvite={() => setInviting(true)} /> : view === "chart" ? branch() : !shown.length ? <p className="py-16 text-center text-muted-foreground">Nobody matches. Try a role or a city.</p> : view === "grid" ? (
          <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(210px,1fr))]">
            {shown.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => open(p)} className={cn(card, "h-full rounded-xl border p-4 hover:shadow-md", id === p.id ? "border-foreground/30 ring-1 ring-foreground/15" : "border-border")}>
                  <Avatar name={p.name} size="lg" presence={p.presence} />
                  <span className="mt-3.5 block truncate text-sm font-medium">{p.name}</span><span className="block truncate text-muted-foreground">{p.role}</span>
                  <span className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground"><span className="truncate">{p.city}</span><span className={cn("shrink-0 tabular-nums", asleep(p.zone) && "opacity-60")}><AnimatedCounter value={time(p.zone)} /></span></span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <DataTable caption="People" rows={shown} rowKey={(p) => p.id} selectionActions={(sel, clear) => <button type="button" onClick={() => { onMessage(sel[0].id); toast({ title: `Message to ${sel.length} ${sel.length === 1 ? "person" : "people"}` }); clear(); }} className={pill}><HugeiconsIcon icon={Mail01Icon} aria-hidden />Message</button>}
            columns={[
              { key: "name", label: "Name", sortValue: (p) => p.name, render: (p) => <button type="button" onClick={() => open(p)} className={cn("flex items-center gap-2.5 rounded text-left font-medium hover:underline", ring)}><Avatar name={p.name} size="sm" presence={p.presence} />{p.name}</button> },
              { key: "role", label: "Role", sortValue: (p) => p.role, render: (p) => <span className="text-muted-foreground">{p.role}</span> },
              { key: "team", label: "Team", sortValue: (p) => p.team, render: (p) => <SoftBadge tone="gray">{p.team}</SoftBadge> },
              { key: "city", label: "City", sortValue: (p) => p.city, render: (p) => p.city },
              { key: "time", label: "Local time", align: "right", render: (p) => <span className={cn("tabular-nums text-muted-foreground", asleep(p.zone) && "opacity-60")}>{time(p.zone)}</span> },
            ]} />
        )}
      </div>
      <Dialog open={inviting} onOpenChange={setInviting}><DialogContent title="Invite people" description={`They join ${brand.name} and show up here.`}><InvitePeople roles={[{ value: "member", label: "Member" }, { value: "admin", label: "Admin", description: "Can invite and remove people." }, { value: "guest", label: "Guest", description: "Sees only what is shared." }]} seatsLeft={8} members={people.map((p) => p.email)} link="https://northwind.app/join/7Fk2q" onInvite={async (emails) => { await new Promise((r) => setTimeout(r, 700)); setInviting(false); toast({ title: `Invite sent to ${emails.length === 1 ? emails[0] : `${emails.length} people`}`, tone: "success" }); }} className="border-0" /></DialogContent></Dialog>
      <SidePanel open={!!id} onClose={() => setId(null)} title={last.name}>
        <div className="overflow-y-auto p-5">
          <h2 className="pr-8 font-display text-lg font-semibold">{last.name}</h2>
          <p className="mb-4 text-muted-foreground">{last.role} · <SoftBadge tone={last.presence === "online" ? "green" : last.presence === "away" ? "amber" : "gray"}>{last.presence === "online" ? "Online" : last.presence === "away" ? "Away" : "Offline"}</SoftBadge></p>
          <div className="flex items-center gap-3"><Avatar name={last.name} size="lg" presence={last.presence} className="size-14" /><div className="text-muted-foreground"><p className="flex items-center gap-1.5"><HugeiconsIcon icon={Location01Icon} aria-hidden className="size-3.5" />{last.city}</p><p className="mt-0.5">{time(last.zone)} there{asleep(last.zone) && ", outside working hours"}</p></div></div>
          {last.about && <p className="mt-5 leading-relaxed">{last.about}</p>}
          <dl className="mt-5 grid gap-2.5 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-3"><dt className="text-muted-foreground">Email</dt><dd className="flex min-w-0 items-center gap-1"><span className="truncate">{last.email}</span><CopyButton value={last.email} /></dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Team</dt><dd>{last.team}</dd></div>
            {last.since && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Here since</dt><dd>{last.since}</dd></div>}
            {last.skills && <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Ask about</dt><dd className="text-right">{last.skills.join(", ")}</dd></div>}
          </dl>
          {boss && <section className="mt-5 border-t border-border pt-4"><h3 className="mb-1 text-xs text-muted-foreground">Reports to</h3>{small(boss)}</section>}
          {reports.length > 0 && <section className="mt-5 border-t border-border pt-4"><h3 className="mb-1 text-xs text-muted-foreground">Leads</h3>{reports.map(small)}</section>}
          <div className="mt-6 flex flex-wrap gap-2"><button type="button" onClick={() => onMessage(last.id)} className={pillPrimary}><HugeiconsIcon icon={Mail01Icon} aria-hidden />Send a message</button><button type="button" onClick={() => toast({ title: `Meeting with ${last.name.split(" ")[0]}`, description: `Proposed at ${time(last.zone)} their time.` })} className={pill}><HugeiconsIcon icon={Clock01Icon} aria-hidden />Find a time</button></div>
        </div>
      </SidePanel>
    </AppShell>
  );
}
