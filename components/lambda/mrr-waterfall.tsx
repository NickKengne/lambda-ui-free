"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { compact, useWidth } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";

export interface MrrMove { id: string; label: string; amount: number; accounts?: { name: string; amount: number; logo?: React.ReactNode }[] }

export interface MrrWaterfallProps { title: string; start: number; startLabel: string; endLabel: string; moves: MrrMove[]; format?: (value: number) => string; className?: string }

export function MrrWaterfall({ title, start, startLabel, endLabel, moves, format = compact, className }: MrrWaterfallProps) {
  const [ref, width] = useWidth();
  const [at, setAt] = React.useState(moves[0]?.id);
  const signed = (n: number) => `${n >= 0 ? "+" : "−"}${format(Math.abs(n))}`;
  let level = start;
  const bars = [{ id: "start", label: startLabel, from: 0, to: start }, ...moves.map((m) => ({ id: m.id, label: m.label, from: level, to: (level += m.amount) })), { id: "end", label: endLabel, from: 0, to: level }];
  // The totals are cut, so the moves are big enough to read
  const floor = Math.min(...bars.slice(1, -1).flatMap((b) => [b.from, b.to])) * 0.94;
  const top = Math.max(...bars.map((b) => Math.max(b.from, b.to)));
  const H = 190;
  const y = (v: number) => 22 + (1 - (Math.max(v, floor) - floor) / (top - floor || 1)) * (H - 24);
  const slot = width / bars.length;
  const bar = Math.min(56, slot * 0.66);
  const move = moves.find((m) => m.id === at);
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-baseline justify-between gap-3 px-4 pt-4"><h3 className="font-medium">{title}</h3><p className="tabular-nums"><span className="font-medium"><AnimatedCounter value={format(level)} rollIn /></span> <span className={level >= start ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}><AnimatedCounter value={signed(level - start)} rollIn /></span></p></header>
      <div ref={ref} className="relative mx-4 mt-2" style={{ height: H + 38 }}>
        <svg aria-hidden width="100%" height={H + 38} className="block overflow-visible">
          {bars.map((b, i) => {
            const x = slot * i + (slot - bar) / 2;
            const total = i === 0 || i === bars.length - 1;
            const up = b.to >= b.from;
            const t = y(Math.max(b.from, b.to));
            const h = Math.max(2, y(total ? floor : Math.min(b.from, b.to)) - t);
            return (
              <g key={b.id}>
                {i < bars.length - 1 && <line x1={x + bar} x2={x + slot} y1={y(b.to)} y2={y(b.to)} strokeDasharray="2 3" className="stroke-muted-foreground/60" />}
                <rect x={x} y={t} width={bar} height={h} rx={3} className={cn("transition-opacity", total ? "fill-foreground/70" : up ? "fill-emerald-600 dark:fill-emerald-500" : "fill-red-500", !total && at !== b.id && "opacity-60")} />
                <text x={x + bar / 2} y={t - 6} textAnchor="middle" className="fill-foreground text-[11px] tabular-nums">{total ? format(b.to) : signed(b.to - b.from)}</text>
                <text x={x + bar / 2} y={H + (slot < 64 && i % 2 ? 30 : 18)} textAnchor="middle" className="fill-muted-foreground text-[11px]">{b.label}</text>
              </g>
            );
          })}
        </svg>
        {moves.map((m, i) => <button key={m.id} type="button" aria-pressed={at === m.id} aria-label={`${m.label}, ${signed(m.amount)}`} onClick={() => setAt(m.id)} style={{ left: slot * (i + 1), width: slot }} className="absolute inset-y-0 rounded-md hover:bg-foreground/[.03] outline-none focus-visible:ring-2 focus-visible:ring-ring/40" />)}
      </div>
      {move?.accounts && (
        <div className="border-t border-border px-4 py-3" aria-live="polite">
          <h4 className="mb-1 text-xs text-muted-foreground">{move.label}, largest accounts</h4>
          <ul>{move.accounts.map((a) => <li key={a.name} className="flex h-8 items-center gap-2.5">{a.logo && <span aria-hidden className="grid size-4 place-items-center [&>*]:size-full">{a.logo}</span>}<span className="flex-1 truncate">{a.name}</span><span className="tabular-nums text-muted-foreground">{signed(a.amount)}</span></li>)}</ul>
        </div>
      )}
    </section>
  );
}
