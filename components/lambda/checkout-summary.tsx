"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface CheckoutLine { id: string; name: string; detail?: string; price: number; quantity: number; image?: React.ReactNode; /** Shows buttons to change how many. */ editable?: boolean }

export interface CheckoutSummaryProps { lines: CheckoutLine[]; currency?: string; /** 0.2 for 20%. */ taxRate?: number; onQuantity?: (id: string, quantity: number) => void; /** Return a share off, 0.1 for 10%. Throw an Error to refuse the code. */ onCode?: (code: string) => Promise<number>; onPay: () => Promise<void>; methods?: React.ReactNode; className?: string }

export function CheckoutSummary({ lines, currency = "USD", taxRate = 0, onQuantity, onCode, onPay, methods, className }: CheckoutSummaryProps) {
  const [code, setCode] = React.useState("");
  const [off, setOff] = React.useState<{ code: string; share: number } | null>(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState<"code" | "pay" | null>(null);
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);
  const cents = (n: number) => Math.round(n * 100) / 100;
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0);
  const discount = cents(subtotal * (off?.share ?? 0));
  const tax = cents((subtotal - discount) * taxRate);
  const row = "flex justify-between gap-3";
  const attempt = async (what: "code" | "pay", work: () => Promise<void>, fallback: string) => { setBusy(what); setError(""); try { await work(); } catch (reason) { setError(reason instanceof Error ? reason.message : fallback); } setBusy(null); };
  return (
    <section aria-label="Order summary" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground max-w-sm", className)}>
      <ul className="divide-y divide-border px-4">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 py-3.5">
            {l.image && <span aria-hidden className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-border [&>img]:size-full [&>img]:object-cover [&>svg]:size-5">{l.image}</span>}
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{l.name}</p>{l.detail && <p className="truncate text-xs text-muted-foreground">{l.detail}</p>}
              {l.editable && onQuantity && <div role="group" aria-label={`Quantity of ${l.name}`} className="mt-1.5 flex w-fit items-center rounded-md border border-border"><button type="button" aria-label="One less" disabled={l.quantity <= 1} onClick={() => onQuantity(l.id, l.quantity - 1)} className="grid size-6 place-items-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={MinusSignIcon} aria-hidden className="size-3" /></button><span aria-live="polite" className="min-w-5 text-center text-xs tabular-nums"><AnimatedCounter value={l.quantity} /></span><button type="button" aria-label="One more" onClick={() => onQuantity(l.id, l.quantity + 1)} className="grid size-6 place-items-center rounded-md text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3" /></button></div>}
            </div>
            <span className="tabular-nums"><AnimatedCounter value={money(l.price * l.quantity)} /></span>
          </li>
        ))}
      </ul>
      {onCode && !off && <form onSubmit={(e) => { e.preventDefault(); const c = code.trim(); if (c) attempt("code", async () => { const share = await onCode(c); setOff({ code: c.toUpperCase(), share }); }, "This code does not work."); }} className="flex gap-2 px-4 pb-4"><input aria-label="Discount code" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} className={cn(fieldClass, "h-8")} /><Button type="submit" variant="secondary" disabled={!code.trim()} loading={busy === "code"}>Apply</Button></form>}
      <dl className="grid gap-2 border-t border-border p-4 tabular-nums">
        <div className={row}><dt className="text-muted-foreground">Subtotal</dt><dd><AnimatedCounter value={money(subtotal)} /></dd></div>
        {off && <div className={row}><dt className="text-muted-foreground">{off.code}, {Math.round(off.share * 100)}% off <button type="button" onClick={() => { setOff(null); setCode(""); }} className="rounded underline underline-offset-2 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40">Remove</button></dt><dd><AnimatedCounter value={`−${money(discount)}`} /></dd></div>}
        {taxRate > 0 && <div className={row}><dt className="text-muted-foreground">Tax</dt><dd><AnimatedCounter value={money(tax)} /></dd></div>}
        <div className={cn(row, "mt-1 border-t border-border pt-3 text-sm font-medium")}><dt>Total</dt><dd><AnimatedCounter value={money(subtotal - discount + tax)} /></dd></div>
      </dl>
      <div className="px-4 pb-4">{error && <p role="alert" className="mb-3 text-red-600 dark:text-red-400">{error}</p>}<Button size="lg" className="w-full" loading={busy === "pay"} onClick={() => attempt("pay", onPay, "The payment did not go through.")}><span>Pay <AnimatedCounter value={money(subtotal - discount + tax)} /></span></Button>{methods && <div className="mt-3 flex h-5 items-center justify-center gap-2.5 text-muted-foreground [&>svg]:h-5 [&>svg]:w-auto">{methods}</div>}</div>
    </section>
  );
}
