"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowDown01Icon, ArrowDownRight01Icon, ArrowUpRight01Icon, Calendar03Icon, ComputerIcon, Download01Icon, DashboardSquare01Icon, FilterHorizontalIcon, Link01Icon, Location01Icon, File01Icon, Target02Icon, Bookmark01Icon, Globe02Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Dialog, DialogContent } from "@/components/lambda/dialog";
import { DonutChart } from "@/components/lambda/donut-chart";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { Input } from "@/components/lambda/input";
import { AppShell, FilterChip, Segmented, SidePanel, Toolbar, pill, pillPrimary, ring, write } from "@/components/lambda/page-kit";
import { Select } from "@/components/lambda/select";
import { Switch } from "@/components/lambda/switch";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export type MetricKey = "visitors" | "views" | "signups" | "bounce" | "duration";
export interface MetricsRow { id: string; label: string; icon?: React.ReactNode; value: number; change: number }
export interface MetricsCountry extends MetricsRow { flag: string }
export interface MetricsGoal { id: string; name: string; kind: "Page" | "Event"; target: string; conversions: number; change: number }
export interface MetricsView { id: string; name: string; icon?: React.ReactNode; range: number; source?: string; country?: string; page?: string }

export interface MetricsDashboardProps {
  brand: { name: string; logo: React.ReactNode };
  user: { name: string; email: string };
  /** Written "2026-12-21", oldest first. Give twice the longest range so there is a period to compare to. */
  days: string[];
  /** One value per day for each metric. Bounce is a percent, duration is seconds. */
  series: Record<MetricKey, number[]>;
  pages: MetricsRow[];
  entries: MetricsRow[];
  referrers: MetricsRow[];
  campaigns: MetricsRow[];
  countries: MetricsCountry[];
  devices: { id: string; label: string; value: number }[];
  browsers: MetricsRow[];
  systems: MetricsRow[];
  goals: MetricsGoal[];
  views: MetricsView[];
  /** People on the site right now. */
  live: number;
  className?: string;
}

