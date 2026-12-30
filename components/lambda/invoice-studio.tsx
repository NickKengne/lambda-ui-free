"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Cancel01Icon, CheckmarkCircle02Icon, Download01Icon, Edit02Icon, Invoice01Icon, Mail01Icon, PlusSignIcon, Note01Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { Mark } from "@/components/lambda/ai-kit";
import { DatePicker } from "@/components/lambda/date-picker";
import { Input } from "@/components/lambda/input";
import { AppShell, Segmented, SidePanel, SoftBadge, Toolbar, addDays, pill, pillPrimary, ring, toDate, toDay, write } from "@/components/lambda/page-kit";
import { Select } from "@/components/lambda/select";
import { Textarea } from "@/components/lambda/textarea";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface InvoiceCustomer { id: string; name: string; email: string; address: string[]; logo?: React.ReactNode }
export interface InvoiceLine { id: string; text: string; quantity: number; price: number }
export interface InvoiceData { number: string; customer: string; day: string; /** Days to pay. */ terms: number; currency: string; lines: InvoiceLine[]; /** Percent. */ discount: number; /** Percent. */ tax: number; note: string; color: string }

export interface InvoiceStudioProps {
  from: { name: string; logo: React.ReactNode; address: string[] };
  customers: InvoiceCustomer[];
  defaultValue: InvoiceData;
  today?: string;
  onSend: (invoice: InvoiceData) => Promise<void>;
  onDownload?: (invoice: InvoiceData) => void;
  onChange?: (invoice: InvoiceData) => void;
  /** Invoices sent before, for the list views. */
  history?: { number: string; customer: string; amount: number; day: string; status: "Paid" | "Due" | "Overdue" }[];
  /** Who is signed in. */
  user?: { name: string; email: string };
  className?: string;
}

const COLORS = ["#111111", "#5b63d3", "#1f8f5f", "#b4532a", "#a8326e"];
const TERMS = [0, 15, 30, 60];

/** Counted in cents, so the lines always add up to the total. */
export function invoiceTotals({ lines, discount, tax }: Pick<InvoiceData, "lines" | "discount" | "tax">) {
  const each = lines.map((l) => Math.round(l.quantity * l.price * 100));
  const subtotal = each.reduce((a, b) => a + b, 0);
  const off = Math.round((subtotal * discount) / 100);
  const taxes = Math.round(((subtotal - off) * tax) / 100);
  return { each: each.map((c) => c / 100), subtotal: subtotal / 100, off: off / 100, taxes: taxes / 100, total: (subtotal - off + taxes) / 100 };
}

/** Keeps what is typed, even while it is not a number yet, like "12." */
function NumberInput({ value, onValue, label, max, suffix }: { value: number; onValue: (n: number) => void; label: string; max?: number; suffix?: string }) {
  const [text, setText] = React.useState(String(value));
  React.useEffect(() => { setText((t) => (Number(t.replace(",", ".")) === value ? t : String(value))); }, [value]);
  return <Input aria-label={label} inputMode="decimal" value={text} trailing={suffix && <span className="pr-2 text-xs text-muted-foreground">{suffix}</span>} onChange={(e) => { const t = e.target.value.replace(/[^\d.,]/g, ""); const n = Number(t.replace(",", ".")); if (Number.isNaN(n) || (max !== undefined && n > max)) return; setText(t); onValue(n); }} onBlur={() => setText(String(value))} className="tabular-nums" />;
}

