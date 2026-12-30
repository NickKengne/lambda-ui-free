"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowDown01Icon, ArrowUp01Icon, Building03Icon, CallIcon, CheckListIcon, Copy01Icon, Delete02Icon, DollarCircleIcon, Mail01Icon, NoteIcon, PropertyEditIcon, Search01Icon, StarIcon, Task01Icon, UserIcon, UserMultipleIcon, Clock01Icon, UserSwitchIcon, Notification01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { AvatarGroup } from "@/components/lambda/avatar-group";
import { Dialog, DialogContent } from "@/components/lambda/dialog";
import { Input } from "@/components/lambda/input";
import { AppShell, FilterChip, Segmented, SidePanel, SoftBadge, Toolbar, pill, pillPrimary, ring, useKeys, type Tone } from "@/components/lambda/page-kit";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { Select } from "@/components/lambda/select";
import { SelectionToolbar } from "@/components/lambda/selection-toolbar";
import { Switch } from "@/components/lambda/switch";
import { Timeline } from "@/components/lambda/timeline";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export type CrmStatus = "Customer" | "Lead" | "Partner" | "Churned";
export type CrmStage = "Qualified" | "Demo" | "Proposal" | "Negotiation" | "Won";
export interface CrmEvent { id: string; type: "mail" | "call" | "note" | "deal"; text: string; time: string; who?: string }
export interface CrmPerson { id: string; name: string; role: string; email: string; phone: string; company: string; status: CrmStatus; owner: string; /** Days since the last exchange. */ touched: number; favorite?: boolean; timeline: CrmEvent[] }
export interface CrmCompany { name: string; logo: React.ReactNode; domain: string; industry: string; size: string }
export interface CrmDeal { id: string; title: string; company: string; person: string; value: number; stage: CrmStage; close: string }
export interface CrmTask { id: string; title: string; person?: string; /** "Overdue", "Today", "Tomorrow" or a date. */ due: string; done?: boolean }

export interface CrmContactsProps {
  brand: { name: string; logo: React.ReactNode };
  me: { name: string; email: string };
  owners: string[];
  people: CrmPerson[];
  companies: CrmCompany[];
  deals: CrmDeal[];
  tasks: CrmTask[];
  className?: string;
}

const STATUS: Record<CrmStatus, Tone> = { Customer: "green", Lead: "blue", Partner: "gray", Churned: "red" };
const STAGES: CrmStage[] = ["Qualified", "Demo", "Proposal", "Negotiation", "Won"];
const ODDS: Record<CrmStage, number> = { Qualified: 0.1, Demo: 0.25, Proposal: 0.5, Negotiation: 0.75, Won: 1 };
const ICON = { mail: Mail01Icon, call: CallIcon, note: NoteIcon, deal: DollarCircleIcon };
const COLUMNS = ["Company", "Status", "Open pipeline", "Last touch", "Owner"] as const;
type Column = (typeof COLUMNS)[number];
type View = "contacts" | "companies" | "deals" | "tasks" | "mine" | "favorites" | "cold";
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const ago = (d: number) => (d === 0 ? "Today" : d === 1 ? "Yesterday" : d < 7 ? `${d} days ago` : `${Math.round(d / 7)} wk ago`);

