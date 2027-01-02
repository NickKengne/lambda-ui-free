"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, CallIcon, Location01Icon, PlusSignIcon, Search01Icon, ShoppingBag02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface DeliveryAddress { id: string; label: string; street: string; /** Such as "Leave at the door". */ note?: string }
export interface DeliveryOrder {
  from: string;
  /** Such as Confirmed, Being cooked, On its way, Delivered. */
  steps: string[];
  /** Position of the current step, from 0. */
  step: number;
  /** Minutes left. */
  minutes: number;
  courier?: { name: string; detail: string };
}

export interface DeliveryNavbarProps {
  logo: React.ReactNode;
  addresses: DeliveryAddress[];
  address: string;
  onAddressChange: (id: string) => void;
  onAddAddress: () => void;
  mode: "delivery" | "pickup";
  onModeChange: (mode: "delivery" | "pickup") => void;
  onSearch: (query: string) => void;
  /** The order under way. Leave it out when there is none. */
  order?: DeliveryOrder | null;
  onCall?: () => void;
  /** The basket: how many things, and the sum already formatted. */
  basket: { count: number; total: string };
  onBasket: () => void;
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function OrderPill({ order, onCall }: { order: DeliveryOrder; onCall?: () => void }) {
  const reduced = useReducedMotion();
  const done = order.step >= order.steps.length - 1;
  const text = done ? order.steps[order.steps.length - 1] : `${order.minutes} min`;
  return (
    <Popover>
      <PopoverTrigger aria-label={`Order from ${order.from}: ${order.steps[order.step]}${done ? "" : `, ${order.minutes} minutes left`}`} className={cn("flex h-9 shrink-0 items-center gap-2 rounded-full border border-border pl-2 pr-3 transition-colors hover:bg-muted data-[state=open]:bg-muted", ring)}>
        <svg viewBox="0 0 20 20" aria-hidden className="size-5 -rotate-90 text-emerald-600 dark:text-emerald-400">
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".2" />
          <motion.circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: (order.step + 1) / order.steps.length }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 20 }} />
        </svg>
        <AnimatedCounter value={text} className="font-medium" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(300px,92vw)] p-4">
        <p className="text-xs text-muted-foreground">{order.from}</p>
        <p className="text-[15px] font-medium">{done ? order.steps[order.step] : <>Arrives in <AnimatedCounter value={order.minutes} /> min</>}</p>
        <ol className="mt-4">
          {order.steps.map((step, i) => {
            const past = i < order.step || done;
            return (
              <li key={step} aria-current={i === order.step ? "step" : undefined} className="relative flex items-center gap-3 pb-4 last:pb-0">
                {i < order.steps.length - 1 && <span aria-hidden className={cn("absolute left-[7.5px] top-4 h-full w-px", i < order.step ? "bg-foreground" : "bg-border")} />}
                <span aria-hidden className={cn("relative grid size-4 shrink-0 place-items-center rounded-full border", past ? "border-foreground bg-foreground text-background" : i === order.step ? "border-foreground bg-popover" : "border-border bg-popover")}>
                  {past ? <HugeiconsIcon icon={Tick02Icon} size={10} strokeWidth={3} /> : i === order.step && <span className="size-1.5 animate-pulse rounded-full bg-foreground motion-reduce:animate-none" />}
                </span>
                <span className={cn(i === order.step ? "font-medium" : i > order.step && "text-muted-foreground")}>{step}</span>
              </li>
            );
          })}
        </ol>
        {order.courier && (
          <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
            <Avatar name={order.courier.name} /><span className="min-w-0 flex-1"><span className="block truncate font-medium">{order.courier.name}</span><span className="block truncate text-xs text-muted-foreground">{order.courier.detail}</span></span>
            {onCall && <button type="button" aria-label={`Call ${order.courier.name}`} onClick={onCall} className={cn("grid size-8 place-items-center rounded-full border border-border transition-colors hover:bg-muted", ring)}><HugeiconsIcon icon={CallIcon} size={15} aria-hidden /></button>}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/** A navbar for food and grocery delivery: where it goes, delivery or pickup, search, the order under way with its minutes, and a basket that widens to show its total. */
export function DeliveryNavbar({ logo, addresses, address, onAddressChange, onAddAddress, mode, onModeChange, onSearch, order, onCall, basket, onBasket, className }: DeliveryNavbarProps) {
  const [q, setQ] = React.useState("");
  const reduced = useReducedMotion();
  const current = addresses.find((a) => a.id === address) ?? addresses[0];
  const field = (where: string) => (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) onSearch(q.trim()); }} className={cn("flex h-10 items-center gap-2 rounded-full bg-muted px-4 text-muted-foreground transition-shadow focus-within:ring-2 focus-within:ring-ring/40", where)}>
      <HugeiconsIcon icon={Search01Icon} size={16} aria-hidden />
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search food, shops and dishes" placeholder="Food, shops, dishes" className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground max-lg:text-base" />
    </form>
  );
  return (
    <header className={cn("w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <a href="/" aria-label="Home" className={cn("shrink-0 rounded-md max-sm:hidden", ring)}>{logo}</a>
        <Popover>
          <PopoverTrigger aria-label={`${mode === "delivery" ? "Deliver to" : "Near"} ${current.street}`} className={cn("group flex h-11 min-w-0 items-center gap-2.5 rounded-lg px-2 text-left transition-colors hover:bg-muted data-[state=open]:bg-muted sm:max-w-56", ring)}>
            <HugeiconsIcon icon={Location01Icon} size={18} aria-hidden className="shrink-0" />
            <span className="min-w-0"><span className="block text-xs leading-4 text-muted-foreground">{mode === "delivery" ? "Deliver to" : "Pick up near"}</span><span className="flex items-center gap-1 font-medium"><span className="truncate">{current.street}</span><HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" /></span></span>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[min(320px,92vw)] p-1.5">
            <ul aria-label="Your addresses">
              {addresses.map((a) => (
                <li key={a.id}><PopoverClose onClick={() => onAddressChange(a.id)} aria-current={a.id === address || undefined} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                  <span className="min-w-0 flex-1"><span className="block font-medium">{a.label}</span><span className="block truncate text-xs text-muted-foreground">{a.street}{a.note && `. ${a.note}`}</span></span>
                  {a.id === address && <HugeiconsIcon icon={Tick02Icon} size={15} aria-label="In use" />}
                </PopoverClose></li>
              ))}
            </ul>
            <PopoverClose onClick={onAddAddress} className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-border px-2.5 py-2.5 text-left text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground"><HugeiconsIcon icon={PlusSignIcon} size={14} aria-hidden />Add an address</PopoverClose>
          </PopoverContent>
        </Popover>
        <SegmentedControl aria-label="How to get it" value={mode} onValueChange={(v) => onModeChange(v as "delivery" | "pickup")} options={[{ value: "delivery", label: "Delivery" }, { value: "pickup", label: "Pickup" }]} className="shrink-0 max-md:hidden" />
        {field("flex-1 max-lg:hidden")}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {order && <OrderPill order={order} onCall={onCall} />}
          <button type="button" aria-label={basket.count ? `Basket, ${basket.count} ${basket.count === 1 ? "item" : "items"}, ${basket.total}` : "Basket, empty"} onClick={onBasket}
            className={cn("flex h-10 items-center rounded-full px-3 font-medium transition-colors focus-visible:ring-offset-2 focus-visible:ring-offset-background", ring, basket.count ? "bg-foreground text-background" : "bg-muted text-foreground hover:bg-muted/70")}>
            <HugeiconsIcon icon={ShoppingBag02Icon} size={17} aria-hidden />
            <AnimatePresence initial={false}>
              {basket.count > 0 && (
                <motion.span key="sum" aria-hidden initial={reduced ? false : { width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }} className="flex overflow-hidden whitespace-nowrap">
                  <span className="flex items-center gap-2 pl-2"><AnimatedCounter value={basket.count} /><span className="h-3.5 w-px bg-background/30 max-sm:hidden" /><AnimatedCounter value={basket.total} className="max-sm:hidden" /></span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2 px-3 pb-3 sm:px-6 lg:hidden">{field("min-w-0 flex-1")}</div>
    </header>
  );
}