/** Invoices on the app shell: every invoice by status in the menu, a live editor beside the paper it makes, reminders and payments. */
export function InvoiceStudio({ from, customers, defaultValue, today, onSend, onDownload, onChange, history: startHistory = [], user = { name: "Ana Silva", email: "ana@lambda.studio" }, className }: InvoiceStudioProps) {
  const [view, setView] = React.useState("editor");
  const [history, setHistory] = React.useState(startHistory);
  const [openNo, setOpenNo] = React.useState<string | null>(null);
  const [invoice, setInvoice] = React.useState(defaultValue);
  const [side, setSide] = React.useState("edit");
  const [state, setState] = React.useState<"draft" | "sending" | "sent">("draft");
  const [tried, setTried] = React.useState(false);
  const [added, setAdded] = React.useState<string | null>(null);
  const count = React.useRef(0);
  const customer = customers.find((c) => c.id === invoice.customer);
  const sum = invoiceTotals(invoice);
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: invoice.currency });
  const empty = invoice.lines.filter((l) => !l.text.trim());
  const problem = !customer ? "Choose a customer." : !invoice.lines.length ? "Add one line." : empty.length ? "Describe every line." : sum.total <= 0 ? "The total is zero." : null;
  const set = (patch: Partial<InvoiceData>) => { const next = { ...invoice, ...patch }; setInvoice(next); setState("draft"); onChange?.(next); };
  const line = (id: string, patch: Partial<InvoiceLine>) => set({ lines: invoice.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  function remove(l: InvoiceLine) {
    const place = invoice.lines.indexOf(l);
    set({ lines: invoice.lines.filter((x) => x !== l) });
    undoToast({ title: "Line removed", onUndo: () => setInvoice((now) => { const next = { ...now, lines: [...now.lines.slice(0, place), l, ...now.lines.slice(place)] }; onChange?.(next); return next; }) });
  }
  async function send() {
    setTried(true);
    if (problem) { setSide("edit"); return toast({ title: "Not ready yet", description: problem, tone: "error" }); }
    setState("sending");
    try {
      await onSend(invoice);
      setState("sent");
      toast({ title: `Invoice ${invoice.number} sent`, description: `To ${customer!.email}`, tone: "success" });
    } catch {
      setState("draft");
      toast({ title: "Not sent", description: "Nothing was lost. Try again.", tone: "error" });
    }
  }
  const h = "text-[13px] font-medium";
  const field = (label: string, control: React.ReactNode) => <div className="grid min-w-0 gap-1.5"><span className="text-[13px] font-medium">{label}</span>{control}</div>;

  return (
    <AppShell brand={{ name: from.name, logo: <span className="grid size-7 place-items-center overflow-hidden rounded-lg [&>*]:size-7">{from.logo}</span> }} value={view} onValueChange={(v) => { setView(v); setOpenNo(null); }} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "editor", label: state === "sent" ? `Invoice ${invoice.number}` : "New invoice", icon: Edit02Icon }] },
        { label: "Invoices", items: [{ id: "all", label: "All invoices", icon: Invoice01Icon, count: history.length + 1 }, { id: "Due", label: "Waiting", icon: Note01Icon, count: history.filter((h) => h.status === "Due").length }, { id: "Overdue", label: "Overdue", icon: Alert02Icon, count: history.filter((h) => h.status === "Overdue").length }, { id: "Paid", label: "Paid", icon: CheckmarkCircle02Icon, count: history.filter((h) => h.status === "Paid").length }] },
      ]}
      widget={(() => { const out = history.filter((h) => h.status !== "Paid").reduce((a, h) => a + h.amount, 0); return <div className="px-2 py-1.5"><p className="text-xs text-muted-foreground">Still to collect</p><p className="mt-0.5 font-display text-lg tabular-nums"><AnimatedCounter value={out} format={{ style: "currency", currency: invoice.currency, maximumFractionDigits: 0 }} /></p></div>; })()}>
      {view !== "editor" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <Toolbar className="pb-4"><h1 className="mr-auto font-display text-xl font-semibold tracking-tight">{view === "all" ? "All invoices" : view === "Due" ? "Waiting" : view}</h1><button type="button" onClick={() => setView("editor")} className={pillPrimary}><HugeiconsIcon icon={PlusSignIcon} aria-hidden />New invoice</button></Toolbar>
          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto border-t border-border">
            {view === "all" && <li><button type="button" onClick={() => setView("editor")} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 sm:px-6", ring)}><span className="grid size-9 place-items-center rounded-lg border border-dashed border-border"><HugeiconsIcon icon={Edit02Icon} aria-hidden className="size-4 text-muted-foreground" /></span><span className="min-w-0 flex-1"><span className="block font-medium">{invoice.number} · {customer?.name ?? "No customer yet"}</span><span className="text-xs text-muted-foreground">{write(invoice.day)}</span></span><SoftBadge tone={state === "sent" ? "blue" : "gray"}>{state === "sent" ? "Sent" : "Draft"}</SoftBadge><span className="w-24 text-right tabular-nums">{money(sum.total)}</span></button></li>}
            <AnimatePresence initial={false}>
              {history.filter((h) => view === "all" || h.status === view).map((h) => { const c = customers.find((x) => x.name === h.customer); return (
                <motion.li key={h.number} layout="position" exit={{ opacity: 0 }}><button type="button" onClick={() => setOpenNo(h.number)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 sm:px-6", openNo === h.number && "bg-foreground/[0.06]", ring)}>
                  <span className="grid size-9 place-items-center rounded-lg border border-border"><Mark logo={c?.logo} className="size-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-medium">{h.number} · {h.customer}</span><span className="text-xs text-muted-foreground">Due {write(h.day)}</span></span>
                  <SoftBadge tone={h.status === "Paid" ? "green" : h.status === "Overdue" ? "red" : "amber"}>{h.status === "Due" ? "Waiting" : h.status}</SoftBadge>
                  <span className="w-24 text-right tabular-nums">{money(h.amount)}</span>
                </button></motion.li>
              ); })}
            </AnimatePresence>
          </ul>
          <SidePanel open={!!openNo} onClose={() => setOpenNo(null)} title="Invoice">
            {(() => { const h = history.find((x) => x.number === openNo); if (!h) return null; return (
              <div className="p-5">
                <p className="text-xs text-muted-foreground">Invoice {h.number}</p>
                <h2 className="mt-1 font-display text-lg font-semibold">{h.customer}</h2>
                <p className="mt-3 font-display text-3xl tabular-nums">{money(h.amount)}</p>
                <p className="mt-1"><SoftBadge tone={h.status === "Paid" ? "green" : h.status === "Overdue" ? "red" : "amber"}>{h.status === "Due" ? "Waiting" : h.status}</SoftBadge> <span className="text-muted-foreground">· due {write(h.day)}</span></p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {h.status !== "Paid" && <button type="button" onClick={() => { setHistory(history.map((x) => (x.number === h.number ? { ...x, status: "Paid" } : x))); toast({ title: `${h.number} marked as paid`, tone: "success" }); }} className={pillPrimary}><HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />Mark as paid</button>}
                  {h.status !== "Paid" && <button type="button" onClick={() => toast({ title: "Reminder sent", description: `To ${customers.find((c) => c.name === h.customer)?.email ?? h.customer}` })} className={pill}><HugeiconsIcon icon={Mail01Icon} aria-hidden />Send a reminder</button>}
                  <button type="button" onClick={() => toast({ title: `${h.number}.pdf downloaded` })} className={pill}><HugeiconsIcon icon={Download01Icon} aria-hidden />PDF</button>
                </div>
              </div>
            ); })()}
          </SidePanel>
        </div>
      ) : (<>
      <Toolbar className="pb-4">
        <h1 className="font-display text-xl font-semibold tracking-tight">Invoice {invoice.number}</h1>
        <SoftBadge tone={state === "sent" ? "blue" : "gray"}>{state === "sent" ? "Sent" : "Draft"}</SoftBadge>
        <div className="ml-auto flex items-center gap-2">
          <Segmented className="lg:hidden" aria-label="Show" value={side} onValueChange={setSide} options={[{ value: "edit", label: "Edit" }, { value: "preview", label: "Preview" }]} />
          {onDownload && <button type="button" aria-label="Download" onClick={() => onDownload(invoice)} className={pill}><HugeiconsIcon icon={Download01Icon} aria-hidden /><span className="max-sm:hidden">Download</span></button>}
          <button type="button" disabled={state !== "draft"} onClick={send} className={pillPrimary}><HugeiconsIcon icon={Mail01Icon} aria-hidden />{state === "sent" ? "Sent" : state === "sending" ? "Sending…" : "Send"}</button>
        </div>
      </Toolbar>
      <div className="flex min-h-0 flex-1 border-t border-border">
        <section aria-label="Edit" className={cn("w-full shrink-0 overflow-y-auto border-border p-5 lg:w-[420px] lg:border-r", side === "preview" && "max-lg:hidden")}>
          <div className="mx-auto grid max-w-lg gap-7">
            <div className="grid gap-3.5">
              {field("Customer", <Select aria-label="Customer" value={invoice.customer} onValueChange={(v) => set({ customer: v })} options={customers.map((c) => ({ value: c.id, label: c.name }))} />)}
              <div className="grid grid-cols-2 gap-3">
                <Input label="Number" value={invoice.number} onChange={(e) => set({ number: e.target.value })} />
                {field("Currency", <Select aria-label="Currency" value={invoice.currency} onValueChange={(v) => set({ currency: v })} options={["USD", "EUR", "GBP", "CAD"].map((c) => ({ value: c, label: c }))} />)}
                <DatePicker label="Date" defaultValue={toDate(invoice.day)} today={today ? toDate(today) : undefined} onValueChange={(d) => set({ day: toDay(d) })} />
                {field("Payment", <Select aria-label="Payment" value={String(invoice.terms)} onValueChange={(v) => set({ terms: Number(v) })} options={TERMS.map((t) => ({ value: String(t), label: t ? `In ${t} days` : "On receipt" }))} />)}
              </div>
            </div>
            <div>
              <h2 className={h}>Lines</h2>
              <ul className="mt-2.5 grid gap-2.5">
                {invoice.lines.map((l, i) => (
                  <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border border-border p-2.5">
                    <Input aria-label={`Line ${i + 1}, description`} placeholder="What you did" autoFocus={added === l.id} value={l.text} error={tried && !l.text.trim() ? "Say what this is." : undefined} onChange={(e) => line(l.id, { text: e.target.value })} />
                    <button type="button" aria-label={`Remove line ${i + 1}`} onClick={() => remove(l)} className={cn("grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground", ring)}><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" /></button>
                    <div className="col-span-2 grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-2"><NumberInput label={`Line ${i + 1}, quantity`} value={l.quantity} onValue={(quantity) => line(l.id, { quantity })} /><NumberInput label={`Line ${i + 1}, price`} value={l.price} onValue={(price) => line(l.id, { price })} suffix={invoice.currency} /><span className="min-w-20 pr-1 text-right tabular-nums"><AnimatedCounter value={money(sum.each[i])} /></span></div>
                  </li>
                ))}
              </ul>
              <Button size="sm" variant="secondary" className="mt-2.5" onClick={() => { const id = `line-${++count.current}`; setAdded(id); set({ lines: [...invoice.lines, { id, text: "", quantity: 1, price: 0 }] }); }}><HugeiconsIcon icon={PlusSignIcon} aria-hidden /> Add a line</Button>
            </div>
            <div className="grid grid-cols-2 gap-3">{field("Discount", <NumberInput label="Discount" value={invoice.discount} max={100} suffix="%" onValue={(discount) => set({ discount })} />)}{field("Tax", <NumberInput label="Tax" value={invoice.tax} max={100} suffix="%" onValue={(tax) => set({ tax })} />)}</div>
            <Textarea label="Note" maxLength={200} value={invoice.note} onChange={(e) => set({ note: e.target.value })} />
            <div><h2 className={h}>Color</h2><div role="radiogroup" aria-label="Color" className="-ml-1 mt-2 flex gap-1">{COLORS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={invoice.color === c} aria-label={["Black", "Indigo", "Green", "Rust", "Plum"][i]} onClick={() => set({ color: c })} className={cn("grid size-8 place-items-center rounded-full border transition-colors", invoice.color === c ? "border-foreground" : "border-transparent hover:border-foreground/30", ring)}><span aria-hidden className="size-6 rounded-full border border-foreground/15" style={{ background: c }} /></button>)}</div></div>
          </div>
        </section>
        <section aria-label="Preview" className={cn("min-w-0 flex-1 overflow-auto bg-muted/60 p-4 sm:p-8", side === "edit" && "max-lg:hidden")}>
          {/* Paper stays white in dark mode: this is what the customer gets */}
          <article className="mx-auto flex min-h-[760px] max-w-[620px] flex-col border border-black/10 bg-white p-6 text-[#111] sm:p-10">
            <header className="flex items-start justify-between gap-6"><div className="[&_svg]:max-h-8">{from.logo}</div><div className="text-right"><p className="font-display text-2xl font-medium tracking-tight" style={{ color: invoice.color }}>Invoice</p><p className="mt-1 tabular-nums text-black/60">{invoice.number}</p></div></header>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div><p className="text-xs text-black/55">From</p><p className="mt-1 font-medium">{from.name}</p>{from.address.map((a) => <p key={a} className="text-black/60">{a}</p>)}</div>
              <div><p className="text-xs text-black/55">To</p><p className="mt-1 flex items-center gap-2 font-medium">{customer?.logo && <span aria-hidden className="grid size-4 place-items-center [&>*]:size-full">{customer.logo}</span>}{customer?.name}</p>{customer?.address.map((a) => <p key={a} className="text-black/60">{a}</p>)}</div>
            </div>
            <dl className="mt-8 flex gap-10 border-y border-black/10 py-3.5"><div><dt className="text-xs text-black/55">Date</dt><dd>{write(invoice.day, { month: "long", day: "numeric", year: "numeric" })}</dd></div><div><dt className="text-xs text-black/55">Pay before</dt><dd>{invoice.terms ? write(addDays(invoice.day, invoice.terms), { month: "long", day: "numeric", year: "numeric" }) : "On receipt"}</dd></div></dl>
            <table className="mt-6 w-full">
              <thead><tr className="text-left text-xs text-black/55"><th scope="col" className="pb-2 font-normal">Description</th><th scope="col" className="w-12 pb-2 text-right font-normal">Qty</th><th scope="col" className="w-24 pb-2 text-right font-normal max-sm:hidden">Price</th><th scope="col" className="w-28 pb-2 text-right font-normal">Amount</th></tr></thead>
              <tbody className="tabular-nums">{invoice.lines.map((l, i) => <tr key={l.id} className="border-t border-black/10 align-top"><td className={cn("break-words py-2.5 pr-3", !l.text.trim() && "text-black/40")}>{l.text || "New line"}</td><td className="py-2.5 text-right">{l.quantity}</td><td className="py-2.5 text-right max-sm:hidden">{money(l.price)}</td><td className="py-2.5 text-right"><AnimatedCounter value={money(sum.each[i])} /></td></tr>)}</tbody>
            </table>
            <dl className="ml-auto mt-4 grid w-full max-w-[260px] gap-2 border-t border-black/10 pt-4 tabular-nums">
              <div className="flex justify-between"><dt className="text-black/60">Subtotal</dt><dd><AnimatedCounter value={money(sum.subtotal)} /></dd></div>
              {invoice.discount > 0 && <div className="flex justify-between"><dt className="text-black/60">Discount, {invoice.discount}%</dt><dd><AnimatedCounter value={`−${money(sum.off)}`} /></dd></div>}
              {invoice.tax > 0 && <div className="flex justify-between"><dt className="text-black/60">Tax, {invoice.tax}%</dt><dd><AnimatedCounter value={money(sum.taxes)} /></dd></div>}
              <div className="mt-1 flex items-baseline justify-between border-t border-black/10 pt-3"><dt className="font-medium">Total</dt><dd className="text-xl font-medium tracking-tight" style={{ color: invoice.color }}><AnimatedCounter value={money(sum.total)} rollIn /></dd></div>
            </dl>
            {invoice.note && <p className="mt-auto whitespace-pre-line break-words pt-10 text-black/60">{invoice.note}</p>}
          </article>
        </section>
      </div>
      </>)}
    </AppShell>
  );
}