/** A full CRM: people, companies, a deal board and tasks, all from the same records. A record opens on the right with its timeline, deals and tasks. */
export function CrmContacts({ brand, me, owners, people: startPeople, companies, deals: startDeals, tasks: startTasks, className }: CrmContactsProps) {
  const [people, setPeople] = React.useState(startPeople);
  const [deals, setDeals] = React.useState(startDeals);
  const [tasks, setTasks] = React.useState(startTasks);
  const [view, setView] = React.useState<View>("contacts");
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<string[]>([]);
  const [owner, setOwner] = React.useState<string[]>([]);
  const [hidden, setHidden] = React.useState<Column[]>([]);
  const [sort, setSort] = React.useState<{ by: "name" | "pipeline" | "touched"; up: boolean }>({ by: "touched", up: true });
  const [picked, setPicked] = React.useState<string[]>([]);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [companyOpen, setCompanyOpen] = React.useState<string | null>(null);
  const [cursor, setCursor] = React.useState(0);
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState({ name: "", email: "", company: companies[0]?.name ?? "", status: "Lead" as CrmStatus });
  const reduced = useReducedMotion();

  const pipeline = (name: string) => deals.filter((d) => d.person === name && d.stage !== "Won").reduce((a, d) => a + d.value, 0);
  const logo = (name: string) => companies.find((c) => c.name === name)?.logo;
  const base = people.filter((p) => (view === "mine" ? p.owner === me.name : view === "favorites" ? p.favorite : view === "cold" ? p.touched >= 14 : true));
  const words = query.trim().toLowerCase();
  const rows = base
    .filter((p) => (!words || `${p.name} ${p.email} ${p.company} ${p.role}`.toLowerCase().includes(words)) && (!status.length || status.includes(p.status)) && (!owner.length || owner.includes(p.owner)))
    .sort((a, b) => { const k = sort.by === "name" ? a.name.localeCompare(b.name) : sort.by === "pipeline" ? pipeline(b.name) - pipeline(a.name) : a.touched - b.touched; return sort.up ? k : -k; });
  const person = people.find((p) => p.id === openId);
  const isList = view === "contacts" || view === "mine" || view === "favorites" || view === "cold";
  const open = deals.filter((d) => d.stage !== "Won");
  const dueCount = tasks.filter((t) => !t.done && (t.due === "Overdue" || t.due === "Today")).length;

  const edit = (ids: string[], patch: Partial<CrmPerson>) => setPeople((all) => all.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p)));
  const log = (id: string, ev: Omit<CrmEvent, "id" | "time">) => setPeople((all) => all.map((p) => (p.id === id ? { ...p, touched: 0, timeline: [{ ...ev, id: `e${Date.now()}`, time: "Just now", who: me.name }, ...p.timeline] } : p)));
  const remove = (ids: string[]) => {
    const before = people;
    setPeople(people.filter((p) => !ids.includes(p.id))); setPicked([]); if (openId && ids.includes(openId)) setOpenId(null);
    undoToast({ title: ids.length === 1 ? `${before.find((p) => p.id === ids[0])?.name} deleted` : `${ids.length} people deleted`, onUndo: () => setPeople(before) });
  };
  const go = (v: View) => { setView(v); setPicked([]); setCursor(0); setCompanyOpen(null); setOpenId(null); };

  useKeys({
    j: () => isList && setCursor((c) => Math.min(rows.length - 1, c + 1)),
    k: () => isList && setCursor((c) => Math.max(0, c - 1)),
    Enter: () => isList && rows[cursor] && setOpenId(rows[cursor].id),
    x: () => { const r = rows[cursor]; if (isList && r) setPicked((s) => (s.includes(r.id) ? s.filter((i) => i !== r.id) : [...s, r.id])); },
    c: () => setAdding(true),
  });

  const create = () => {
    if (!draft.name.trim()) return;
    const p: CrmPerson = { id: `p${Date.now()}`, name: draft.name.trim(), role: "New contact", email: draft.email || `${draft.name.split(" ")[0].toLowerCase()}@${companies.find((c) => c.name === draft.company)?.domain}`, phone: "", company: draft.company, status: draft.status, owner: me.name, touched: 0, timeline: [{ id: "e0", type: "note", text: "Added to the CRM", time: "Just now", who: me.name }] };
    setPeople([p, ...people]); setAdding(false); setDraft({ ...draft, name: "", email: "" }); setOpenId(p.id);
    toast({ title: `${p.name} added`, tone: "success" });
  };
  const copyCsv = () => {
    const csv = ["Name,Email,Company,Status,Owner", ...rows.map((p) => [p.name, p.email, p.company, p.status, p.owner].join(","))].join("\n");
    navigator.clipboard?.writeText(csv).catch(() => {});
    toast({ title: `${rows.length} rows copied`, description: "Paste them in any sheet." });
  };

  const header = (title: string, extra?: React.ReactNode) => (
    <Toolbar>
      <h1 className="mr-auto font-display text-xl font-semibold tracking-tight">{title}</h1>
      {extra}
      <button type="button" onClick={() => setAdding(true)} className={pillPrimary}><HugeiconsIcon icon={Add01Icon} aria-hidden />New contact</button>
    </Toolbar>
  );
  const sortHead = (label: string, by: typeof sort.by, right?: boolean, extra?: string) => (
    <th scope="col" aria-sort={sort.by === by ? (sort.up ? "ascending" : "descending") : undefined} className={cn("h-9 font-normal", right && "text-right", extra)}>
      <button type="button" onClick={() => setSort({ by, up: sort.by === by ? !sort.up : true })} className={cn("inline-flex items-center gap-1 rounded hover:text-foreground", sort.by === by && "text-foreground", ring)}>{label}{sort.by === by && <HugeiconsIcon icon={sort.up ? ArrowDown01Icon : ArrowUp01Icon} aria-hidden className="size-3" />}</button>
    </th>
  );

  return (
    <AppShell brand={brand} workspaces={[{ name: "Personal", logo: <Avatar name={me.name} size="sm" /> }]} value={view} onValueChange={(v) => go(v as View)} user={{ name: me.name, detail: me.email }} className={className}
      groups={[
        { items: [{ id: "contacts", label: "Contacts", icon: UserMultipleIcon, count: people.length }, { id: "companies", label: "Companies", icon: Building03Icon, count: companies.length }, { id: "deals", label: "Deals", icon: DollarCircleIcon, count: open.length }, { id: "tasks", label: "Tasks", icon: CheckListIcon, count: tasks.filter((t) => !t.done).length }] },
        { label: "Saved lists", onAdd: () => toast({ title: "Save this view", description: "Filters and columns are kept with the list." }), items: [{ id: "mine", label: "My contacts", icon: UserIcon, count: people.filter((p) => p.owner === me.name).length }, { id: "favorites", label: "Favorites", icon: StarIcon, count: people.filter((p) => p.favorite).length }, { id: "cold", label: "Going cold", icon: Clock01Icon, count: people.filter((p) => p.touched >= 14).length }] },
      ]}
      widget={
        <button type="button" onClick={() => go("tasks")} className={cn("flex w-full items-center gap-2.5 rounded-xl border border-border bg-background p-2.5 text-left shadow-sm hover:border-foreground/20", ring)}>
          <HugeiconsIcon icon={Notification01Icon} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 leading-tight"><span className="block font-medium">Follow ups</span><span className="block text-xs text-muted-foreground"><AnimatedCounter value={dueCount} /> due today</span></span>
        </button>
      }>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={view} initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="flex min-h-0 flex-1 flex-col">
          {isList && (
            <>
              {header({ contacts: "Contacts", mine: "My contacts", favorites: "Favorites", cold: "Going cold" }[view as "contacts"], <button type="button" onClick={copyCsv} className={pill}><HugeiconsIcon icon={Copy01Icon} aria-hidden />Copy CSV</button>)}
              {view === "cold" && <p className="mx-4 mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-amber-800 sm:mx-6 dark:text-amber-200">No exchange in two weeks or more. A short note now keeps the deal warm.</p>}
              <div className="flex flex-wrap items-center gap-2 px-4 pb-3 pt-4 sm:px-6">
                <label className="flex h-8 w-full items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40 sm:w-56"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search contacts" aria-label="Search contacts" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></label>
                <FilterChip label="Status" options={(Object.keys(STATUS) as CrmStatus[]).map((s) => ({ value: s, label: s }))} value={status} onValueChange={setStatus} />
                <FilterChip label="Owner" icon={UserMultipleIcon} options={owners.map((o) => ({ value: o, label: o, icon: <Avatar name={o} size="xs" /> }))} value={owner} onValueChange={setOwner} />
                {(status.length > 0 || owner.length > 0 || query) && <button type="button" onClick={() => { setStatus([]); setOwner([]); setQuery(""); }} className={cn("h-8 rounded-full px-2 text-muted-foreground hover:text-foreground", ring)}>Reset</button>}
                <Popover>
                  <PopoverTrigger className={cn(pill, "ml-auto")}><HugeiconsIcon icon={PropertyEditIcon} aria-hidden />Properties</PopoverTrigger>
                  <PopoverContent align="end" className="w-56 p-2">
                    <p className="px-1 pb-1 text-xs text-muted-foreground">Shown columns</p>
                    {COLUMNS.map((c) => <label key={c} className="flex h-8 items-center justify-between rounded-md px-1 hover:bg-muted">{c}<Switch checked={!hidden.includes(c)} onCheckedChange={(on) => setHidden(on ? hidden.filter((h) => h !== c) : [...hidden, c])} aria-label={`Show ${c}`} /></label>)}
                  </PopoverContent>
                </Popover>
              </div>
              <div className="min-h-0 flex-1 overflow-auto px-4 sm:px-6">
                <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
                  <thead className="sticky top-0 z-10 bg-background text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="w-9"><input type="checkbox" aria-label="Select all" checked={rows.length > 0 && picked.length === rows.length} onChange={(e) => setPicked(e.target.checked ? rows.map((r) => r.id) : [])} className="size-4 accent-foreground" /></th>
                      {sortHead("Person", "name")}
                      {!hidden.includes("Company") && <th scope="col" className="font-normal">Company</th>}
                      {!hidden.includes("Status") && <th scope="col" className="font-normal">Status</th>}
                      {!hidden.includes("Open pipeline") && sortHead("Open pipeline", "pipeline", true)}
                      {!hidden.includes("Last touch") && sortHead("Last touch", "touched", false, "pl-6")}
                      {!hidden.includes("Owner") && <th scope="col" className="font-normal">Owner</th>}
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {rows.map((p, i) => {
                        const sel = picked.includes(p.id), on = openId === p.id;
                        return (
                          <motion.tr key={p.id} layout={reduced ? false : "position"} exit={{ opacity: 0 }} onClick={() => { setOpenId(p.id); setCursor(i); }} onMouseMove={() => cursor !== i && setCursor(i)} aria-selected={on}
                            className={cn("group h-12 cursor-pointer [&>td]:border-b [&>td]:border-border/70", on ? "bg-foreground/[0.07]" : sel ? "bg-muted/70" : cursor === i ? "bg-muted/50" : "")}>
                            <td onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={`Select ${p.name}`} checked={sel} onChange={() => setPicked(sel ? picked.filter((x) => x !== p.id) : [...picked, p.id])} className={cn("size-4 accent-foreground transition-opacity", !sel && !picked.length && "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")} /></td>
                            <td><span className="flex items-center gap-2.5"><Avatar name={p.name} size="sm" /><span className="font-medium">{p.name}</span>
                              <button type="button" aria-label={p.favorite ? `Unstar ${p.name}` : `Star ${p.name}`} aria-pressed={!!p.favorite} onClick={(e) => { e.stopPropagation(); edit([p.id], { favorite: !p.favorite }); }} className={cn("grid size-6 place-items-center rounded-full transition", p.favorite ? "text-foreground" : "text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100", ring)}>
                                <motion.span key={String(p.favorite)} initial={reduced ? false : { scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 18 }}><HugeiconsIcon icon={StarIcon} aria-hidden className={cn("size-3.5", p.favorite && "[&_path]:fill-current")} /></motion.span>
                              </button></span></td>
                            {!hidden.includes("Company") && <td><button type="button" onClick={(e) => { e.stopPropagation(); setView("companies"); setCompanyOpen(p.company); }} className={cn("flex items-center gap-2 rounded hover:underline", ring)}><span className="grid size-4 place-items-center [&_svg]:size-4">{logo(p.company)}</span>{p.company}</button></td>}
                            {!hidden.includes("Status") && <td><SoftBadge tone={STATUS[p.status]}>{p.status}</SoftBadge></td>}
                            {!hidden.includes("Open pipeline") && <td className="text-right tabular-nums">{pipeline(p.name) ? money(pipeline(p.name)) : <span className="text-muted-foreground">No open deals</span>}</td>}
                            {!hidden.includes("Last touch") && <td className={cn("pl-6", p.touched >= 14 && "text-amber-600 dark:text-amber-400")}>{ago(p.touched)}</td>}
                            {!hidden.includes("Owner") && <td><span className="flex items-center gap-2 text-muted-foreground"><Avatar name={p.owner} size="xs" />{p.owner.split(" ")[0]}</span></td>}
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
                {rows.length === 0 && <p className="py-20 text-center text-muted-foreground">No one matches. Try another filter.</p>}
              </div>
              <footer className="flex shrink-0 items-center justify-between border-t border-border px-4 py-3 text-muted-foreground sm:px-6">
                <span><AnimatedCounter value={rows.length} /> of {base.length} people</span>
                <span>Open pipeline <span className="font-medium text-foreground"><AnimatedCounter value={rows.reduce((a, p) => a + pipeline(p.name), 0)} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} /></span></span>
              </footer>
              <SelectionToolbar count={picked.length} noun={["person", "people"]} onClear={() => setPicked([])} className="bottom-16"
                actions={[
                  { label: "Email", icon: Mail01Icon, onSelect: () => toast({ title: `Draft to ${picked.length} people`, description: "Opens in your mail app." }) },
                  { label: "Assign to me", icon: UserSwitchIcon, onSelect: () => { edit(picked, { owner: me.name }); toast({ title: `${picked.length} assigned to you`, tone: "success" }); setPicked([]); } },
                  { label: "Delete", icon: Delete02Icon, danger: true, onSelect: () => remove(picked) },
                ]} />
            </>
          )}

          {view === "companies" && (
            <>
              {header("Companies")}
              <ul className="grid min-h-0 flex-1 content-start gap-3 overflow-auto p-4 sm:grid-cols-2 sm:px-6 xl:grid-cols-3">
                {companies.map((c) => {
                  const staff = people.filter((p) => p.company === c.name), value = deals.filter((d) => d.company === c.name && d.stage !== "Won").reduce((a, d) => a + d.value, 0);
                  return (
                    <li key={c.name}><button type="button" onClick={() => setCompanyOpen(c.name)} className={cn("block w-full rounded-xl border p-4 text-left transition-shadow hover:shadow-md", companyOpen === c.name ? "border-foreground/30 bg-foreground/[0.04]" : "border-border", ring)}>
                      <span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-border bg-background [&_svg]:size-5">{c.logo}</span><span className="min-w-0"><span className="block truncate font-medium">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.domain} · {c.industry}</span></span></span>
                      <span className="mt-4 flex items-center justify-between"><AvatarGroup people={staff.map((p) => ({ name: p.name }))} max={3} /><span className="text-right"><span className="block text-xs text-muted-foreground">Open pipeline</span><span className="font-medium tabular-nums">{value ? money(value) : "None"}</span></span></span>
                    </button></li>
                  );
                })}
              </ul>
            </>
          )}

          {view === "deals" && (
            <>
              {header("Deals", <span className="text-muted-foreground">Weighted <span className="font-medium text-foreground"><AnimatedCounter value={Math.round(open.reduce((a, d) => a + d.value * ODDS[d.stage], 0))} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} /></span></span>)}
              <DealBoard deals={deals} logo={logo} onMove={(id, stage) => { const d = deals.find((x) => x.id === id)!; if (d.stage === stage) return; setDeals(deals.map((x) => (x.id === id ? { ...x, stage } : x))); const who = people.find((p) => p.name === d.person); if (who) log(who.id, { type: "deal", text: `${d.title} moved to ${stage}` }); toast({ title: `${d.title} → ${stage}`, tone: stage === "Won" ? "success" : undefined, description: stage === "Won" ? `${money(d.value)} closed. Nice work.` : undefined }); }} onOpen={(name) => { const p = people.find((x) => x.name === name); if (p) setOpenId(p.id); }} />
            </>
          )}

          {view === "tasks" && <>{header("Tasks")}<Tasks tasks={tasks} setTasks={setTasks} onOpen={(name) => { const p = people.find((x) => x.name === name); if (p) setOpenId(p.id); }} /></>}
        </motion.div>
      </AnimatePresence>

      <SidePanel open={!!companyOpen && view === "companies"} onClose={() => setCompanyOpen(null)} title="Company">
        {companyOpen && (() => { const c = companies.find((x) => x.name === companyOpen)!; return (
          <div className="overflow-y-auto p-5">
            <span className="grid size-12 place-items-center rounded-xl border border-border [&_svg]:size-6">{c.logo}</span>
            <h2 className="mt-3 font-display text-lg font-semibold">{c.name}</h2>
            <p className="text-muted-foreground">{c.industry} · {c.size} people · {c.domain}</p>
            <h3 className="mb-2 mt-6 text-xs text-muted-foreground">People</h3>
            <ul className="grid gap-1">{people.filter((p) => p.company === c.name).map((p) => <li key={p.id}><button type="button" onClick={() => { setView("contacts"); setOpenId(p.id); setCompanyOpen(null); }} className={cn("flex w-full items-center gap-2.5 rounded-lg p-2 text-left hover:bg-muted", ring)}><Avatar name={p.name} size="sm" /><span className="min-w-0 flex-1"><span className="block font-medium">{p.name}</span><span className="block text-xs text-muted-foreground">{p.role}</span></span><SoftBadge tone={STATUS[p.status]}>{p.status}</SoftBadge></button></li>)}</ul>
            <h3 className="mb-2 mt-6 text-xs text-muted-foreground">Deals</h3>
            <ul className="grid gap-2">{deals.filter((d) => d.company === c.name).map((d) => <li key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3"><span><span className="block font-medium">{d.title}</span><span className="text-xs text-muted-foreground">Closes {d.close}</span></span><span className="text-right"><span className="block tabular-nums">{money(d.value)}</span><SoftBadge tone={d.stage === "Won" ? "green" : "blue"}>{d.stage}</SoftBadge></span></li>)}</ul>
          </div>
        ); })()}
      </SidePanel>

      <SidePanel open={!!person && view !== "companies"} onClose={() => setOpenId(null)} title="Contact" width={420}>
        {person && <Record key={person.id} person={person} owners={owners} logo={logo(person.company)} deals={deals.filter((d) => d.person === person.name)} tasks={tasks.filter((t) => t.person === person.name)}
          onEdit={(patch) => edit([person.id], patch)} onLog={(ev) => log(person.id, ev)} onDelete={() => remove([person.id])}
          onTask={(title) => setTasks([{ id: `t${Date.now()}`, title, person: person.name, due: "Tomorrow" }, ...tasks])} onToggleTask={(id) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))} />}
      </SidePanel>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent title="New contact" footer={<button type="button" onClick={create} disabled={!draft.name.trim()} className={pillPrimary}>Add contact</button>}>
          <div className="grid gap-3">
            <Input aria-label="Full name" placeholder="Full name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && create()} autoFocus />
            <Input aria-label="Email" placeholder="Email (optional)" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <Select aria-label="Company" value={draft.company} onValueChange={(v) => setDraft({ ...draft, company: v })} options={companies.map((c) => ({ value: c.name, label: c.name }))} />
              <Select aria-label="Status" value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as CrmStatus })} options={(Object.keys(STATUS) as CrmStatus[]).map((s) => ({ value: s, label: s }))} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Record({ person, owners, logo, deals, tasks, onEdit, onLog, onDelete, onTask, onToggleTask }: { person: CrmPerson; owners: string[]; logo: React.ReactNode; deals: CrmDeal[]; tasks: CrmTask[]; onEdit: (p: Partial<CrmPerson>) => void; onLog: (e: Omit<CrmEvent, "id" | "time">) => void; onDelete: () => void; onTask: (title: string) => void; onToggleTask: (id: string) => void }) {
  const [tab, setTab] = React.useState("activity");
  const [note, setNote] = React.useState("");
  const [task, setTask] = React.useState("");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-border p-5 pr-12">
        <div className="flex items-center gap-3"><Avatar name={person.name} size="lg" /><div className="min-w-0"><h2 className="truncate font-display text-lg font-semibold">{person.name}</h2><p className="flex items-center gap-1.5 truncate text-muted-foreground">{person.role} at <span className="grid size-3.5 place-items-center [&_svg]:size-3.5">{logo}</span>{person.company}</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => { onLog({ type: "mail", text: `Sent a follow up to ${person.email}` }); toast({ title: "Email sent", description: person.email, tone: "success" }); }} className={pill}><HugeiconsIcon icon={Mail01Icon} aria-hidden />Email</button>
          <button type="button" onClick={() => { onLog({ type: "call", text: "Called, 12 minutes" }); toast({ title: `Call logged with ${person.name.split(" ")[0]}` }); }} className={pill}><HugeiconsIcon icon={CallIcon} aria-hidden />Log call</button>
          <button type="button" onClick={onDelete} aria-label={`Delete ${person.name}`} className={cn(pill, "ml-auto hover:text-red-600")}><HugeiconsIcon icon={Delete02Icon} aria-hidden /></button>
        </div>
        <dl className="mt-5 grid grid-cols-[96px_1fr] items-center gap-y-2">
          <dt className="text-muted-foreground">Email</dt><dd className="truncate">{person.email}</dd>
          <dt className="text-muted-foreground">Phone</dt><dd>{person.phone || "None"}</dd>
          <dt className="text-muted-foreground">Status</dt><dd><Select aria-label="Status" value={person.status} onValueChange={(v) => { onEdit({ status: v as CrmStatus }); onLog({ type: "note", text: `Status changed to ${v}` }); }} options={(Object.keys(STATUS) as CrmStatus[]).map((s) => ({ value: s, label: s }))} className="h-8 w-40" /></dd>
          <dt className="text-muted-foreground">Owner</dt><dd><Select aria-label="Owner" value={person.owner} onValueChange={(v) => onEdit({ owner: v })} options={owners.map((o) => ({ value: o, label: o }))} className="h-8 w-40" /></dd>
        </dl>
      </div>
      <div className="px-5 pt-4"><Segmented aria-label="Record" value={tab} onValueChange={setTab} options={[{ value: "activity", label: "Activity", count: person.timeline.length }, { value: "deals", label: "Deals", count: deals.length }, { value: "tasks", label: "Tasks", count: tasks.filter((t) => !t.done).length }]} /></div>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {tab === "activity" && (
          <>
            <form onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; onLog({ type: "note", text: note.trim() }); setNote(""); }} className="mb-5 flex items-center gap-2 rounded-full border border-border pl-3 focus-within:ring-2 focus-within:ring-ring/40">
              <HugeiconsIcon icon={NoteIcon} aria-hidden className="size-4 text-muted-foreground" /><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="Add a note" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" />
              <button type="submit" disabled={!note.trim()} className={cn(pillPrimary, "mr-0.5 h-8")}>Save</button>
            </form>
            <Timeline events={person.timeline.map((e) => ({ id: e.id, icon: <HugeiconsIcon icon={ICON[e.type]} aria-hidden className="size-3.5" />, content: <span>{e.text}{e.who && <span className="text-muted-foreground"> · {e.who.split(" ")[0]}</span>}</span>, time: e.time }))} />
          </>
        )}
        {tab === "deals" && (deals.length ? <ul className="grid gap-2">{deals.map((d) => <li key={d.id} className="rounded-xl border border-border p-3"><div className="flex items-center justify-between"><span className="font-medium">{d.title}</span><span className="tabular-nums">{money(d.value)}</span></div><div className="mt-2 flex items-center gap-1">{STAGES.map((s, i) => <span key={s} title={s} className={cn("h-1.5 flex-1 rounded-full", i <= STAGES.indexOf(d.stage) ? (d.stage === "Won" ? "bg-emerald-500" : "bg-foreground") : "bg-muted")} />)}</div><p className="mt-1.5 text-xs text-muted-foreground">{d.stage} · closes {d.close}</p></li>)}</ul> : <p className="py-10 text-center text-muted-foreground">No deals yet.</p>)}
        {tab === "tasks" && (
          <>
            <form onSubmit={(e) => { e.preventDefault(); if (!task.trim()) return; onTask(task.trim()); setTask(""); }} className="mb-3"><input value={task} onChange={(e) => setTask(e.target.value)} placeholder="New task, press Enter" aria-label="New task" className="h-9 w-full rounded-full border border-border bg-transparent px-3 text-base outline-none focus:ring-2 focus:ring-ring/40 md:text-[13px]" /></form>
            <ul className="grid gap-1">{tasks.map((t) => <li key={t.id}><label className="flex cursor-pointer items-center gap-2.5 rounded-lg p-2 hover:bg-muted"><input type="checkbox" checked={!!t.done} onChange={() => onToggleTask(t.id)} className="size-4 accent-foreground" /><span className={cn("flex-1", t.done && "text-muted-foreground line-through")}>{t.title}</span><span className={cn("text-xs", t.due === "Overdue" ? "text-red-600" : "text-muted-foreground")}>{t.due}</span></label></li>)}</ul>
          </>
        )}
      </div>
    </div>
  );
}

