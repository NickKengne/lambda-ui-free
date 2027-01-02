"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Search01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { StatusDot } from "@/components/lambda/status-dot";
import { cn } from "@/lib/utils";

export interface Market { symbol: string; name: string; logo?: React.ReactNode; price: number; /** In percent, since yesterday. */ change: number; high: number; low: number; /** Already formatted, such as "$4.2M". */ volume: string }

export interface MarketNavbarProps {
  logo: React.ReactNode;
  markets: Market[];
  /** The symbol on screen. */
  market: string;
  onMarketChange: (symbol: string) => void;
  favorites: string[];
  onFavoritesChange: (symbols: string[]) => void;
  /** Delay of the price feed in ms. Null when it is cut. */
  latency: number | null;
  /** What the account is worth, already formatted. */
  equity: string;
  onDeposit: () => void;
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const UP = "text-emerald-600 dark:text-emerald-400";
const DOWN = "text-red-600 dark:text-red-400";
const price = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const percent = (n: number) => `${n > 0 ? "+" : n < 0 ? "-" : ""}${Math.abs(n).toFixed(2)}%`;
const tone = (n: number) => (n > 0 ? UP : n < 0 ? DOWN : "text-muted-foreground");

/** The price, tinted for a moment in the color of its last move. */
function LastPrice({ symbol, value }: { symbol: string; value: number }) {
  const el = React.useRef<HTMLSpanElement>(null);
  const before = React.useRef({ symbol, value });
  React.useEffect(() => {
    const last = before.current;
    before.current = { symbol, value };
    if (last.symbol !== symbol || last.value === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const color = value > last.value ? "rgb(16 185 129 / .22)" : "rgb(239 68 68 / .2)";
    el.current?.animate([{ backgroundColor: color }, { backgroundColor: "transparent" }], { duration: 700, easing: "ease-out" });
  }, [symbol, value]);
  return <span ref={el} className="-mx-1.5 rounded-md px-1.5 text-[17px] font-medium leading-6"><AnimatedCounter key={symbol} value={price(value)} /></span>;
}

function Picker({ markets, market, onMarketChange, favorites, onFavoritesChange }: Pick<MarketNavbarProps, "markets" | "market" | "onMarketChange" | "favorites" | "onFavoritesChange">) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [starred, setStarred] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const list = React.useRef<HTMLUListElement>(null);
  const id = React.useId();
  const current = markets.find((m) => m.symbol === market) ?? markets[0];
  const shown = markets.filter((m) => (!starred || favorites.includes(m.symbol)) && `${m.symbol} ${m.name}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pick = (symbol: string) => { onMarketChange(symbol); setOpen(false); };
  const move = (next: number) => { setAt(next); list.current?.children[next]?.scrollIntoView({ block: "nearest" }); };
  const tab = (on: boolean) => cn("relative h-7 rounded-md px-2.5 transition-colors", ring, on ? "text-foreground" : "text-muted-foreground hover:text-foreground");

  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setQ(""); setAt(0); }}>
      <PopoverTrigger aria-label={`Market: ${current.symbol}, ${current.name}`} className={cn("group flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-2 text-left transition-colors hover:bg-muted data-[state=open]:bg-muted", ring)}>
        {current.logo && <span className="grid size-5 shrink-0 place-items-center [&>*]:size-full">{current.logo}</span>}
        <span><span className="flex items-center gap-1 text-[15px] font-medium leading-5">{current.symbol}<HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></span><span className="block text-[11px] leading-4 text-muted-foreground">{current.name}</span></span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(380px,94vw)] p-0">
        <label className="flex h-11 items-center gap-2.5 border-b border-border px-3.5 text-muted-foreground">
          <HugeiconsIcon icon={Search01Icon} size={15} aria-hidden />
          <input role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={shown[at] ? `${id}-${shown[at].symbol}` : undefined} aria-label="Search a market" placeholder="Search a market" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && shown[at]) pick(shown[at].symbol);
              if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || !shown.length) return;
              e.preventDefault();
              move((at + (e.key === "ArrowDown" ? 1 : shown.length - 1)) % shown.length);
            }} className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground max-sm:text-base" />
        </label>
        <div role="group" aria-label="Show" className="relative mx-2 mt-2 flex w-fit">
          <SlidingHighlight target="[aria-pressed=true]" className="rounded-md bg-muted" />
          <button type="button" aria-pressed={!starred} onClick={() => { setStarred(false); setAt(0); }} className={tab(!starred)}>All</button>
          <button type="button" aria-pressed={starred} onClick={() => { setStarred(true); setAt(0); }} className={tab(starred)}>Favorites</button>
        </div>
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Markets" className="max-h-72 overflow-y-auto p-1.5">
          {shown.map((m, i) => {
            const star = favorites.includes(m.symbol);
            return (
              <li key={m.symbol} id={`${id}-${m.symbol}`} role="option" aria-selected={m.symbol === market} onPointerMove={() => setAt(i)} onClick={() => pick(m.symbol)} className={cn("flex cursor-default items-center gap-2.5 rounded-lg py-1.5 pl-1 pr-2.5", i === at && "bg-muted")}>
                <button type="button" tabIndex={-1} aria-label={star ? `Remove ${m.symbol} from favorites` : `Add ${m.symbol} to favorites`} aria-pressed={star} onClick={(e) => { e.stopPropagation(); onFavoritesChange(star ? favorites.filter((f) => f !== m.symbol) : [...favorites, m.symbol]); }} className={cn("grid size-7 place-items-center rounded-md transition-colors", star ? "text-amber-500 [&_path]:fill-current" : "text-muted-foreground/50 hover:text-foreground")}><HugeiconsIcon icon={StarIcon} size={14} aria-hidden /></button>
                {m.logo && <span className="grid size-5 shrink-0 place-items-center [&>*]:size-full">{m.logo}</span>}
                <span className="min-w-0 flex-1"><span className="block font-medium leading-4">{m.symbol}</span><span className="block truncate text-xs text-muted-foreground">{m.name}</span></span>
                <span className="text-right tabular-nums"><span className="block leading-4">{price(m.price)}</span><span className={cn("block text-xs", tone(m.change))}>{percent(m.change)}</span></span>
              </li>
            );
          })}
          {!shown.length && <li role="presentation" className="px-3 py-8 text-center text-muted-foreground">{starred && !q ? "Star a market to keep it here." : "No market matches."}</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** A navbar for a trading app: a market picker with search and favorites, the last price tinted by its move, the day in figures, the state of the feed, the account, and a tape of the other markets that stops under the pointer. */
export function MarketNavbar({ logo, markets, market, onMarketChange, favorites, onFavoritesChange, latency, equity, onDeposit, className }: MarketNavbarProps) {
  const current = markets.find((m) => m.symbol === market) ?? markets[0];
  const others = markets.filter((m) => m.symbol !== current.symbol);
  const tape = React.useRef<HTMLDivElement>(null);
  // Runs on the element itself, so nothing has to be added to a Tailwind config
  React.useEffect(() => {
    const el = tape.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const run = el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], { duration: others.length * 6500, iterations: Infinity });
    const stop = () => run.pause();
    const go = () => { if (!el.matches(":hover") && !el.contains(document.activeElement)) run.play(); };
    el.addEventListener("pointerenter", stop);
    el.addEventListener("pointerleave", go);
    el.addEventListener("focusin", stop);
    el.addEventListener("focusout", go);
    return () => {
      run.cancel();
      el.removeEventListener("pointerenter", stop);
      el.removeEventListener("pointerleave", go);
      el.removeEventListener("focusin", stop);
      el.removeEventListener("focusout", go);
    };
  }, [others.length]);
  const feed = latency === null ? { tone: "danger" as const, text: "Feed cut" } : latency > 250 ? { tone: "warning" as const, text: `${latency} ms` } : { tone: "success" as const, text: `${latency} ms` };

  return (
    <header className={cn("w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex h-14 items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <a href="/" aria-label="Home" className={cn("grid size-8 shrink-0 place-items-center rounded-lg max-sm:hidden", ring)}>{logo}</a>
        <span aria-hidden className="h-6 w-px bg-border max-sm:hidden" />
        <Picker markets={markets} market={market} onMarketChange={onMarketChange} favorites={favorites} onFavoritesChange={onFavoritesChange} />
        <div className="shrink-0">
          <LastPrice symbol={current.symbol} value={current.price} />
          <span className={cn("block text-[11px] leading-4", tone(current.change))}><AnimatedCounter value={percent(current.change)} /></span>
        </div>
        <dl className="flex min-w-0 gap-6 overflow-hidden pl-2 max-lg:hidden">
          {[["High today", price(current.high)], ["Low today", price(current.low)], ["Volume", current.volume]].map(([label, value]) => <div key={label} className="shrink-0"><dt className="text-[11px] leading-4 text-muted-foreground">{label}</dt><dd className="leading-5 tabular-nums">{value}</dd></div>)}
        </dl>
        <div className="ml-auto flex shrink-0 items-center gap-4">
          <StatusDot tone={feed.tone} live={latency !== null} aria-label={latency === null ? "The price feed is cut" : `Price feed, ${latency} milliseconds behind`} className="text-xs tabular-nums text-muted-foreground max-md:hidden">{feed.text}</StatusDot>
          <div className="text-right max-md:hidden"><span className="block text-[11px] leading-4 text-muted-foreground">Account</span><AnimatedCounter value={equity} className="font-medium leading-5" /></div>
          <button type="button" onClick={onDeposit} className={cn("h-8 rounded-lg bg-foreground px-3.5 font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background", ring)}>Deposit</button>
        </div>
      </div>
      <nav aria-label="Other markets" className="overflow-hidden border-t border-border [mask-image:linear-gradient(90deg,transparent,#000_3%,#000_97%,transparent)] motion-reduce:overflow-x-auto">
        <div ref={tape} className="flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className={cn("flex min-w-[50vw]", copy === 1 && "motion-reduce:hidden")}>
              {others.map((m) => (
                <li key={m.symbol}><button type="button" tabIndex={copy ? -1 : undefined} onClick={() => onMarketChange(m.symbol)} className={cn("flex h-8 items-center gap-2 px-4 text-xs tabular-nums transition-colors hover:bg-muted focus-visible:ring-inset", ring)}>
                  <span className="font-medium">{m.symbol}</span><span className="text-muted-foreground">{price(m.price)}</span><span className={tone(m.change)}>{percent(m.change)}</span>
                </button></li>
              ))}
            </ul>
          ))}
        </div>
      </nav>
    </header>
  );
}
