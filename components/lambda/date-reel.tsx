"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DateReelProps {
  value: Date;
  onChange: (date: Date) => void;
  /** First and last year on the reel. */
  years?: [number, number];
  locale?: string;
  className?: string;
}

const ROW = 36;

function Reel({ items, index, onIndex, label }: { items: string[]; index: number; onIndex: (i: number) => void; label: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const settle = React.useRef<number | undefined>(undefined);
  const user = React.useRef(false);
  React.useEffect(() => {
    const el = ref.current; if (!el || user.current) return;
    el.scrollTo({ top: index * ROW, behavior: el.scrollTop === 0 && index > 0 ? "auto" : "smooth" });
  }, [index]);
  return (
    <div role="spinbutton" tabIndex={0} aria-label={label} aria-valuetext={items[index]} aria-valuenow={index} aria-valuemin={0} aria-valuemax={items.length - 1}
      onKeyDown={(e) => { const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[e.key]; if (by) { e.preventDefault(); user.current = false; onIndex(Math.max(0, Math.min(items.length - 1, index + by))); } }}
      className="relative flex-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
      <div ref={ref} className="h-[180px] snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: "linear-gradient(transparent, #000 35%, #000 65%, transparent)", WebkitMaskImage: "linear-gradient(transparent, #000 35%, #000 65%, transparent)" }}
        onScroll={(e) => {
          user.current = true; const el = e.currentTarget;
          window.clearTimeout(settle.current);
          settle.current = window.setTimeout(() => { const i = Math.round(el.scrollTop / ROW); user.current = false; if (i !== index) onIndex(Math.max(0, Math.min(items.length - 1, i))); }, 90);
        }}>
        <div style={{ height: 72 }} />
        {items.map((t, i) => (
          <button key={t + i} type="button" tabIndex={-1} onClick={() => { user.current = false; onIndex(i); }}
            className={cn("flex w-full snap-center items-center justify-center text-[17px] tabular-nums transition-colors", i === index ? "font-medium text-foreground" : "text-muted-foreground")} style={{ height: ROW }}>{t}</button>
        ))}
        <div style={{ height: 72 }} />
      </div>
    </div>
  );
}

/** A date picked on three reels, month, day and year, that scroll and snap like a wheel. Arrow keys move each reel and the day clamps to the month. */
export function DateReel({ value, onChange, years: given, locale = "en-US", className }: DateReelProps) {
  const [middle] = React.useState(() => value.getFullYear());
  const years = given ?? [middle - 5, middle + 5];
  const months = React.useMemo(() => Array.from({ length: 12 }, (_, m) => new Date(2000, m, 1).toLocaleDateString(locale, { month: "long" })), [locale]);
  const y = value.getFullYear(), m = value.getMonth(), d = value.getDate();
  const daysIn = new Date(y, m + 1, 0).getDate();
  const yearList = Array.from({ length: years[1] - years[0] + 1 }, (_, i) => String(years[0] + i));
  const set = (ny: number, nm: number, nd: number) => onChange(new Date(ny, nm, Math.min(nd, new Date(ny, nm + 1, 0).getDate())));
  return (
    <div className={cn("w-full max-w-xs rounded-2xl border border-border bg-background p-2 text-foreground", className)} role="group" aria-label="Date">
      <div className="relative flex gap-1">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-lg bg-muted" style={{ height: ROW }} />
        <div className="relative flex w-full gap-1">
          <Reel label="Month" items={months} index={m} onIndex={(i) => set(y, i, d)} />
          <Reel label="Day" items={Array.from({ length: daysIn }, (_, i) => String(i + 1))} index={d - 1} onIndex={(i) => set(y, m, i + 1)} />
          <Reel label="Year" items={yearList} index={Math.max(0, yearList.indexOf(String(y)))} onIndex={(i) => set(Number(yearList[i]), m, d)} />
        </div>
      </div>
      <p className="px-2 pb-1 pt-2 text-center text-[12px] text-muted-foreground" aria-live="polite">{value.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
    </div>
  );
}