function DealBoard({ deals, logo, onMove, onOpen }: { deals: CrmDeal[]; logo: (c: string) => React.ReactNode; onMove: (id: string, stage: CrmStage) => void; onOpen: (person: string) => void }) {
  const [drag, setDrag] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<CrmStage | null>(null);
  return (
    <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto p-4 sm:px-6">
      {STAGES.map((s) => {
        const list = deals.filter((d) => d.stage === s), total = list.reduce((a, d) => a + d.value, 0);
        return (
          <section key={s} aria-label={s} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver(null)} onDrop={() => { if (drag) onMove(drag, s); setDrag(null); setOver(null); }}
            className={cn("flex w-[260px] shrink-0 flex-col rounded-2xl p-2 transition-colors", over === s ? "bg-foreground/[.06] ring-1 ring-foreground/15" : "bg-muted/60")}>
            <header className="flex items-center justify-between px-1.5 pb-2 pt-1"><span className="flex items-center gap-2 font-medium"><span className={cn("size-2 rounded-full", s === "Won" ? "bg-emerald-500" : "bg-foreground")} style={{ opacity: s === "Won" ? 1 : 0.35 + STAGES.indexOf(s) * 0.18 }} />{s}<span className="text-xs font-normal text-muted-foreground">{list.length}</span></span><span className="text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={total} format={{ style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }} /></span></header>
            <ul className="grid gap-2 overflow-y-auto">
              {list.map((d) => (
                <motion.li key={d.id} layoutId={d.id} draggable onDragStart={() => setDrag(d.id)} onDragEnd={() => setDrag(null)} className={cn("cursor-grab rounded-xl border border-border bg-background p-3 shadow-sm active:cursor-grabbing", drag === d.id && "opacity-50")}>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="grid size-4 place-items-center [&_svg]:size-4">{logo(d.company)}</span>{d.company}</span>
                  <p className="mt-1.5 font-medium leading-snug">{d.title}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <button type="button" onClick={() => onOpen(d.person)} className={cn("flex items-center gap-1.5 rounded-full text-xs text-muted-foreground hover:text-foreground", ring)}><Avatar name={d.person} size="xs" />{d.person.split(" ")[0]}</button>
                    <span className="font-medium tabular-nums">{money(d.value)}</span>
                  </div>
                  <Select aria-label={`Move ${d.title}`} value={d.stage} onValueChange={(v) => onMove(d.id, v as CrmStage)} options={STAGES.map((x) => ({ value: x, label: x }))} className="mt-2 h-7 text-xs md:hidden" />
                </motion.li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Tasks({ tasks, setTasks, onOpen }: { tasks: CrmTask[]; setTasks: (t: CrmTask[]) => void; onOpen: (person: string) => void }) {
  const [text, setText] = React.useState("");
  const groups: [string, CrmTask[]][] = [["Overdue", tasks.filter((t) => !t.done && t.due === "Overdue")], ["Today", tasks.filter((t) => !t.done && t.due === "Today")], ["Upcoming", tasks.filter((t) => !t.done && t.due !== "Overdue" && t.due !== "Today")], ["Done", tasks.filter((t) => t.done)]];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4 sm:px-6">
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; setTasks([{ id: `t${Date.now()}`, title: text.trim(), due: "Today" }, ...tasks]); setText(""); }} className="flex max-w-xl items-center gap-2 rounded-full border border-border pl-3 focus-within:ring-2 focus-within:ring-ring/40">
        <HugeiconsIcon icon={Task01Icon} aria-hidden className="size-4 text-muted-foreground" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task for today" aria-label="Add a task" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /><button type="submit" disabled={!text.trim()} className={cn(pillPrimary, "mr-0.5")}>Add</button>
      </form>
      {groups.map(([name, list]) => list.length > 0 && (
        <section key={name} className="mt-6 max-w-3xl">
          <h2 className={cn("mb-1 flex items-center gap-2 text-xs font-medium", name === "Overdue" ? "text-red-600" : "text-muted-foreground")}>{name}<span className="tabular-nums">{list.length}</span></h2>
          <ul className="divide-y divide-border rounded-xl border border-border">
            <AnimatePresence initial={false}>
              {list.map((t) => (
                <motion.li key={t.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3 px-3 py-2.5">
                  <input type="checkbox" aria-label={`Done: ${t.title}`} checked={!!t.done} onChange={() => setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="size-4 accent-foreground" />
                  <span className={cn("min-w-0 flex-1 truncate", t.done && "text-muted-foreground line-through")}>{t.title}</span>
                  {t.person && <button type="button" onClick={() => onOpen(t.person!)} className={cn("hidden items-center gap-1.5 rounded-full border border-border py-0.5 pl-0.5 pr-2 text-xs hover:bg-muted sm:flex", ring)}><Avatar name={t.person} size="xs" />{t.person}</button>}
                  <span className={cn("w-16 text-right text-xs", t.due === "Overdue" && !t.done ? "text-red-600" : "text-muted-foreground")}>{t.due}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  );
}
