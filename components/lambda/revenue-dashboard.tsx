"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Analytics01Icon, CreditCardIcon, DashboardSquare01Icon, Money03Icon, RepeatIcon, Refresh01Icon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { Mark } from "@/components/lambda/ai-kit";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { CohortRetention, type CohortRetentionProps } from "@/components/lambda/cohort-retention";
import { MetricCard } from "@/components/lambda/metric-card";
import { MrrWaterfall, type MrrMove } from "@/components/lambda/mrr-waterfall";
import { AppShell, Segmented, SidePanel, SoftBadge, Toolbar, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";
import { RevenueExplorer } from "@/components/lambda/revenue-explorer";
import { Select } from "@/components/lambda/select";

export interface RevenueMonth { id: string; label: string; /** Revenue on the first day. */ start: number; customers: number; /** Give new customers the id "new": they do not count in the retention. */ moves: MrrMove[] }
export interface Payment { id: string; customer: string; logo?: React.ReactNode; date: string; /** Sorts the dates. */ day: string; amount: number; status: "Paid" | "Due" | "Failed" }

export interface RevenueDashboardProps {
  title: string;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. */
  user?: { name: string; email: string };
  /** Oldest first. */
  months: RevenueMonth[];
  /** What you want to reach, and when. */
  goal?: { amount: number; by: string };
  daily: { labels: string[]; values: number[] };
  cohorts: CohortRetentionProps["cohorts"];
  payments: Payment[];
  currency?: string;
  className?: string;
}

const TONES = { Paid: "green", Due: "gray", Failed: "red" } as const;

/** Revenue on the app shell: an overview with what moved, money received by day, retention by cohort, and payments you can retry or refund. */
export function RevenueDashboard({ title, brand = { name: "Lambda Studio", logo: <span className="grid size-7 place-items-center rounded-lg bg-emerald-600 text-white"><HugeiconsIcon icon={Money03Icon} aria-hidden className="size-4" /></span> }, user = { name: "Ana Silva", email: "ana@lambda.studio" }, months, goal, daily, cohorts, payments: startPayments, currency = "USD", className }: RevenueDashboardProps) {
  const [id, setId] = React.useState(months[months.length - 1].id);
  const [view, setView] = React.useState("overview");
  const [payments, setPayments] = React.useState(startPayments);
  const [status, setStatus] = React.useState("all");
  const [openPay, setOpenPay] = React.useState<string | null>(null);
  const pay = payments.find((p) => p.id === openPay);
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  const read = (m: RevenueMonth) => {
    const net = m.moves.reduce((a, x) => a + x.amount, 0);
    const kept = m.moves.filter((x) => x.id !== "new").reduce((a, x) => a + x.amount, m.start);
    return { end: m.start + net, net, retention: (kept / m.start) * 100, each: (m.start + net) / m.customers };
  };
  const at = months.findIndex((m) => m.id === id);
  const month = months[at];
  const last = months[at - 1];
  const now = read(month);
  const was = last && read(last);
  const change = (a: number, b?: number) => (b ? Math.round((a / b - 1) * 1000) / 10 : undefined);
  const period = last ? `vs ${last.label.split(" ")[0]}` : "";
  const share = goal ? Math.min(100, (now.end / goal.amount) * 100) : 0;
  const monthPick = <Select aria-label="Month" className="h-8 w-40 rounded-full" value={id} onValueChange={setId} options={[...months].reverse().map((m) => ({ value: m.id, label: m.label }))} />;
  const failed = payments.filter((p) => p.status === "Failed");
  const shownPays = payments.filter((p) => status === "all" || p.status === status);
  return (
    <AppShell brand={brand} value={view} onValueChange={(v) => { setView(v); setOpenPay(null); }} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "overview", label: "Overview", icon: DashboardSquare01Icon }, { id: "received", label: "Money received", icon: Analytics01Icon }, { id: "retention", label: "Retention", icon: UserMultipleIcon }, { id: "payments", label: "Payments", icon: CreditCardIcon, count: failed.length || undefined }] },
      ]}
      widget={goal && <div className="px-2 py-1.5"><p className="flex justify-between text-xs text-muted-foreground"><span>Goal {money(goal.amount)}</span><span className="tabular-nums text-foreground"><AnimatedCounter value={`${Math.round(share)}%`} /></span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${share}%` }} /></div><p className="mt-1.5 text-xs text-muted-foreground">by {goal.by}</p></div>}>
      <div className="min-h-0 flex-1 overflow-y-auto">
      <AnimatePresence mode="popLayout" initial={false}>
      <motion.div key={view} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
      {view === "overview" && (<>
      <Toolbar><h1 className="mr-auto font-display text-xl font-semibold tracking-tight">{title}</h1>{monthPick}</Toolbar>
      <div className="p-4 sm:p-6">
        <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-3">
          <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-4">
            <MetricCard label="Monthly revenue" value={money(now.end)} change={change(now.end, was?.end)} period={period} />
            <MetricCard label="Paying customers" value={month.customers.toLocaleString("en-US")} change={change(month.customers, last?.customers)} period={period} />
            <MetricCard label="Revenue per customer" value={money(now.each)} change={change(now.each, was?.each)} period={period} />
            <MetricCard label="Net revenue retention" value={`${now.retention.toFixed(1)}%`} change={change(now.retention, was?.retention)} period={period} />
          </div>
          <MrrWaterfall className={goal ? "lg:col-span-2" : "lg:col-span-3"} title={`What moved in ${month.label.split(" ")[0]}`} start={month.start} startLabel="Start" endLabel="End" moves={month.moves} format={money} />
          {goal && (
            <section aria-label="Goal" className="flex flex-col rounded-xl border border-border p-4">
              <h3 className="font-medium">Goal</h3>
              <p className="mt-1 text-muted-foreground">{money(goal.amount)} a month by {goal.by}</p>
              <p className="mt-6 text-3xl font-medium tabular-nums tracking-tight"><AnimatedCounter value={`${Math.round(share)}%`} rollIn /></p>
              <div role="progressbar" aria-label="Goal" aria-valuenow={Math.round(share)} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-foreground transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${share}%` }} /></div>
              <p className="mt-3 text-muted-foreground"><AnimatedCounter value={now.end >= goal.amount ? "Reached" : `${money(goal.amount - now.end)} to go`} /></p>
              {now.end < goal.amount && now.net > 0 && <p className="mt-auto pt-6 text-muted-foreground">At this month&apos;s pace, about <AnimatedCounter value={Math.ceil((goal.amount - now.end) / now.net)} /> more months.</p>}
            </section>
          )}
          <section className="rounded-xl border border-border lg:col-span-3">
            <header className="flex items-center justify-between p-4 pb-2"><h2 className="font-medium">Last payments</h2><button type="button" onClick={() => setView("payments")} className={pill}>All payments</button></header>
            <Payments rows={payments.slice(0, 5)} money={money} open={setOpenPay} />
          </section>
        </div>
      </div></>)}
      {view === "received" && (<><Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Money received</h1></Toolbar><div className="p-4 sm:p-6"><RevenueExplorer title="Money received" unit="day" labels={daily.labels} values={daily.values} format={money} /></div></>)}
      {view === "retention" && (<><Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Retention</h1></Toolbar><div className="grid gap-4 p-4 sm:p-6"><div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><MetricCard label="Net revenue retention" value={`${now.retention.toFixed(1)}%`} change={change(now.retention, was?.retention)} period={period} /><MetricCard label="Paying customers" value={month.customers.toLocaleString("en-US")} change={change(month.customers, last?.customers)} period={period} /></div><CohortRetention title="Customers who stay" cohorts={cohorts} /></div></>)}
      {view === "payments" && (<>
        <Toolbar><h1 className="mr-auto font-display text-xl font-semibold">Payments</h1>{failed.length > 0 && <button type="button" onClick={() => { const ids = failed.map((f) => f.id); setPayments(payments.map((p) => (ids.includes(p.id) ? { ...p, status: "Paid" } : p))); toast({ title: `${ids.length} payments retried`, description: "All went through.", tone: "success" }); }} className={pillPrimary}><HugeiconsIcon icon={Refresh01Icon} aria-hidden />Retry {failed.length} failed</button>}</Toolbar>
        <div className="px-4 pt-4 sm:px-6"><Segmented aria-label="Status" value={status} onValueChange={setStatus} options={[{ value: "all", label: "All", count: payments.length }, ...(["Paid", "Due", "Failed"] as const).map((s) => ({ value: s, label: s, count: payments.filter((p) => p.status === s).length }))]} /></div>
        <div className="p-4 sm:px-6"><div className="rounded-xl border border-border"><Payments rows={shownPays} money={money} open={setOpenPay} /></div></div>
      </>)}
      </motion.div>
      </AnimatePresence>
      </div>
      <SidePanel open={!!pay} onClose={() => setOpenPay(null)} title="Payment">
        {pay && (
          <div className="p-5">
            <span className="grid size-11 place-items-center rounded-xl border border-border"><Mark logo={pay.logo} className="size-5" /></span>
            <h2 className="mt-3 font-display text-lg font-semibold">{pay.customer}</h2>
            <p className="font-display text-3xl tabular-nums">{money(pay.amount)}</p>
            <dl className="mt-5 grid grid-cols-[96px_1fr] gap-y-2.5"><dt className="text-muted-foreground">Status</dt><dd><SoftBadge tone={TONES[pay.status]}>{pay.status}</SoftBadge></dd><dt className="text-muted-foreground">Date</dt><dd>{pay.date}</dd><dt className="text-muted-foreground">Method</dt><dd>Card ending 4242</dd><dt className="text-muted-foreground">Payment id</dt><dd className="text-xs">pi_{pay.id}x7Kq2</dd></dl>
            <div className="mt-6 flex flex-wrap gap-2">
              {pay.status === "Failed" && <button type="button" onClick={() => { setPayments(payments.map((p) => (p.id === pay.id ? { ...p, status: "Paid" } : p))); toast({ title: "Payment went through", tone: "success" }); }} className={pillPrimary}><HugeiconsIcon icon={Refresh01Icon} aria-hidden />Retry payment</button>}
              {pay.status === "Paid" && <button type="button" onClick={() => { const before = payments; setPayments(payments.filter((p) => p.id !== pay.id)); setOpenPay(null); undoToast({ title: `Refunded ${money(pay.amount)} to ${pay.customer}`, onUndo: () => setPayments(before) }); }} className={pill}><HugeiconsIcon icon={RepeatIcon} aria-hidden />Refund</button>}
              <button type="button" onClick={() => toast({ title: "Receipt sent", description: `To ${pay.customer}` })} className={pill}>Send receipt</button>
            </div>
          </div>
        )}
      </SidePanel>
    </AppShell>
  );
}

function Payments({ rows, money, open }: { rows: Payment[]; money: (n: number) => string; open: (id: string) => void }) {
  return (
    <ul className="divide-y divide-border">
      <AnimatePresence initial={false}>
        {rows.map((p) => (
          <motion.li key={p.id} layout="position" exit={{ opacity: 0, height: 0 }}>
            <button type="button" onClick={() => open(p.id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50", ring)}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border"><Mark logo={p.logo} className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{p.customer}</span><span className="block text-xs text-muted-foreground">{p.date}</span></span>
              <SoftBadge tone={TONES[p.status]}>{p.status}</SoftBadge>
              <span className="w-24 text-right tabular-nums">{money(p.amount)}</span>
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
