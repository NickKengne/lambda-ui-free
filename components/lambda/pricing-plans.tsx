"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { BillingToggle } from "@/components/lambda/billing-toggle";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface PricingPlan { id: string; name: string; tagline: string; /** Price for one month, for each way to pay. Leave out for "Talk to us". */ price?: { monthly: number; yearly: number }; features: string[]; action: string; featured?: boolean; current?: boolean }

export interface PricingPlansProps { plans: PricingPlan[]; currency?: string; per?: string; onChoose: (id: string, period: "monthly" | "yearly") => void; className?: string }

export function PricingPlans({ plans, currency = "USD", per = "month", onChoose, className }: PricingPlansProps) {
  const [period, setPeriod] = React.useState<"monthly" | "yearly">("yearly");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 });
  const saving = Math.max(...plans.map((p) => (p.price?.monthly ? Math.round((1 - p.price.yearly / p.price.monthly) * 100) : 0)));
  return (
    <section aria-label="Plans" className={cn("w-full text-[13px] text-foreground", className)}>
      <div className="mb-6 flex justify-center"><BillingToggle value={period} onValueChange={setPeriod} saving={saving > 0 ? `Save ${saving}%` : undefined} /></div>
      <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:auto-cols-fr md:grid-flow-col">
        {plans.map((p) => (
          <li key={p.id} className={cn("flex flex-col p-5", p.featured ? "bg-muted" : "bg-background")}>
            <h3 className="text-sm font-medium">{p.name}</h3><p className="mt-0.5 min-h-9 text-muted-foreground">{p.tagline}</p>
            <p className="mt-4 flex h-9 items-baseline gap-1.5 text-3xl font-medium tabular-nums tracking-tight">{p.price ? <><AnimatedCounter value={p.price[period]} format={{ style: "currency", currency, maximumFractionDigits: 0 }} />{p.price.monthly > 0 && <span className="text-xs font-normal tracking-normal text-muted-foreground">per {per}</span>}</> : <span className="text-xl">Talk to us</span>}</p>
            <p className="mt-1 min-h-4 text-xs text-muted-foreground">{p.price?.monthly ? (period === "yearly" ? <AnimatedCounter value={`${money.format(p.price.yearly * 12)} once a year`} /> : "Paid every month") : ""}</p>
            <Button size="lg" variant={p.featured ? "primary" : "secondary"} disabled={p.current} className="mt-4 w-full" onClick={() => onChoose(p.id, period)}>{p.current ? "Your plan" : p.action}</Button>
            <ul className="mt-5 grid gap-2">{p.features.map((f) => <li key={f} className="flex gap-2 leading-5"><HugeiconsIcon icon={Tick02Icon} aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{f}</li>)}</ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
