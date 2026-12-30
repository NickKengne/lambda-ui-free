"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Badge } from "@/components/lambda/badge";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface BillingInvoice { id: string; date: string; amount: string; status: "Paid" | "Due" | "Failed" }

export interface BillingOverviewProps {
  plan: { name: string; price: string; renews: string };
  usage: { label: string; used: number; limit: number; format?: (n: number) => string }[];
  card: { brand: string; last4: string; expires: string; logo?: React.ReactNode };
  invoices: BillingInvoice[];
  onChangePlan: () => void;
  onChangeCard: () => void;
  onDownload: (id: string) => void;
  className?: string;
}

export function BillingOverview({ plan, usage, card, invoices, onChangePlan, onChangeCard, onDownload, className }: BillingOverviewProps) {
  return (
    <section aria-label="Billing" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="grid sm:grid-cols-2">
        <div className="border-b border-border p-4 sm:border-r">
          <h3 className="text-muted-foreground">Plan</h3>
          <p className="mt-1 text-base font-medium">{plan.name}</p><p className="text-xs text-muted-foreground">{plan.price}, renews {plan.renews}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={onChangePlan}>Change plan</Button>
        </div>
        <div className="border-b border-border p-4">
          <h3 className="text-muted-foreground">Card</h3>
          <p className="mt-1 flex h-6 items-center gap-2.5 text-base font-medium">{card.logo && <span aria-hidden className="[&>*]:h-6 [&>*]:w-8">{card.logo}</span>}<span className="sr-only">{card.brand} ending in </span><span className="tabular-nums">•••• {card.last4}</span></p><p className="text-xs text-muted-foreground">Expires {card.expires}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={onChangeCard}>Change card</Button>
        </div>
      </div>
      <ul className="grid gap-4 border-b border-border p-4">
        {usage.map((u) => {
          const share = Math.min(1, u.used / u.limit);
          const f = u.format ?? ((n: number) => n.toLocaleString("en-US"));
          return <li key={u.label}><div className="flex justify-between gap-3"><span>{u.label}</span><span className="tabular-nums text-muted-foreground"><AnimatedCounter value={f(u.used)} rollIn /> of {f(u.limit)}</span></div><div aria-hidden className="mt-2 h-1 rounded-full bg-foreground/10"><div className={cn("h-full rounded-full", share >= 0.9 ? "bg-red-500" : share >= 0.75 ? "bg-amber-500" : "bg-foreground")} style={{ width: `${share * 100}%` }} /></div>{share >= 0.9 && <p className="mt-1.5 text-xs text-muted-foreground">Almost used up</p>}</li>;
        })}
      </ul>
      <table className="w-full">
        <caption className="px-4 pb-1 pt-4 text-left text-muted-foreground">Invoices</caption>
        <thead className="sr-only"><tr><th>Date</th><th>Number</th><th>Status</th><th>Amount</th><th>File</th></tr></thead>
        <tbody className="divide-y divide-border">
          {invoices.map((i) => (
            <tr key={i.id}>
              <td className="py-2.5 pl-4">{i.date}</td><td className="hidden tabular-nums text-muted-foreground sm:table-cell">{i.id}</td>
              <td><Badge tone={i.status === "Paid" ? "success" : i.status === "Due" ? "warning" : "danger"}>{i.status}</Badge></td>
              <td className="text-right tabular-nums">{i.amount}</td>
              <td className="w-14 pr-3 text-right"><button type="button" aria-label={`Download ${i.id}`} onClick={() => onDownload(i.id)} className="inline-grid size-7 place-items-center rounded-md align-middle text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Download01Icon} aria-hidden className="size-3.5" /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