const METRICS: { key: MetricKey; label: string; kind: "sum" | "avg" | "pct" | "time"; good: "up" | "down" }[] = [
  { key: "visitors", label: "Visitors", kind: "sum", good: "up" },
  { key: "views", label: "Page views", kind: "sum", good: "up" },
  { key: "signups", label: "Signups", kind: "sum", good: "up" },
  { key: "bounce", label: "Bounce rate", kind: "pct", good: "down" },
  { key: "duration", label: "Visit duration", kind: "time", good: "up" },
];
const RANGES = [7, 30, 90];
const clock = (s: number) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`;
const show = (kind: string, n: number) => (kind === "pct" ? `${n.toFixed(1)}%` : kind === "time" ? clock(n) : Math.round(n).toLocaleString("en-US"));
const reduce = (kind: string, v: number[]) => (kind === "sum" ? v.reduce((a, b) => a + b, 0) : v.reduce((a, b) => a + b, 0) / Math.max(1, v.length));
type View = "overview" | "sources" | "locations" | "goals" | "pages" | "devices" | string;

/** Product analytics on the app shell: sites, saved views, a date range and filters, KPI tabs over a chart you drag to zoom, breakdowns, goals, and a detail panel for any row. */
export function MetricsDashboard({ brand, user, days, series, pages, entries, referrers, campaigns, countries, devices, browsers, systems, goals: startGoals, views: startViews, live, className }: MetricsDashboardProps) {
  const [view, setView] = React.useState<View>("overview");
  const [range, setRange] = React.useState(30);
  const [metric, setMetric] = React.useState<MetricKey>("visitors");
  const [compare, setCompare] = React.useState(false);
  const [source, setSource] = React.useState<string[]>([]);
  const [country, setCountry] = React.useState<string[]>([]);
  const [device, setDevice] = React.useState<string[]>([]);
  const [detail, setDetail] = React.useState<{ kind: string; row: MetricsRow } | null>(null);
  const [goals, setGoals] = React.useState(startGoals);
  const [views, setViews] = React.useState(startViews);
  const [adding, setAdding] = React.useState(false);
  const [goalDraft, setGoalDraft] = React.useState({ name: "", kind: "Page", target: "" });
  const [now, setNow] = React.useState(live);
  const [beats, setBeats] = React.useState(() => Array.from({ length: 24 }, (_, i) => Math.round(live * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7))))));
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => { setNow((n) => Math.max(1, n + Math.round((Math.random() - 0.45) * 6))); setBeats((b) => [...b.slice(1), Math.round(live * (0.7 + Math.random() * 0.4))]); }, 2200);
    return () => clearInterval(t);
  }, [live, reduced]);

  const share = (rows: { id: string; value: number }[], picked: string[]) => (picked.length ? rows.filter((r) => picked.includes(r.id)).reduce((a, r) => a + r.value, 0) / Math.max(1, rows.reduce((a, r) => a + r.value, 0)) : 1);
  const factor = share(referrers, source) * share(countries, country) * share(devices, device);
  const scaled = (k: MetricKey) => series[k].map((v) => (k === "bounce" || k === "duration" ? v : v * factor));
  const cur = (k: MetricKey) => scaled(k).slice(-range), prev = (k: MetricKey) => scaled(k).slice(-range * 2, -range);
  const m = METRICS.find((x) => x.key === metric)!;
  const shownDays = days.slice(-range);
  const scale = (rows: MetricsRow[], picked?: string[]) => rows.filter((r) => !picked?.length || picked.includes(r.id)).map((r) => ({ ...r, value: Math.round(r.value * factor * (range / 30) / (picked?.length ? share(rows, picked) : 1)) }));
  const filters = source.length + country.length + device.length;
  const savedView = views.find((v) => v.id === view);
  const cities: MetricsRow[] = [["sf", "San Francisco", 0.21], ["nyc", "New York", 0.18], ["berlin", "Berlin", 0.12], ["london", "London", 0.11], ["paris", "Paris", 0.07], ["bengaluru", "Bengaluru", 0.06], ["zurich", "Zurich", 0.04], ["sao", "São Paulo", 0.04], ["tokyo", "Tokyo", 0.03], ["vienna", "Vienna", 0.02]].map(([id, label, part], i) => ({ id: id as string, label: label as string, value: Math.round(countries.reduce((a, c) => a + c.value, 0) * (part as number)), change: [12, 9, 24, 7, 15, 33, 29, 11, 4, 18][i] }));

  const go = (v: View) => {
    const saved = views.find((x) => x.id === v);
    if (saved) { setRange(saved.range); setSource(saved.source ? [saved.source] : []); setCountry(saved.country ? [saved.country] : []); setDevice([]); }
    setView(v); setDetail(null);
  };
  const exportCsv = () => {
    const csv = ["date," + METRICS.map((x) => x.key).join(","), ...shownDays.map((d, i) => [d, ...METRICS.map((x) => Math.round(cur(x.key)[i]))].join(","))].join("\n");
    navigator.clipboard?.writeText(csv).catch(() => {});
    toast({ title: "Export ready", description: `${range} days of ${METRICS.length} metrics copied as CSV.`, tone: "success" });
  };
  const saveView = () => {
    const name = source[0] ?? country[0] ? `${source[0] ?? countries.find((c) => c.id === country[0])?.label} visitors` : `Last ${range} days`;
    const v: MetricsView = { id: `v${Date.now()}`, name, range, source: source[0], country: country[0] };
    setViews([...views, v]); toast({ title: "View saved", description: name, tone: "success" });
  };

  const filterBar = (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger className={pill}><HugeiconsIcon icon={Calendar03Icon} aria-hidden />Last {range} days<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden /></DropdownMenuTrigger>
        <DropdownMenuContent align="start">{RANGES.map((r) => <DropdownMenuItem key={r} onSelect={() => setRange(r)}>Last {r} days</DropdownMenuItem>)}</DropdownMenuContent>
      </DropdownMenu>
      <FilterChip label="Source" icon={Link01Icon} options={referrers.map((r) => ({ value: r.id, label: r.label, icon: r.icon }))} value={source} onValueChange={setSource} />
      <FilterChip label="Country" icon={Location01Icon} options={countries.map((c) => ({ value: c.id, label: c.label, icon: <span aria-hidden>{c.flag}</span> }))} value={country} onValueChange={setCountry} />
      <FilterChip label="Device" icon={ComputerIcon} options={devices.map((d) => ({ value: d.id, label: d.label }))} value={device} onValueChange={setDevice} />
      {filters > 0 && <button type="button" onClick={saveView} className={cn(pill, "border-dashed")}><HugeiconsIcon icon={Bookmark01Icon} aria-hidden />Save view</button>}
      <span className="ml-auto hidden text-muted-foreground xl:block">{write(shownDays[0])} to {write(shownDays[shownDays.length - 1])}</span>
      <button type="button" onClick={exportCsv} className={cn(pill, "max-xl:ml-auto")}><HugeiconsIcon icon={Download01Icon} aria-hidden />Export</button>
    </div>
  );

  const open = (kind: string) => (row: MetricsRow) => setDetail({ kind, row });

  return (
    <AppShell brand={brand} workspaces={[{ name: "docs.halden.io", logo: <span className="grid size-5 place-items-center rounded bg-emerald-600 text-[10px] font-bold text-white">D</span> }]} value={view} onValueChange={go} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "overview", label: "Overview", icon: DashboardSquare01Icon }] },
        { label: "Growth", items: [{ id: "sources", label: "Sources", icon: Link01Icon }, { id: "locations", label: "Locations", icon: Location01Icon }, { id: "goals", label: "Goals", icon: Target02Icon, count: goals.length }] },
        { label: "Product", items: [{ id: "pages", label: "Pages", icon: File01Icon }, { id: "devices", label: "Devices", icon: SmartPhone01Icon }] },
        { label: "Saved views", onAdd: saveView, items: views.map((v) => ({ id: v.id, label: v.name, logo: v.icon, icon: Bookmark01Icon, hint: `${v.range}d` })) },
      ]}
      widget={
        <div className="rounded-xl p-2">
          <p className="flex items-center gap-2 text-[13px]"><span className="relative flex size-2"><span className="absolute inset-0 animate-ping rounded-full bg-foreground/40 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-foreground" /></span>Online now<span className="ml-auto font-medium tabular-nums"><AnimatedCounter value={now} /></span></p>
          <div aria-hidden className="mt-2 flex h-6 items-end gap-[3px]">{beats.map((b, i) => <motion.span key={i} layout className={cn("flex-1 rounded-[2px]", i === beats.length - 1 ? "bg-foreground" : "bg-foreground/20")} style={{ height: `${Math.max(12, (b / (live * 1.2)) * 100)}%` }} />)}</div>
        </div>
      }>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={savedView ? "overview" : view} initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            {(view === "overview" || savedView) && (
              <>
                <Toolbar className="items-start">{savedView && <h1 className="mr-2 flex h-8 items-center gap-2 font-display text-lg font-semibold"><HugeiconsIcon icon={Bookmark01Icon} aria-hidden className="size-4 text-foreground" />{savedView.name}</h1>}<div className="min-w-0 flex-1">{filterBar}</div></Toolbar>
                <div className="grid gap-5 p-4 sm:p-6 [&>*]:min-w-0">
                  <div role="tablist" aria-label="Metric" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                    {METRICS.map((x) => {
                      const a = reduce(x.kind, cur(x.key)), b = reduce(x.kind, prev(x.key)), change = x.kind === "pct" ? a - b : ((a - b) / Math.max(1, b)) * 100, good = (change >= 0) === (x.good === "up"), on = metric === x.key;
                      return (
                        <button key={x.key} type="button" role="tab" aria-selected={on} onClick={() => setMetric(x.key)} className={cn("rounded-xl border p-3.5 text-left transition-colors", on ? "border-foreground/30 bg-foreground/[0.06] ring-1 ring-foreground/15" : "border-border hover:bg-muted/50", ring)}>
                          <span className={cn("block", on ? "text-foreground" : "text-muted-foreground")}>{x.label}</span>
                          <span className="mt-1 block font-display text-2xl tabular-nums tracking-tight"><AnimatedCounter value={show(x.kind, a)} /></span>
                          <span className={cn("mt-0.5 flex items-center gap-0.5 text-xs tabular-nums", good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}><HugeiconsIcon icon={change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" />{Math.abs(change).toFixed(1)}{x.kind === "pct" ? " pts" : "%"}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between"><span className="text-muted-foreground">Previous period <span className="font-medium text-foreground tabular-nums">{show(m.kind, reduce(m.kind, prev(metric)))}</span></span><label className="flex items-center gap-2">Compare<Switch checked={compare} onCheckedChange={setCompare} aria-label="Compare with the previous period" /></label></div>
                  <ZoomArea key={metric + range} days={shownDays} values={cur(metric)} before={compare ? prev(metric) : undefined} label={m.label} format={(n) => show(m.kind, n)} />
                  <div className="grid gap-4 lg:grid-cols-2">
                    <Breakdown title="Pages" tabs={[{ id: "top", label: "Top pages", column: "Page", rows: scale(pages) }, { id: "entry", label: "Entry pages", column: "Page", rows: scale(entries) }]} unit="Visitors" onOpen={open("Page")} icon={<HugeiconsIcon icon={File01Icon} aria-hidden className="size-3.5 text-muted-foreground" />} />
                    <Breakdown title="Sources" tabs={[{ id: "ref", label: "Referrers", column: "Source", rows: scale(referrers, source) }, { id: "camp", label: "Campaigns", column: "Campaign", rows: scale(campaigns) }]} unit="Visitors" onOpen={open("Source")} />
                  </div>
                </div>
              </>
            )}
            {view === "sources" && (
              <>
                <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Sources</h1></Toolbar>
                <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[1fr_320px]">
                  <Breakdown title="All sources" limit={12} tabs={[{ id: "ref", label: "Referrers", column: "Source", rows: scale(referrers) }, { id: "camp", label: "Campaigns", column: "Campaign", rows: scale(campaigns) }]} unit="Visitors" onOpen={open("Source")} />
                  <section className="rounded-xl border border-border p-4"><DonutChart title="Channels" unit="visitors" data={[{ label: "Search", value: 41 }, { label: "Direct", value: 27 }, { label: "Social", value: 18 }, { label: "Referral", value: 14 }]} format={(n) => `${n}%`} /></section>
                </div>
              </>
            )}
            {view === "locations" && (
              <>
                <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Locations</h1></Toolbar>
                <div className="grid items-start gap-4 p-4 sm:p-6 lg:grid-cols-[1fr_360px]">
                  <Breakdown title="Visitors by place" limit={12} tabs={[{ id: "c", label: "Countries", column: "Country", rows: scale(countries).map((c) => ({ ...c, label: `${(c as MetricsCountry).flag} ${c.label}` })) }, { id: "city", label: "Cities", column: "City", rows: scale(cities) }]} unit="Visitors" onOpen={open("Place")} />
                  <section className="grid content-start gap-4 rounded-xl border border-border p-4"><DonutChart title="Share by country" unit="visitors" data={[...countries.slice(0, 4).map((c) => ({ label: `${c.flag} ${c.label}`, value: c.value })), { label: "Other", value: countries.slice(4).reduce((a, c) => a + c.value, 0) }]} /><dl className="grid w-full grid-cols-3 gap-2 text-center">{[["Countries", countries.length + 41], ["Cities", 318], ["Top share", `${Math.round((countries[0].value / countries.reduce((a, c) => a + c.value, 0)) * 100)}%`]].map(([l, v]) => <div key={l as string} className="rounded-lg bg-muted/60 p-2"><dt className="text-xs text-muted-foreground">{l}</dt><dd className="font-display text-lg tabular-nums"><AnimatedCounter value={v as number} /></dd></div>)}</dl></section>
                </div>
              </>
            )}
            {view === "goals" && (
              <>
                <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Goals</h1><button type="button" onClick={() => setAdding(true)} className={pillPrimary}><HugeiconsIcon icon={Add01Icon} aria-hidden />New goal</button></Toolbar>
                <ul className="grid gap-3 p-4 sm:p-6 md:grid-cols-2">
                  <AnimatePresence initial={false}>
                    {goals.map((g) => { const visitors = reduce("sum", cur("visitors")), rate = (g.conversions * factor * (range / 30)) / Math.max(1, visitors) * 100; return (
                      <motion.li key={g.id} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="rounded-xl border border-border p-4">
                        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium">{g.name}</p><p className="truncate text-xs text-muted-foreground">{g.kind} · {g.target}</p></div><span className={cn("flex items-center text-xs tabular-nums", g.change >= 0 ? "text-emerald-600" : "text-red-600")}><HugeiconsIcon icon={g.change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" />{Math.abs(g.change)}%</span></div>
                        <div className="mt-4 flex items-end justify-between"><span className="font-display text-2xl tabular-nums"><AnimatedCounter value={Math.round(g.conversions * factor * (range / 30))} /></span><span className="text-muted-foreground"><AnimatedCounter value={`${rate.toFixed(2)}%`} /> conversion</span></div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><motion.div className="h-full rounded-full bg-foreground" initial={{ width: 0 }} animate={{ width: `${Math.min(100, rate * 12)}%` }} transition={{ duration: 0.6 }} /></div>
                      </motion.li>
                    ); })}
                  </AnimatePresence>
                </ul>
              </>
            )}
            {view === "pages" && (
              <>
                <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Pages</h1>{filterBar}</Toolbar>
                <div className="p-4 sm:p-6"><PageTable rows={scale(pages)} onOpen={open("Page")} /></div>
              </>
            )}
            {view === "devices" && (
              <>
                <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Devices</h1></Toolbar>
                <div className="grid items-start gap-4 p-4 sm:p-6 lg:grid-cols-3">
                  <section className="rounded-xl border border-border p-4"><DonutChart title="Device type" unit="visitors" data={devices.map((d) => ({ label: d.label, value: d.value }))} /></section>
                  <Breakdown title="Browsers" tabs={[{ id: "b", label: "Browsers", column: "Browser", rows: scale(browsers) }]} unit="Visitors" onOpen={open("Browser")} />
                  <Breakdown title="Systems" tabs={[{ id: "s", label: "Systems", column: "System", rows: scale(systems) }]} unit="Visitors" onOpen={open("System")} />
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <SidePanel open={!!detail} onClose={() => setDetail(null)} title={detail ? `${detail.kind} details` : "Details"}>
        {detail && (
          <div className="overflow-y-auto p-5">
            <p className="text-xs text-muted-foreground">{detail.kind}</p>
            <h2 className="mt-1 flex items-center gap-2 pr-8 font-display text-lg font-semibold">{detail.row.icon}<span className="truncate">{detail.row.label}</span></h2>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border p-3"><dt className="text-xs text-muted-foreground">Visitors</dt><dd className="mt-1 font-display text-xl tabular-nums"><AnimatedCounter value={detail.row.value} /></dd></div>
              <div className="rounded-xl border border-border p-3"><dt className="text-xs text-muted-foreground">Change</dt><dd className={cn("mt-1 font-display text-xl tabular-nums", detail.row.change >= 0 ? "text-emerald-600" : "text-red-600")}>{detail.row.change >= 0 ? "+" : ""}{detail.row.change}%</dd></div>
              <div className="rounded-xl border border-border p-3"><dt className="text-xs text-muted-foreground">Bounce rate</dt><dd className="mt-1 font-display text-xl tabular-nums">{(34 + (detail.row.value % 17)).toFixed(1)}%</dd></div>
              <div className="rounded-xl border border-border p-3"><dt className="text-xs text-muted-foreground">Avg. time</dt><dd className="mt-1 font-display text-xl tabular-nums">{clock(60 + (detail.row.value % 140))}</dd></div>
            </dl>
            <h3 className="mb-2 mt-6 text-xs text-muted-foreground">Last {range} days</h3>
            <ZoomArea days={shownDays} values={cur("visitors").map((v, i) => (v * detail.row.value) / Math.max(1, reduce("sum", cur("visitors"))) * (0.85 + 0.3 * Math.abs(Math.sin(i + detail.row.value))))} label="Visitors" format={(n) => Math.round(n).toLocaleString("en-US")} height={150} />
            {detail.kind === "Source" && <button type="button" onClick={() => { setSource([detail.row.id]); setView("overview"); setDetail(null); toast({ title: `Filtered by ${detail.row.label}` }); }} className={cn(pillPrimary, "mt-5")}><HugeiconsIcon icon={FilterHorizontalIcon} aria-hidden />Filter by this source</button>}
          </div>
        )}
      </SidePanel>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent title="New goal" description="Count a visit to a page or an event your app sends." footer={<button type="button" disabled={!goalDraft.name.trim() || !goalDraft.target.trim()} onClick={() => { setGoals([...goals, { id: `g${Date.now()}`, name: goalDraft.name.trim(), kind: goalDraft.kind as "Page", target: goalDraft.target.trim(), conversions: 120 + Math.round(Math.random() * 400), change: Math.round(Math.random() * 30) - 5 }]); setAdding(false); setGoalDraft({ name: "", kind: "Page", target: "" }); toast({ title: "Goal created", tone: "success" }); }} className={pillPrimary}>Create goal</button>}>
          <div className="grid gap-3">
            <Input aria-label="Goal name" placeholder="Goal name, for example Started checkout" value={goalDraft.name} onChange={(e) => setGoalDraft({ ...goalDraft, name: e.target.value })} autoFocus />
            <div className="grid grid-cols-[120px_1fr] gap-2"><Select aria-label="Goal type" value={goalDraft.kind} onValueChange={(v) => setGoalDraft({ ...goalDraft, kind: v })} options={[{ value: "Page", label: "Page" }, { value: "Event", label: "Event" }]} /><Input aria-label="Target" placeholder={goalDraft.kind === "Page" ? "/checkout" : "checkout_started"} value={goalDraft.target} onChange={(e) => setGoalDraft({ ...goalDraft, target: e.target.value })} /></div>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Breakdown({ title, tabs, unit, onOpen, icon, limit = 5 }: { title: string; tabs: { id: string; label: string; column: string; rows: MetricsRow[] }[]; unit: string; onOpen: (r: MetricsRow) => void; icon?: React.ReactNode; limit?: number }) {
  const [tab, setTab] = React.useState(tabs[0].id);
  const [all, setAll] = React.useState(false);
  const rows = [...(tabs.find((t) => t.id === tab) ?? tabs[0]).rows].sort((a, b) => b.value - a.value), max = rows[0]?.value || 1;
  return (
    <section aria-label={title} className="rounded-xl border border-border p-2">
      <header className="flex items-center justify-between px-2 py-1"><h2 className="font-medium">{title}</h2>{tabs.length > 1 && <Segmented aria-label={title} value={tab} onValueChange={setTab} options={tabs.map((t) => ({ value: t.id, label: t.label }))} />}</header>
      <div className="flex justify-between px-2 pb-1 pt-2 text-xs text-muted-foreground"><span>{(tabs.find((t) => t.id === tab) ?? tabs[0]).column}</span><span className="flex gap-6"><span>{unit}</span><span className="w-14 text-right">Change</span></span></div>
      <ul className="grid gap-1">
        <AnimatePresence initial={false}>
          {(all ? rows : rows.slice(0, limit)).map((r) => (
            <motion.li key={r.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button type="button" onClick={() => onOpen(r)} className={cn("group relative flex h-8 w-full items-center gap-2 overflow-hidden rounded-lg px-2 text-left hover:bg-muted/60", ring)}>
                <motion.span aria-hidden className="absolute inset-y-0 left-0 rounded-lg bg-foreground/[0.13]" initial={{ width: 0 }} animate={{ width: `${(r.value / max) * 72}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
                <span className="relative flex min-w-0 flex-1 items-center gap-2">{r.icon ?? icon}<span className="truncate">{r.label}</span></span>
                <span className="relative tabular-nums"><AnimatedCounter value={r.value} /></span>
                <span className={cn("relative flex w-14 items-center justify-end text-xs tabular-nums", r.change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}><HugeiconsIcon icon={r.change >= 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon} aria-hidden className="size-3" />{Math.abs(r.change)}%</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {rows.length > limit && <button type="button" onClick={() => setAll(!all)} className={cn("mt-1 flex h-8 items-center gap-1 rounded-lg px-2 text-muted-foreground hover:text-foreground", ring)}>{all ? "Show less" : `View all ${rows.length}`}<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3 transition-transform", all && "rotate-180")} /></button>}
    </section>
  );
}

