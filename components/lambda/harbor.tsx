"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ChartLineData02Icon, DeliveryTruck01Icon, Home01Icon, PackageIcon, Search01Icon, ShoppingBag01Icon, Tick02Icon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { LineChart } from "@/components/lambda/line-chart";
import { Sparkline } from "@/components/lambda/sparkline";
import { Switch } from "@/components/lambda/switch";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { AppShell, SidePanel, SoftBadge, Toolbar, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export type OrderStatus = "Unfulfilled" | "Fulfilled" | "Refunded";
export interface HarborOrder { id: string; number: number; customer: string; city: string; /** "Dec 21, 10:42" */ date: string; status: OrderStatus; lines: { product: string; quantity: number }[]; events: { text: string; when: string }[] }
export interface HarborProduct { id: string; name: string; price: number; stock: number; active: boolean; image: React.ReactNode; /** Units sold per day, last 14 days. */ sales: number[] }

export interface HarborProps {
  store: { name: string; logo: React.ReactNode };
  me: string;
  orders: HarborOrder[];
  products: HarborProduct[];
  /** Revenue per day for the last 30 days, and the 30 before. */
  revenue: { current: number[]; previous: number[]; labels: string[] };
  /** Visits in the same 30 days, for the conversion rate. */
  visits: number;
  currency?: string;
  className?: string;
}

type View = "home" | "orders" | "products" | "customers";
const STATUS_TONE = { Unfulfilled: "amber", Fulfilled: "green", Refunded: "gray" } as const;

/** A store admin: an overview with live numbers, orders to fulfill or refund, products with stock and prices, and customers with what they spent. */
export function Harbor({ store, me, orders: startOrders, products: startProducts, revenue, visits, currency = "USD", className }: HarborProps) {
  const [orders, setOrders] = React.useState(startOrders);
  const [products, setProducts] = React.useState(startProducts);
  const [view, setView] = React.useState<View>("home");
  const [filter, setFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [customer, setCustomer] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const reduce = useReducedMotion();
  const money = (n: number, digits = 2) => n.toLocaleString("en-US", { style: "currency", currency, maximumFractionDigits: digits, minimumFractionDigits: digits });
  const fmt = { style: "currency", currency, maximumFractionDigits: 0 } as const;

  const price = (id: string) => products.find((p) => p.id === id)?.price ?? 0;
  const totalOf = (o: HarborOrder) => o.lines.reduce((a, l) => a + price(l.product) * l.quantity, 0);
  const paid = orders.filter((o) => o.status !== "Refunded");
  const sales = paid.reduce((a, o) => a + totalOf(o), 0);
  const q = query.trim().toLowerCase();
  const order = orders.find((o) => o.id === orderId);
  const customers = Array.from(new Set(orders.map((o) => o.customer))).map((name) => {
    const theirs = orders.filter((o) => o.customer === name);
    return { name, city: theirs[0].city, count: theirs.length, spent: theirs.filter((o) => o.status !== "Refunded").reduce((a, o) => a + totalOf(o), 0), last: theirs[0].date };
  }).sort((a, b) => b.spent - a.spent);
  const sold = products.map((p) => ({ p, units: orders.filter((o) => o.status !== "Refunded").flatMap((o) => o.lines).filter((l) => l.product === p.id).reduce((a, l) => a + l.quantity, 0) })).sort((a, b) => b.units - a.units);
  const mostSold = Math.max(1, ...sold.map((s) => s.units));
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const change = (now: number, before: number) => (before ? (now - before) / before : 0);
  // Orders over 30 days are estimated from revenue and the average basket of the orders listed
  const basket = sales / Math.max(1, paid.length);
  const monthOrders = Math.round(sum(revenue.current) / Math.max(1, basket));
  const beforeOrders = Math.round(sum(revenue.previous) / Math.max(1, basket));

  const fulfill = (o: HarborOrder) => {
    setBusy(o.id);
    setTimeout(() => {
      setOrders((os) => os.map((x) => (x.id !== o.id ? x : { ...x, status: "Fulfilled", events: [{ text: `Fulfilled by ${me}. Label printed.`, when: "Now" }, ...x.events] })));
      setProducts((ps) => ps.map((p) => ({ ...p, stock: p.stock - (o.lines.find((l) => l.product === p.id)?.quantity ?? 0) })));
      setBusy(null);
      toast({ title: `Order #${o.number} is on its way`, description: "The customer got the tracking link.", tone: "success" });
    }, 900);
  };
  const refund = (o: HarborOrder) => {
    const before = orders;
    setOrders((os) => os.map((x) => (x.id !== o.id ? x : { ...x, status: "Refunded", events: [{ text: `Refunded ${money(totalOf(o))} by ${me}.`, when: "Now" }, ...x.events] })));
    undoToast({ title: `Refund of ${money(totalOf(o))} to ${o.customer}`, onUndo: () => setOrders(before) });
  };
  const setProduct = (id: string, change: Partial<HarborProduct>) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...change } : p)));

  const counts = { all: orders.length, Unfulfilled: orders.filter((o) => o.status === "Unfulfilled").length, Fulfilled: orders.filter((o) => o.status === "Fulfilled").length, Refunded: orders.filter((o) => o.status === "Refunded").length };
  const listed = orders.filter((o) => (filter === "all" || o.status === filter) && (!q || `${o.number} ${o.customer} ${o.city}`.toLowerCase().includes(q)));
  const enter = (i: number) => (reduce ? {} : { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: Math.min(i, 10) * 0.03, duration: 0.25 } });

  const table = (rows: HarborOrder[]) => (
    <table className="w-full text-left text-[13px]">
      <thead className="text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-normal">Order</th><th className="px-4 py-2.5 font-normal">Customer</th><th className="px-4 py-2.5 font-normal max-md:hidden">Date</th><th className="px-4 py-2.5 font-normal">Status</th><th className="px-4 py-2.5 text-right font-normal">Total</th></tr></thead>
      <tbody>
        {rows.map((o, i) => (
          <motion.tr key={o.id} {...enter(i)} onClick={() => setOrderId(o.id)} className="cursor-pointer border-t border-border hover:bg-foreground/[0.02]">
            <td className="px-4 py-2.5"><button type="button" onClick={(e) => { e.stopPropagation(); setOrderId(o.id); }} className={cn("rounded font-medium", ring)}>#{o.number}</button></td>
            <td className="px-4 py-2.5"><span className="flex items-center gap-2"><Avatar name={o.customer} size="xs" /><span className="truncate">{o.customer}</span></span></td>
            <td className="px-4 py-2.5 text-muted-foreground max-md:hidden">{o.date}</td>
            <td className="px-4 py-2.5"><AnimatePresence mode="wait" initial={false}><motion.span key={o.status} initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="inline-block"><SoftBadge tone={STATUS_TONE[o.status]}>{o.status}</SoftBadge></motion.span></AnimatePresence></td>
            <td className={cn("px-4 py-2.5 text-right tabular-nums", o.status === "Refunded" && "text-muted-foreground line-through")}>{money(totalOf(o))}</td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <AppShell brand={store} user={{ name: me, detail: "Owner" }} value={view} onValueChange={(v) => { setView(v as View); setQuery(""); }} className={className}
      groups={[{ items: [
        { id: "home", label: "Home", icon: Home01Icon },
        { id: "orders", label: "Orders", icon: ShoppingBag01Icon, count: counts.Unfulfilled || undefined },
        { id: "products", label: "Products", icon: PackageIcon, count: products.filter((p) => p.active && p.stock < 5).length || undefined },
        { id: "customers", label: "Customers", icon: UserMultipleIcon },
      ] }]}
      widget={<div className="rounded-lg border border-border bg-background p-3 text-xs"><p className="flex items-center gap-1.5 text-muted-foreground"><span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />Store is open</p><p className="mt-1 text-sm font-medium"><AnimatedCounter value={sales} format={fmt} /> <span className="text-xs font-normal text-muted-foreground">sold</span></p></div>}>
      <Toolbar className="pb-4">
        <h1 className="font-display text-xl font-semibold tracking-tight">{{ home: `Good morning, ${me.split(" ")[0]}`, orders: "Orders", products: "Products", customers: "Customers" }[view]}</h1>
        <div className="ml-auto flex items-center gap-2">
          {view !== "home" && <label className="flex h-8 w-48 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40 max-sm:hidden"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${view}`} aria-label={`Search ${view}`} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" /></label>}
          {view === "products" && <button type="button" className={pillPrimary} onClick={() => toast({ title: "New product", description: "Name, photos, price and stock." })}><HugeiconsIcon icon={Add01Icon} aria-hidden />Add product</button>}
        </div>
      </Toolbar>
      {view === "orders" && <div className="px-4 pb-4 sm:px-6"><SegmentedControl aria-label="Status" value={filter} onValueChange={setFilter} options={([["all", "All", counts.all], ["Unfulfilled", "To ship", counts.Unfulfilled], ["Fulfilled", "Shipped", counts.Fulfilled]] as const).map(([value, label, n]) => ({ value, label: <span className="flex items-center gap-1.5">{label}<span className="text-xs tabular-nums opacity-60">{n}</span></span> }))} /></div>}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={view} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="min-h-0 flex-1 overflow-y-auto border-t border-border">
          {view === "home" && (
            <div className="grid gap-6 p-4 sm:p-6">
              <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Sales, 30 days", value: sum(revenue.current), format: fmt, delta: change(sum(revenue.current), sum(revenue.previous)), spark: revenue.current },
                  { label: "Orders, 30 days", value: monthOrders, delta: change(monthOrders, beforeOrders), spark: revenue.current.map((v) => v / Math.max(1, basket)) },
                  { label: "Average order", value: basket, format: fmt, delta: 0.04, spark: revenue.previous },
                  { label: "Conversion", value: monthOrders / Math.max(1, visits), format: { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 } as const, delta: -0.02, spark: revenue.current.slice().reverse() },
                ].map((k) => (
                  <div key={k.label} className="bg-background p-4">
                    <p className="text-xs text-muted-foreground">{k.label}</p>
                    <p className="mt-1 text-2xl font-medium tracking-[-0.02em]"><AnimatedCounter value={k.value} format={k.format} rollIn /></p>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <span className={cn("text-xs tabular-nums", k.delta >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>{k.delta >= 0 ? "+" : "−"}<AnimatedCounter value={Math.abs(k.delta)} format={{ style: "percent", maximumFractionDigits: 1 }} rollIn /></span>
                      <Sparkline values={k.spark} label={k.label} className="h-8 w-24" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
                <LineChart title="Sales per day" labels={revenue.labels} series={[{ name: "Last 30 days", values: revenue.current }, { name: "30 days before", values: revenue.previous }]} format={(v) => money(v, 0)} height={240} />
                <section className="rounded-xl border border-border p-4">
                  <h2 className="mb-3 text-sm font-medium">Best sellers</h2>
                  <ul className="grid gap-3">
                    {sold.slice(0, 5).map(({ p, units }, i) => (
                      <li key={p.id} className="flex items-center gap-3 text-[13px]">
                        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-foreground/[0.04] [&>svg]:size-full">{p.image}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2"><span className="truncate">{p.name}</span><span className="tabular-nums text-muted-foreground"><AnimatedCounter value={units} rollIn /></span></div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-foreground/[0.06]"><motion.div className="h-full rounded-full bg-foreground" initial={{ width: 0 }} animate={{ width: `${(units / mostSold) * 100}%` }} transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : 0.15 + i * 0.06, ease: [0.2, 0.8, 0.2, 1] }} /></div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              <section className="overflow-hidden rounded-xl border border-border">
                <div className="flex items-center justify-between px-4 py-3"><h2 className="text-sm font-medium">To ship</h2><button type="button" onClick={() => { setView("orders"); setFilter("Unfulfilled"); }} className={pill}>See all orders</button></div>
                {counts.Unfulfilled ? table(orders.filter((o) => o.status === "Unfulfilled").slice(0, 5)) : <p className="border-t border-border p-6 text-center text-muted-foreground">Everything is shipped. Nice.</p>}
              </section>
            </div>
          )}

          {view === "orders" && (listed.length ? table(listed) : <p className="p-10 text-center text-muted-foreground">No order matches.</p>)}

          {view === "products" && (
            <ul className="grid gap-3 p-4 [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))] sm:p-6">
              {products.filter((p) => !q || p.name.toLowerCase().includes(q)).map((p, i) => (
                <motion.li key={p.id} {...enter(i)} className={cn("overflow-hidden rounded-xl border border-border transition-opacity", !p.active && "opacity-60")}>
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-foreground/[0.03] [&>svg]:size-full">{p.image}{p.stock < 5 && <SoftBadge tone={p.stock ? "amber" : "red"} className="absolute left-2 top-2">{p.stock ? "Low stock" : "Sold out"}</SoftBadge>}</div>
                  <div className="grid gap-2 p-3 text-[13px]">
                    <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{p.name}</span><Switch checked={p.active} onCheckedChange={(active) => setProduct(p.id, { active })} aria-label={`${p.name} on sale`} /></div>
                    <div className="flex items-center gap-2">
                      <label className="flex h-7 w-24 items-center gap-1 rounded-md border border-border px-2 focus-within:ring-2 focus-within:ring-ring/40"><span className="text-muted-foreground">$</span><input type="number" min={0} value={p.price} onChange={(e) => setProduct(p.id, { price: Math.max(0, Number(e.target.value)) })} aria-label={`Price of ${p.name}`} className="w-full min-w-0 bg-transparent tabular-nums outline-none" /></label>
                      <span className="ml-auto tabular-nums text-muted-foreground"><AnimatedCounter value={p.stock} /> in stock</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Sparkline values={p.sales} label={`${p.name} sales`} className="h-6 w-24" />
                      <button type="button" className={cn(pill, "h-7")} onClick={() => { setProduct(p.id, { stock: p.stock + 10 }); toast({ title: `10 ${p.name} added`, description: "Stock updated everywhere." }); }}><HugeiconsIcon icon={DeliveryTruck01Icon} aria-hidden />Restock</button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}

          {view === "customers" && (
            <table className="w-full text-left text-[13px]">
              <thead className="text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-normal">Customer</th><th className="px-4 py-2.5 font-normal max-sm:hidden">City</th><th className="px-4 py-2.5 font-normal">Orders</th><th className="px-4 py-2.5 text-right font-normal">Spent</th></tr></thead>
              <tbody>
                {customers.filter((c) => !q || c.name.toLowerCase().includes(q)).map((c, i) => (
                  <motion.tr key={c.name} {...enter(i)} onClick={() => setCustomer(c.name)} className="cursor-pointer border-t border-border hover:bg-foreground/[0.02]">
                    <td className="px-4 py-2.5"><button type="button" onClick={(e) => { e.stopPropagation(); setCustomer(c.name); }} className={cn("flex items-center gap-2 rounded", ring)}><Avatar name={c.name} size="sm" />{c.name}{c.spent > 300 && <SoftBadge tone="violet">Loyal</SoftBadge>}</button></td>
                    <td className="px-4 py-2.5 text-muted-foreground max-sm:hidden">{c.city}</td>
                    <td className="px-4 py-2.5 tabular-nums">{c.count}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums"><AnimatedCounter value={c.spent} format={fmt} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      </AnimatePresence>

      <SidePanel open={!!order} onClose={() => setOrderId(null)} title={order ? `Order ${order.number}` : "Order"} width={400}>
        {order && (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="border-b border-border p-5 pr-12">
              <p className="text-xs text-muted-foreground">{order.date}</p>
              <h2 className="flex items-center gap-2 text-lg font-semibold">#{order.number}<SoftBadge tone={STATUS_TONE[order.status]}>{order.status}</SoftBadge></h2>
              <button type="button" onClick={() => setCustomer(order.customer)} className={cn("mt-2 flex items-center gap-2 rounded text-[13px]", ring)}><Avatar name={order.customer} size="xs" />{order.customer}, {order.city}</button>
            </div>
            <ul className="grid gap-3 border-b border-border p-5">
              {order.lines.map((l) => { const p = products.find((x) => x.id === l.product)!; return (
                <li key={l.product} className="flex items-center gap-3 text-[13px]"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-foreground/[0.04] [&>svg]:size-full">{p.image}</span><span className="min-w-0 flex-1"><span className="block truncate">{p.name}</span><span className="text-xs text-muted-foreground">{l.quantity} × {money(p.price)}</span></span><span className="tabular-nums">{money(p.price * l.quantity)}</span></li>
              ); })}
              <li className="flex justify-between border-t border-border pt-3 text-sm font-medium"><span>Total</span><span className="tabular-nums">{money(totalOf(order))}</span></li>
            </ul>
            <div className="flex gap-2 border-b border-border p-5">
              {order.status === "Unfulfilled" && <button type="button" disabled={busy === order.id} onClick={() => fulfill(order)} className={pillPrimary}>{busy === order.id ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <HugeiconsIcon icon={Tick02Icon} aria-hidden />}{busy === order.id ? "Printing the label" : "Fulfill"}</button>}
              {order.status !== "Refunded" && <button type="button" onClick={() => refund(order)} className={pill}>Refund</button>}
            </div>
            <ol className="grid gap-3 p-5" aria-label="Timeline">
              <AnimatePresence initial={false}>
                {order.events.map((e) => (
                  <motion.li key={`${e.text}${e.when}`} layout={!reduce} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-3 text-[13px]"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-foreground/40" /><span><span className="block">{e.text}</span><span className="text-xs text-muted-foreground">{e.when}</span></span></motion.li>
                ))}
              </AnimatePresence>
            </ol>
          </div>
        )}
      </SidePanel>

      <SidePanel open={!!customer && !order} onClose={() => setCustomer(null)} title={customer ?? "Customer"} width={360}>
        {customer && (() => { const c = customers.find((x) => x.name === customer)!; return (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5">
            <div className="flex items-center gap-3 pr-8"><Avatar name={c.name} size="lg" /><div><h2 className="text-base font-semibold">{c.name}</h2><p className="text-xs text-muted-foreground">{c.city}</p></div></div>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border text-[13px]">
              <div className="bg-background p-3"><dt className="text-xs text-muted-foreground">Spent</dt><dd className="mt-0.5 text-lg font-medium"><AnimatedCounter value={c.spent} format={fmt} rollIn /></dd></div>
              <div className="bg-background p-3"><dt className="text-xs text-muted-foreground">Orders</dt><dd className="mt-0.5 text-lg font-medium"><AnimatedCounter value={c.count} rollIn /></dd></div>
            </dl>
            <h3 className="mb-2 mt-5 flex items-center gap-1.5 text-xs text-muted-foreground"><HugeiconsIcon icon={ChartLineData02Icon} aria-hidden className="size-3.5" />Orders</h3>
            <ul className="grid gap-1">
              {orders.filter((o) => o.customer === c.name).map((o) => <li key={o.id}><button type="button" onClick={() => { setCustomer(null); setOrderId(o.id); }} className={cn("flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-[13px] hover:bg-foreground/[0.04]", ring)}><span>#{o.number} <span className="text-muted-foreground">{o.date}</span></span><SoftBadge tone={STATUS_TONE[o.status]}>{money(totalOf(o), 0)}</SoftBadge></button></li>)}
            </ul>
          </div>
        ); })()}
      </SidePanel>
    </AppShell>
  );
}
