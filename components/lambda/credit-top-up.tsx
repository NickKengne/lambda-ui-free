"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { Switch } from "@/components/lambda/switch";
import { cn } from "@/lib/utils";

export interface CreditTopUpProps { balance: number; /** Credits used each day, on average. */ perDay: number; packs: { credits: number; price: number }[]; currency?: string; card: { label: string; logo?: React.ReactNode }; onBuy: (credits: number) => Promise<void>; auto: boolean; onAutoChange: (on: boolean) => void; /** Balance that starts an automatic top-up. */ autoAt?: number; className?: string }

export function CreditTopUp({ balance, perDay, packs, currency = "USD", card, onBuy, auto, onAutoChange, autoAt, className }: CreditTopUpProps) {
  const [pick, setPick] = React.useState(Math.min(1, packs.length - 1));
  const [phase, setPhase] = React.useState<"idle" | "buying" | "done" | "error">("idle");
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const pack = packs[pick];
  const days = (credits: number) => (perDay ? Math.floor(credits / perDay) : 0);
  const unit = packs[0].price / packs[0].credits;
  return (
    <section aria-label="Credits" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground max-w-md", className)}>
      <header className="p-4"><p className="text-muted-foreground">Credits left</p><p className="mt-1 text-2xl font-medium tabular-nums tracking-tight"><AnimatedCounter value={balance} rollIn /></p><p className={cn("mt-0.5 text-xs", days(balance) < 7 ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}><AnimatedCounter value={`About ${days(balance)} days at your pace`} /></p></header>
      <fieldset className="border-t border-border p-4">
        <legend className="sr-only">Pack</legend>
        <div className="grid grid-cols-3 gap-2">{packs.map((p, i) => { const save = Math.round((1 - p.price / p.credits / unit) * 100); return <label key={p.credits} className={cn("relative cursor-pointer rounded-lg border p-3 transition-colors focus-within:ring-2 focus-within:ring-ring/40", i === pick ? "border-foreground bg-muted/50" : "border-border hover:border-foreground/30")}><input type="radio" name="pack" checked={i === pick} onChange={() => { setPick(i); setPhase("idle"); }} className="sr-only" /><span className="block font-medium tabular-nums">{p.credits.toLocaleString("en-US")}</span><span className="block tabular-nums text-muted-foreground">{money(p.price)}</span><span className="mt-1 block min-h-4 text-xs text-emerald-700 dark:text-emerald-400">{save > 0 && `Save ${save}%`}</span></label>; })}</div>
        <p role="status" className={cn("mt-3 text-xs", phase === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{phase === "done" ? "Added. Your credits are ready." : phase === "error" ? "The payment did not go through." : <AnimatedCounter value={`Adds about ${days(pack.credits)} days`} />}</p>
      </fieldset>
      <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3"><div><p>Top up by itself</p><p className="text-xs text-muted-foreground">{autoAt !== undefined ? `When you go under ${autoAt.toLocaleString("en-US")} credits` : "When you are almost out"}</p></div><Switch aria-label="Top up by itself" checked={auto} onCheckedChange={onAutoChange} /></div>
      <footer className="flex items-center justify-between gap-3 border-t border-border p-3 pl-4"><span className="flex min-w-0 items-center gap-2 text-muted-foreground">{card.logo && <span aria-hidden className="grid h-5 w-7 place-items-center text-foreground [&>*]:size-full">{card.logo}</span>}<span className="truncate">{card.label}</span></span><Button loading={phase === "buying"} onClick={async () => { setPhase("buying"); try { await onBuy(pack.credits); setPhase("done"); } catch { setPhase("error"); } }}><span>Buy for <AnimatedCounter value={money(pack.price)} /></span></Button></footer>
    </section>
  );
}