function PageTable({ rows, onOpen }: { rows: MetricsRow[]; onOpen: (r: MetricsRow) => void }) {
  const [by, setBy] = React.useState<"value" | "change">("value");
  const sorted = [...rows].sort((a, b) => b[by] - a[by]);
  return (
    <table className="w-full text-left">
      <thead className="text-xs text-muted-foreground"><tr className="[&>th]:h-9 [&>th]:font-normal"><th>Page</th>{(["value", "change"] as const).map((k) => <th key={k} className="text-right" aria-sort={by === k ? "descending" : undefined}><button type="button" onClick={() => setBy(k)} className={cn("rounded hover:text-foreground", by === k && "text-foreground", ring)}>{k === "value" ? "Visitors" : "Change"}</button></th>)}<th className="hidden text-right sm:table-cell">Bounce</th></tr></thead>
      <tbody>
        {sorted.map((r) => (
          <motion.tr key={r.id} layout="position" onClick={() => onOpen(r)} className="h-11 cursor-pointer hover:bg-muted/50 [&>td]:border-t [&>td]:border-border">
            <td><span className="flex items-center gap-2"><HugeiconsIcon icon={Globe02Icon} aria-hidden className="size-3.5 text-muted-foreground" />{r.label}</span></td>
            <td className="text-right tabular-nums">{r.value.toLocaleString("en-US")}</td>
            <td className={cn("text-right tabular-nums", r.change >= 0 ? "text-emerald-600" : "text-red-600")}>{r.change >= 0 ? "+" : ""}{r.change}%</td>
            <td className="hidden text-right tabular-nums text-muted-foreground sm:table-cell">{(30 + (r.value % 23)).toFixed(1)}%</td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  );
}

/** A blue area chart. Drag across it to zoom, double click or press Reset to come back. */
function ZoomArea({ days, values, before, label, format, height = 260 }: { days: string[]; values: number[]; before?: number[]; label: string; format: (n: number) => string; height?: number }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(720);
  const [zoom, setZoom] = React.useState<[number, number] | null>(null);
  const [drag, setDrag] = React.useState<[number, number] | null>(null);
  const [hover, setHover] = React.useState<number | null>(null);
  const id = React.useId();
  React.useEffect(() => { const el = box.current; if (!el) return; const o = new ResizeObserver(([e]) => setW(e.contentRect.width)); o.observe(el); return () => o.disconnect(); }, []);
  const [a, b] = zoom ?? [0, values.length - 1];
  const v = values.slice(a, b + 1), pv = before?.slice(a, b + 1), d = days.slice(a, b + 1);
  const left = 40, foot = 22, H = height - foot, top = Math.max(...v, ...(pv ?? [0])) * 1.15 || 1;
  const ticks = [0, 1, 2, 3].map((i) => (top / 3) * i);
  const X = (i: number) => left + (i / Math.max(1, v.length - 1)) * (w - left - 4), Y = (n: number) => 6 + (1 - n / top) * (H - 6);
  const line = (arr: number[]) => arr.map((n, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(n).toFixed(1)}`).join("");
  const at = (clientX: number) => { const r = box.current!.getBoundingClientRect(); return Math.max(0, Math.min(v.length - 1, Math.round(((clientX - r.left - left) / (w - left - 4)) * (v.length - 1)))); };
  const every = Math.max(1, Math.ceil(v.length / Math.max(2, Math.floor((w - left) / 90))));
  return (
    <div className="relative w-full min-w-0 overflow-hidden">
      {zoom && <button type="button" onClick={() => setZoom(null)} className={cn(pill, "absolute right-0 top-0 z-10 h-7")}>Reset zoom</button>}
      <div ref={box} role="img" aria-label={`${label} from ${write(d[0])} to ${write(d[d.length - 1])}. Drag to zoom.`} className="relative cursor-crosshair touch-none select-none"
        onPointerDown={(e) => { const i = at(e.clientX); setDrag([i, i]); (e.target as Element).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { const i = at(e.clientX); setHover(i); if (drag) setDrag([drag[0], i]); }}
        onPointerUp={() => { if (drag && Math.abs(drag[1] - drag[0]) >= 2) { const [x, y] = [Math.min(...drag), Math.max(...drag)]; setZoom([a + x, a + y]); } setDrag(null); }}
        onPointerLeave={() => setHover(null)} onDoubleClick={() => setZoom(null)}>
        <svg width={w} height={height} aria-hidden className="block overflow-visible">
          <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2563eb" stopOpacity=".22" /><stop offset="1" stopColor="#2563eb" stopOpacity="0" /></linearGradient></defs>
          {ticks.map((t) => <g key={t}><line x1={left} x2={w} y1={Y(t)} y2={Y(t)} className="stroke-border" strokeDasharray={t ? "2 4" : undefined} /><text x={left - 8} y={Y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{format(t).replace(/,\d{3}$/, "k").replace(/^(\d+)(\d{3})$/, "$1k")}</text></g>)}
          {d.map((day, i) => i % every === 0 && <text key={day} x={X(i)} y={height - 5} textAnchor={i ? "middle" : "start"} className="fill-muted-foreground text-[11px]">{write(day)}</text>)}
          {pv && <path d={line(pv)} fill="none" className="stroke-muted-foreground/60" strokeWidth="1.5" strokeDasharray="4 4" />}
          <path d={`${line(v)}L${X(v.length - 1)},${H}L${left},${H}Z`} fill={`url(#${id})`} />
          <motion.path d={line(v)} fill="none" stroke="#2563eb" strokeWidth="2" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: "easeOut" }} />
          {drag && <rect x={X(Math.min(...drag))} y={0} width={Math.abs(X(drag[1]) - X(drag[0]))} height={H} className="fill-foreground/10 stroke-foreground/40" />}
          {hover !== null && !drag && <><line x1={X(hover)} x2={X(hover)} y1={0} y2={H} className="stroke-foreground/20" /><circle cx={X(hover)} cy={Y(v[hover])} r="4" fill="#2563eb" className="stroke-background" strokeWidth="2" /></>}
        </svg>
        {hover !== null && !drag && v[hover] !== undefined && (
          <div className="pointer-events-none absolute top-2 z-10 min-w-36 -translate-x-1/2 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg" style={{ left: Math.min(w - 80, Math.max(80, X(hover))) }}>
            <p className="text-muted-foreground">{write(d[hover], { weekday: "short", month: "short", day: "numeric" })}</p>
            <p className="mt-1 flex items-center justify-between gap-4"><span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-foreground" />{label}</span><span className="font-medium tabular-nums">{format(v[hover])}</span></p>
            {pv && <p className="mt-0.5 flex items-center justify-between gap-4 text-muted-foreground"><span>Before</span><span className="tabular-nums">{format(pv[hover])}</span></p>}
          </div>
        )}
      </div>
    </div>
  );
}
