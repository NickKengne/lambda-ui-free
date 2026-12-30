"use client";

import { useEffect, useRef, type ComponentType } from "react";
import { AccountHealth } from "@/components/lambda/account-health";
import { AgentApprovals, type ApprovalRequest } from "@/components/lambda/agent-approvals";
import { AgentGallery } from "@/components/lambda/agent-gallery";
import { AgentRoutines, type Routine } from "@/components/lambda/agent-routines";
import { AgentRun, type RunStep } from "@/components/lambda/agent-run";
import { AgentTasks, type AgentTask } from "@/components/lambda/agent-tasks";
import { ApiKeys, type ApiKey } from "@/components/lambda/api-keys";
import { BrandLogo, type Brand } from "@/components/lambda/brand-logo";
import { BudgetVariance } from "@/components/lambda/budget-variance";
import { CohortRetention } from "@/components/lambda/cohort-retention";
import { EnvironmentVariables, type EnvVariable } from "@/components/lambda/environment-variables";
import { ImportWizard } from "@/components/lambda/import-wizard";
import { Integrations, type Integration } from "@/components/lambda/integrations";
import { KnowledgeBase, type KnowledgeSource } from "@/components/lambda/knowledge-base";
import { KpiOverview } from "@/components/lambda/kpi-overview";
import { McpServers, type McpServer } from "@/components/lambda/mcp-servers";
import { MetricExplorer } from "@/components/lambda/metric-explorer";
import { MrrWaterfall } from "@/components/lambda/mrr-waterfall";
import { RevenueExplorer } from "@/components/lambda/revenue-explorer";
import { UptimeStatus, type DayState } from "@/components/lambda/uptime-status";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { UsageForecast } from "@/components/lambda/usage-forecast";
import { Webhooks, type WebhookEndpoint } from "@/components/lambda/webhooks";
import { removeWithUndo, State, wait } from "./demo-kit";
import { Mark } from "./marks";

const logo = (brand: Brand) => <BrandLogo brand={brand} />;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const day = (back: number) => new Date(Date.UTC(2026, 11, 21 - back)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
/** The same soft curve every time, with quieter weekends. */
const curve = (n: number, from: number, to: number, seed: number) => Array.from({ length: n }, (_, i) => Math.round((from + ((to - from) * i) / (n - 1)) * (1 + Math.sin(i * 1.9 + seed) * 0.06) * ([5, 6].includes((i + 1) % 7) ? 0.78 : 1)));
const LAST_14 = Array.from({ length: 14 }, (_, i) => day(13 - i));
const LAST_30 = Array.from({ length: 30 }, (_, i) => day(29 - i));
const split = (total: number[], parts: [string, number, Brand?][]) => parts.map(([label, share, brand], p) => ({ label, values: total.map((v, i) => Math.round(v * share * (1 + Math.sin(i / 4 + p * 2) * 0.15))), logo: brand && logo(brand) }));
const VISITS = curve(30, 2100, 3400, 1);
const SIGNUPS = curve(30, 84, 142, 3);

const RUN: RunStep[] = [
  { id: "1", title: "Read the failing test", state: "waiting", tool: { name: "GitHub", logo: logo("github") }, seconds: 3, input: "tests/paywall.test.ts", output: "Expected the price to be visible.\nFound an empty box for 340 ms." },
  { id: "2", title: "Find when it started", state: "waiting", tool: { name: "Sentry", logo: logo("sentry") }, seconds: 5, input: "paywall, last 7 days", output: "First seen on December 17, after version 2.3.1." },
  { id: "3", title: "Keep the last price in memory", state: "waiting", seconds: 12, output: "src/paywall.ts, 4 lines changed" },
  { id: "4", title: "Run the tests again", state: "waiting", seconds: 31, output: "412 passed" },
  { id: "5", title: "Open a pull request", state: "waiting", tool: { name: "GitHub", logo: logo("github") }, seconds: 2, output: "#482, waiting for Leo" },
];
const RUN_MS = 1500;
function RunDemo() {
  return (
    <State of={{ at: 2, go: 0 }}>{(v, set) => {
      const over = v.at >= RUN.length;
      return (
        <>
          <Ticker key={v.go} on={!over && v.go > 0} onTick={() => set((now) => ({ ...now, at: now.at + 1 }))} />
          <AgentRun className="max-w-xl" title="Fix the paywall that flashes" agent="Repair agent" cost="$0.18" state={over ? "done" : "running"} onStop={() => set({ at: RUN.length, go: v.go })} onRetry={() => set({ at: 0, go: v.go + 1 })} steps={RUN.map((s, i) => ({ ...s, state: i < v.at ? "done" : i === v.at ? "running" : "waiting", seconds: i < v.at ? s.seconds : undefined, input: i < v.at ? s.input : undefined, output: i < v.at ? s.output : undefined }))} result={<p>The paywall now shows the last known price while the store answers. <strong className="font-medium">Leo</strong> has the review.</p>} />
        </>
      );
    }}</State>
  );
}
function Ticker({ on, onTick }: { on: boolean; onTick: () => void }) {
  const tick = useRef(onTick);
  tick.current = onTick;
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => tick.current(), RUN_MS);
    return () => clearInterval(timer);
  }, [on]);
  return null;
}

