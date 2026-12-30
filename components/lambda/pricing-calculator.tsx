"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { compact } from "@/components/lambda/chart-kit";
import { Slider } from "@/components/lambda/slider";
import { cn } from "@/lib/utils";

export interface PriceMeter { id: string; label: string; /** Stops of the slider, smallest first. */ steps: number[]; included: number; /** Price of one unit after what is included. Cheaper tiers start at "from". */ tiers: { from: number; price: number }[]; format?: (value: number) => string }

export interface PricingCalculatorProps { base: { label: string; price: number }; meters: PriceMeter[]; currency?: string; onStart: (values: Record<string, number>) => void; action?: string; className?: string }

/** Each unit is billed at the price of its own tier. */
export function meterCost(meter: PriceMeter, value: number) {
  return meter.tiers.reduce((sum, tier, i) => {
    const start = Math.max(tier.from, meter.included);
    const end = Math.min(value, meter.tiers[i + 1]?.from ?? Infinity);
    return sum + Math.max(0, end - start) * tier.price;
  }, 0);
}

export function PricingCalculator({ base, meters, currency = "USD", onStart, action = "Start", className }: PricingCalculatorProps) {
  const [at, setAt] = React.useState<Record<string, number>>(() => Object.fromEntries(meters.map((m) => [m.id, Math.min(1, m.steps.length - 1)])));
  const money = (n: number, digits = 2) => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const lines = meters.map((m) => { const value = m.steps[at[m.id]]; return { m, value, f: m.format ?? compact, cost: meterCost(m, value) }; });
  const total = base.price + lines.reduce((n, l) => n + l.cost, 0);
  return (
    <section aria-label="Price calculator" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground grid md:grid-cols-[1fr_260px]", className)}>
      <div className="grid content-center gap-7 p-5">
        {lines.map(({ m, value, f }) => <div key={m.id}><div className="mb-3 flex items-baseline justify-between gap-3"><span>{m.label}</span><span className="text-sm font-medium tabular-nums"><AnimatedCounter value={f(value)} /></span></div><Slider bubble={false} aria-label={m.label} min={0} max={m.steps.length - 1} step={1} value={[at[m.id]]} format={(i) => f(m.steps[i])} onValueChange={([i]) => setAt({ ...at, [m.id]: i })} /><p className="mt-2 text-xs text-muted-foreground">{f(m.included)} included</p></div>)}
      </div>
      <div className="flex flex-col border-t border-border bg-muted/40 p-5 md:border-l md:border-t-0">
        <p className="text-muted-foreground">Estimated</p><p role="status" className="mt-1 text-3xl font-medium tabular-nums tracking-tight"><AnimatedCounter value={money(total)} /></p><p className="text-xs text-muted-foreground">per month</p>
        <dl className="mb-6 mt-5 grid gap-2 border-t border-border pt-4"><div className="flex justify-between gap-3"><dt className="text-muted-foreground">{base.label}</dt><dd className="tabular-nums">{money(base.price)}</dd></div>{lines.map((l) => <div key={l.m.id} className="flex justify-between gap-3"><dt className="text-muted-foreground">{l.m.label}</dt><dd className="tabular-nums"><AnimatedCounter value={l.cost ? money(l.cost) : "Included"} /></dd></div>)}</dl>
        <Button size="lg" className="mt-auto w-full" onClick={() => onStart(Object.fromEntries(lines.map((l) => [l.m.id, l.value])))}>{action}</Button>
      </div>
    </section>
  );
}