const AGENT_TASKS: AgentTask[] = [
  { id: "1", title: "Answer Northwind about ten seats", agent: "Mail agent", logo: logo("gmail"), state: "needs you", note: "wants to offer 10% off", time: "3m" },
  { id: "2", title: "Find twins in new issues", agent: "Bug sorter", logo: logo("linear"), state: "running", progress: 62, note: "28 of 45 read", time: "1m" },
  { id: "3", title: "Update the pricing page draft", agent: "Writer", logo: logo("notion"), state: "running", progress: 24, note: "writing the questions", time: "4m" },
  { id: "4", title: "Weekly numbers for the team", agent: "Reporter", logo: logo("slack"), state: "queued", note: "starts at 17:00", time: "" },
  { id: "5", title: "Fix the paywall that flashes", agent: "Repair agent", logo: logo("github"), state: "done", note: "pull request #482", time: "2h" },
];
const REQUESTS: ApprovalRequest[] = [
  { id: "1", agent: "Mail agent", action: "Send an email", app: { name: "Gmail", logo: logo("gmail") }, why: "Northwind asked for a quote on Friday", details: [["To", "tom@northwind.test"], ["Subject", "Your ten seats"], ["Text", "Hi Tom, ten more seats come to $120 per month. Shall I add them today?"]], time: "3m" },
  { id: "2", agent: "Billing agent", action: "Refund $129.00", app: { name: "Stripe", logo: logo("stripe") }, why: "Fernhill paid twice for the same license", details: [["Payment", "Dec 19, Visa 4242"], ["Amount", "$129.00, the whole payment"]], risk: "Money leaves your account and cannot come back.", time: "12m" },
];
const ROUTINES: Routine[] = [
  { id: "1", name: "Morning summary", when: "Weekdays at 8:00", next: "tomorrow at 8:00", on: true, apps: [{ name: "Slack", logo: logo("slack") }, { name: "Linear", logo: logo("linear") }], runs: ["ok", "ok", "ok", "ok", "ok", "ok", "ok"] },
  { id: "2", name: "Check the reviews", when: "Every 6 hours", next: "today at 18:00", on: true, apps: [{ name: "App Store", logo: logo("app-store") }, { name: "Google Play", logo: logo("google-play") }], runs: ["ok", "ok", "failed", "ok", "ok", "ok", "ok"] },
  { id: "3", name: "Unpaid invoices", when: "Mondays at 10:00", next: "Monday", on: false, apps: [{ name: "Stripe", logo: logo("stripe") }, { name: "Gmail", logo: logo("gmail") }], runs: ["ok", "failed", "failed"] },
];
const app = (name: string, brand: Brand) => ({ name, logo: logo(brand) });
const GALLERY = [
  { id: "1", name: "Bug sorter", description: "Reads new issues, finds twins and adds the right label.", category: "Engineering", apps: [app("Linear", "linear"), app("GitHub", "github")], uses: "1,204" },
  { id: "2", name: "Review watcher", description: "Tells you when a store review mentions a crash.", category: "Support", apps: [app("App Store", "app-store"), app("Slack", "slack")], uses: "862" },
  { id: "3", name: "Meeting notes", description: "Turns a call into decisions, with a name next to each one.", category: "Work", apps: [app("Notion", "notion"), app("Gmail", "gmail")], uses: "2,310" },
  { id: "4", name: "Answer drafts", description: "Writes a first answer from your help pages. You send it.", category: "Support", apps: [app("Intercom", "intercom"), app("Zendesk", "zendesk")], uses: "1,048" },
  { id: "5", name: "Design to code", description: "Compares a page with its design and lists what moved.", category: "Engineering", apps: [app("Figma", "figma"), app("GitHub", "github")], uses: "540" },
  { id: "6", name: "Late payments", description: "Finds unpaid invoices and prepares a kind reminder.", category: "Work", apps: [app("Stripe", "stripe"), app("Gmail", "gmail")], uses: "396" },
];
const SERVERS: McpServer[] = [
  { id: "1", name: "GitHub", url: "https://mcp.lambda.test/github", logo: logo("github"), state: "connected", tools: [{ name: "list_issues", description: "Read the issues of a project", on: true }, { name: "read_file", description: "Open a file", on: true }, { name: "merge_pull_request", description: "Merge a change", on: false }] },
  { id: "2", name: "Supabase", url: "https://mcp.lambda.test/supabase", logo: logo("supabase"), state: "connected", tools: [{ name: "run_query", description: "Read only", on: true }, { name: "list_tables", description: "Names and columns", on: true }] },
  { id: "3", name: "Sentry", url: "https://mcp.lambda.test/sentry", logo: logo("sentry"), state: "error", error: "The key has expired. Sign in again.", tools: [] },
];
const SOURCES: KnowledgeSource[] = [
  { id: "1", name: "Team handbook", kind: "Notion", logo: logo("notion"), documents: 214, updated: "2 hours ago", state: "ready" },
  { id: "2", name: "Help center", kind: "Zendesk", logo: logo("zendesk"), documents: 68, updated: "yesterday", state: "ready" },
  { id: "3", name: "Sales decks", kind: "Google Drive", logo: logo("google-drive"), documents: 31, updated: "", state: "error", error: "Access was removed. Connect it again." },
  { id: "4", name: "lambda/docs", kind: "GitHub", logo: logo("github"), documents: 122, updated: "3 days ago", state: "ready" },
];
const KEYS: ApiKey[] = [
  { id: "1", name: "Production server", hint: "lk_live_…9f2c", access: "write", created: "Dec 2", used: "Used 2 minutes ago" },
  { id: "2", name: "Weekly report", hint: "lk_live_…41ab", access: "read", created: "Oct 14", used: "Used on Monday" },
  { id: "3", name: "Old laptop", hint: "lk_live_…c07e", access: "read", created: "Jan 8", used: "Not used since June" },
];
const paid = JSON.stringify({ event: "order.paid", order: "INV-0218", amount: 12900, currency: "usd" }, null, 2);
const HOOKS: WebhookEndpoint[] = [
  { id: "1", url: "https://api.northwind.test/hooks", events: ["order.paid", "order.refunded"], on: true, deliveries: [{ id: "a", event: "order.paid", status: 200, ms: 84, time: "2m ago", payload: paid }, { id: "b", event: "order.refunded", status: 500, ms: 3012, time: "1h ago", payload: JSON.stringify({ event: "order.refunded", order: "INV-0209" }, null, 2) }, { id: "c", event: "order.paid", status: 200, ms: 91, time: "3h ago", payload: paid }] },
  { id: "2", url: "https://hooks.fernhill.test/lambda", events: ["license.created"], on: false, deliveries: [] },
];
const APPS: Integration[] = [
  { id: "slack", name: "Slack", description: "A message when an issue moves.", category: "Work", logo: logo("slack"), connected: true, account: "lambda-team" },
  { id: "github", name: "GitHub", description: "Link changes to their issue.", category: "Code", logo: logo("github"), connected: true, account: "lambda, 12 projects" },
  { id: "figma", name: "Figma", description: "See the design next to the task.", category: "Design", logo: logo("figma") },
  { id: "notion", name: "Notion", description: "Search your pages from here.", category: "Work", logo: logo("notion") },
  { id: "sentry", name: "Sentry", description: "Turn an error into an issue.", category: "Code", logo: logo("sentry") },
  { id: "drive", name: "Google Drive", description: "Attach files without a copy.", category: "Work", logo: logo("google-drive") },
];
const CSV = `Full name,E-mail,Company,Plan\nAna Silva,ana@northwind.test,Northwind,Team\nLeo Park,leo@halcyon.test,Halcyon Labs,Solo\n"Cole, Maya",maya@fernhill.test,Fernhill,Team\nTom Reed,tom.brightside.test,Brightside,Team\nInes Roy,,Osprey,Solo\nSam Fox,sam@osprey.test,Osprey,Solo`;
const VARIABLES: EnvVariable[] = [
  { id: "1", name: "DATABASE_URL", value: "postgres://demo:demo@localhost:5432/lambda", targets: ["Production"] },
  { id: "2", name: "DATABASE_URL", value: "postgres://demo:demo@localhost:5432/preview", targets: ["Preview", "Local"] },
  { id: "3", name: "PUBLIC_SITE_URL", value: "https://lambda.test", targets: ["Production", "Preview", "Local"] },
  { id: "4", name: "MAIL_FROM", value: "hello@lambda.test", targets: ["Production"] },
];
const DAYS = (bad: Record<number, DayState>) => Array.from({ length: 90 }, (_, i): DayState => bad[i] ?? "up");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DEMOS: Record<string, ComponentType> = {
  "kpi-overview": () => <KpiOverview className="max-w-2xl" title="Overview" period="December 8 to 21, against the two weeks before" labels={LAST_14} kpis={[{ id: "revenue", label: "Revenue", values: curve(14, 1900, 2700, 2), previous: curve(14, 1700, 2100, 5), format: usd }, { id: "signups", label: "New accounts", values: curve(14, 104, 138, 4), previous: curve(14, 98, 112, 1) }, { id: "refunds", label: "Refunds", values: curve(14, 9, 5, 2), previous: curve(14, 11, 9, 3), lowerIsBetter: true }, { id: "active", label: "Active teams", total: "last", values: Array.from({ length: 14 }, (_, i) => 402 + i * 4), previous: Array.from({ length: 14 }, (_, i) => 371 + i * 2) }]} />,
  "metric-explorer": () => <MetricExplorer className="max-w-xl" labels={LAST_30} metrics={[{ id: "visits", label: "Visits", values: VISITS, by: { Source: split(VISITS, [["Google", 0.41, "google"], ["GitHub", 0.23, "github"], ["YouTube", 0.17, "youtube"], ["Reddit", 0.12, "reddit"], ["X", 0.07, "x"]]), Country: split(VISITS, [["United States", 0.38], ["France", 0.24], ["Portugal", 0.21], ["Brazil", 0.17]]) } }, { id: "signups", label: "New accounts", values: SIGNUPS, by: { Source: split(SIGNUPS, [["Google", 0.36, "google"], ["GitHub", 0.34, "github"], ["YouTube", 0.18, "youtube"], ["Reddit", 0.12, "reddit"]]), Phone: split(SIGNUPS, [["iPhone", 0.63, "apple"], ["Android", 0.37, "google-play"]]) } }]} />,
  "revenue-explorer": () => <RevenueExplorer className="max-w-2xl" title="Revenue" format={usd} defaultRange={[9, 23]} labels={[2025, 2026].flatMap((y) => MONTHS.map((m) => `${m} ${y}`))} values={[8200, 8600, 9400, 9100, 10200, 11400, 11100, 11900, 13200, 14100, 15800, 18600, 15900, 16400, 17800, 18200, 19900, 21300, 20800, 22400, 24600, 25900, 28300, 33800]} />,
  "mrr-waterfall": () => <MrrWaterfall className="max-w-2xl" title="Monthly revenue" startLabel="Nov" endLabel="Dec" start={42000} format={(n) => `$${(n / 1000).toFixed(1)}k`} moves={[{ id: "new", label: "New", amount: 5200, accounts: [{ name: "Northwind", amount: 1290, logo: <Mark name="Northwind" /> }, { name: "Tidewater", amount: 940, logo: <Mark name="Tidewater" /> }] }, { id: "grew", label: "Grew", amount: 3100, accounts: [{ name: "Halcyon Labs", amount: 1480, logo: <Mark name="Halcyon Labs" /> }, { name: "Quarry", amount: 620, logo: <Mark name="Quarry" /> }] }, { id: "less", label: "Paid less", amount: -1200, accounts: [{ name: "Fernhill", amount: -480, logo: <Mark name="Fernhill" /> }] }, { id: "left", label: "Left", amount: -2100, accounts: [{ name: "Brightside", amount: -1100, logo: <Mark name="Brightside" /> }, { name: "Lumen", amount: -520, logo: <Mark name="Lumen" /> }] }]} />,
  "cohort-retention": () => <CohortRetention className="max-w-2xl" title="Teams that stay" cohorts={([["Jul", 412, [100, 71, 58, 51, 48, 46]], ["Aug", 438, [100, 73, 61, 54, 51]], ["Sep", 516, [100, 76, 66, 60]], ["Oct", 489, [100, 79, 70]], ["Nov", 603, [100, 84]], ["Dec", 571, [100]]] as [string, number, number[]][]).map(([label, size, p]) => ({ label, size, active: p.map((x) => Math.round((size * x) / 100)) }))} />,
  "usage-forecast": () => <UsageForecast className="max-w-xl" title="Preview builds" unit="builds" used={[9, 22, 31, 48, 66, 71, 74, 95, 121, 139, 166, 188, 194, 199, 226, 251, 280, 302, 331, 338, 343]} days={31} limit={450} dayLabel={(d) => `Dec ${d + 1}`} action={{ label: "Raise the limit", onSelect: () => toast({ title: "Opens your plans" }) }} />,
  "uptime-status": () => <UptimeStatus className="max-w-2xl" dayLabel={(d) => day(89 - d)} services={[{ name: "Site", uptime: "99.99%", days: DAYS({ 22: "slow" }) }, { name: "Builds", uptime: "99.71%", days: DAYS({ 12: "slow", 47: "down", 48: "slow", 74: "slow" }) }, { name: "Payments", uptime: "99.98%", days: DAYS({ 61: "slow" }) }]} incidents={[{ title: "Slow builds", date: day(15), over: true, text: "A queue was full for 40 minutes. We doubled its size." }]} />,
  "account-health": () => <AccountHealth className="max-w-2xl" onOpen={() => toast({ title: "Opens the account" })} accounts={[{ id: "1", name: "Brightside", logo: <Mark name="Brightside" />, owner: "Ines Roy", revenue: "$1,100 per month", scores: [74, 71, 66, 52, 41, 34], signals: [{ label: "Nobody signed in for 12 days", good: false }, { label: "Last invoice was paid late", good: false }, { label: "Answered our last email", good: true }] }, { id: "2", name: "Fernhill", logo: <Mark name="Fernhill" />, owner: "Leo Park", revenue: "$2,150 per month", scores: [69, 70, 64, 61, 58, 56], signals: [{ label: "Two seats are empty", good: false }, { label: "Opened four new projects", good: true }] }, { id: "3", name: "Northwind", logo: <Mark name="Northwind" />, owner: "Ana Silva", revenue: "$1,290 per month", scores: [66, 70, 74, 79, 84, 88], signals: [{ label: "Asked for ten more seats", good: true }, { label: "Uses the app every day", good: true }] }, { id: "4", name: "Halcyon Labs", logo: <Mark name="Halcyon Labs" />, owner: "Tom Reed", revenue: "$3,480 per month", scores: [81, 80, 83, 82, 85, 91], signals: [{ label: "Moved to the yearly plan", good: true }] }]} />,
  "budget-variance": () => <BudgetVariance className="max-w-2xl" title="Budget" period="December, 21 days in" format={usd} lines={[{ id: "1", label: "Salaries", budget: 48000, actual: 48200 }, { id: "2", label: "Ads", budget: 11000, actual: 14600, note: "Launch week" }, { id: "3", label: "Hosting", budget: 6200, actual: 4900, note: "Two servers removed" }, { id: "4", label: "Tools", budget: 3800, actual: 4100 }, { id: "5", label: "Travel", budget: 5000, actual: 2300 }]} />,
  "agent-run": RunDemo,
  "agent-tasks": () => <State of={AGENT_TASKS}>{(v, set) => <AgentTasks className="max-w-xl" tasks={v} onOpen={(id) => toast({ title: "Opens the task", description: v.find((t) => t.id === id)?.title })} onCancel={(id) => removeWithUndo(set, v, [id], "Task canceled")} onAdd={(title) => set([...v, { id: `n${v.length}-${title}`, title, agent: "Any agent", state: "queued", note: "waiting for its turn", time: "" }])} />}</State>,
  "agent-approvals": () => <State of={REQUESTS}>{(v, set) => <AgentApprovals className="max-w-xl" requests={v} onDecide={(id) => set(v.filter((r) => r.id !== id))} />}</State>,
  "agent-routines": () => <State of={ROUTINES}>{(v, set) => <AgentRoutines className="max-w-xl" routines={v} onToggle={(id, on) => set(v.map((r) => (r.id === id ? { ...r, on } : r)))} onRun={async (id) => { await wait(1200); set((now) => now.map((r) => (r.id === id ? { ...r, runs: [...r.runs.slice(-6), "ok"] } : r))); toast({ title: `${v.find((r) => r.id === id)?.name} is done`, tone: "success" }); }} onEdit={() => toast({ title: "Opens the routine" })} onCreate={() => toast({ title: "Opens a new routine" })} />}</State>,
  "agent-gallery": () => <State of={["3"]}>{(v, set) => <AgentGallery className="max-w-2xl" agents={GALLERY} added={v} onAdd={(id) => set([...v, id])} />}</State>,
  "mcp-servers": () => <State of={SERVERS}>{(v, set) => {
    const to = (id: string, change: Partial<McpServer>) => set((now) => now.map((s) => (s.id === id ? { ...s, ...change } : s)));
    const tools = [{ name: "search", description: "Look for something", on: true }];
    return <McpServers className="max-w-xl" servers={v} onAdd={(url) => { const id = `${v.length}-${url}`; set([...v, { id, name: url.replace(/^https?:\/\//, "").split("/")[0], url, state: "connecting", tools: [] }]); setTimeout(() => to(id, { state: "connected", tools }), 1200); }} onReconnect={(id) => { to(id, { state: "connecting" }); setTimeout(() => to(id, { state: "connected", tools }), 1200); }} onToolChange={(id, name, on) => to(id, { tools: v.find((s) => s.id === id)!.tools.map((t) => (t.name === name ? { ...t, on } : t)) })} onRemove={(id) => removeWithUndo(set, v, [id], `${v.find((s) => s.id === id)?.name} removed`)} />;
  }}</State>,
  "knowledge-base": () => <State of={SOURCES}>{(v, set) => {
    const to = (id: string, change: Partial<KnowledgeSource>) => set((now) => now.map((s) => (s.id === id ? { ...s, ...change } : s)));
    return <KnowledgeBase className="max-w-xl" sources={v} onAdd={() => toast({ title: "Opens your list of apps" })} onRemove={(id) => removeWithUndo(set, v, [id], `${v.find((s) => s.id === id)?.name} removed`)} onRefresh={(id) => { [8, 40, 75].forEach((progress, i) => setTimeout(() => to(id, { state: "reading", progress }), i * 500)); setTimeout(() => to(id, { state: "ready", updated: "just now" }), 1700); }} onTest={async (q) => { await wait(700); return /refund|money|purchase|restore/i.test(q) ? [{ title: "Restore a purchase", source: "Help center", text: "Open the paywall and tap Restore, with the same store account.", score: 0.94 }, { title: "Refund rules", source: "Team handbook", text: "Refunds are possible for 14 days.", score: 0.71 }] : []; }} />;
  }}</State>,
  "api-keys": () => <State of={KEYS}>{(v, set) => <ApiKeys className="max-w-xl" keys={v} access={[{ value: "read", label: "Read" }, { value: "write", label: "Read and write" }]} onCreate={async (name, access) => { await wait(700); set((now) => [{ id: `n${now.length}-${name}`, name, access, hint: "lk_demo_…mple", created: "Today", used: "Never used" }, ...now]); return "lk_demo_this-is-only-an-example"; }} onRevoke={async (id) => { await wait(700); set((now) => now.filter((k) => k.id !== id)); toast({ title: "Key revoked", description: "Apps that use it stop working now.", tone: "success" }); }} />}</State>,
  webhooks: () => <State of={HOOKS}>{(v, set) => <Webhooks className="max-w-xl" endpoints={v} onAdd={() => toast({ title: "Opens your form" })} onToggle={(id, on) => set(v.map((e) => (e.id === id ? { ...e, on } : e)))} onResend={async (e, d) => { await wait(900); set((now) => now.map((x) => (x.id === e ? { ...x, deliveries: x.deliveries.map((y) => (y.id === d ? { ...y, status: 200, ms: 96, time: "now" } : y)) } : x))); toast({ title: "Delivered", tone: "success" }); }} />}</State>,
  integrations: () => <State of={APPS}>{(v, set) => <Integrations className="max-w-3xl" items={v} onManage={(id) => { const to = (connected: boolean) => set((now) => now.map((i) => (i.id === id ? { ...i, connected } : i))); to(false); undoToast({ title: `${v.find((i) => i.id === id)?.name} disconnected`, onUndo: () => to(true) }); }} onConnect={async (id) => { await wait(1000); set((now) => now.map((i) => (i.id === id ? { ...i, connected: true, account: "ana@lambda.test" } : i))); toast({ title: `${v.find((i) => i.id === id)?.name} connected`, tone: "success" }); }} />}</State>,
  "import-wizard": () => <ImportWizard className="max-w-xl" noun={["contact", "contacts"]} sample={CSV} onImport={() => wait(1000)} fields={[{ id: "name", label: "Name", required: true, aliases: ["Full name"] }, { id: "email", label: "Email", required: true, aliases: ["Mail"], check: (x) => (/^\S+@\S+\.\S+$/.test(x) ? undefined : "Not an email") }, { id: "company", label: "Company" }]} />,
  "environment-variables": () => <State of={VARIABLES}>{(v, set) => <EnvironmentVariables className="max-w-2xl" variables={v} targets={["Production", "Preview", "Local"]} onChange={(next) => { const gone = v.filter((x) => !next.some((n) => n.id === x.id)); if (gone.length && next.length < v.length) removeWithUndo(set, v, gone.map((g) => g.id), `${gone[0].name} deleted`); else set(next); }} />}</State>,
};

export default function DataDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
