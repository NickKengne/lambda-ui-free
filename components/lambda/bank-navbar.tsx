"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface BankAccount { id: string; name: string; /** The last digits. */ number: string; balance: number; /** Such as "EUR". */ currency: string; /** What came in or went out today. */ today?: number }
export interface BankAction { id: string; label: string; detail?: string; icon: IconSvgElement }

export interface BankNavbarProps {
  logo: React.ReactNode;
  accounts: BankAccount[];
  account: string;
  onAccountChange: (id: string) => void;
  /** Hides every amount, for when someone is looking. */
  hidden: boolean;
  onHiddenChange: (hidden: boolean) => void;
  /** All accounts together, already formatted. */
  total?: string;
  tabs: { id: string; label: string; /** Things waiting there. */ count?: number }[];
  tab: string;
  onTabChange: (id: string) => void;
  actions: BankAction[];
  onAction: (id: string) => void;
  user: { name: string };
  className?: string;
}

const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
const money = (n: number, currency: string, signed = false) => n.toLocaleString("en-US", { style: "currency", currency, signDisplay: signed ? "exceptZero" : "auto" });

/** The digits blur out of reach. Screen readers are told that the amount is hidden. */
function Amount({ text, hidden, className }: { text: string; hidden: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex tabular-nums", className)}>
      {hidden && <span className="sr-only">Amount hidden</span>}
      <span aria-hidden={hidden || undefined} className={cn("transition-[filter,opacity] duration-300 motion-reduce:transition-none", hidden && "select-none opacity-60 blur-[6px]")}>
        {/* The real amount is not in the page while it is hidden */}
        <AnimatedCounter value={hidden ? text.replace(/\d/g, "8") : text} />
      </span>
    </span>
  );
}

/** A navbar for a bank: the account in use with its balance, a switcher with the total, an eye that hides every amount, tabs with what is waiting, and one button to move money. */
export function BankNavbar({ logo, accounts, account, onAccountChange, hidden, onHiddenChange, total, tabs, tab, onTabChange, actions, onAction, user, className }: BankNavbarProps) {
  const current = accounts.find((a) => a.id === account) ?? accounts[0];
  return (
    <header className={cn("w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <a href="/" aria-label="Home" className={cn("shrink-0 rounded-md max-sm:hidden", ring)}>{logo}</a>
        <span aria-hidden className="h-6 w-px bg-border max-sm:hidden" />
        <div className="flex min-w-0 items-center gap-1">
          <Popover>
            <PopoverTrigger aria-label={`Account: ${current.name}, ending in ${current.number}`} className={cn("group flex h-11 min-w-0 items-center gap-3 rounded-lg px-2 text-left transition-colors hover:bg-muted data-[state=open]:bg-muted", ring)}>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><span className="truncate">{current.name}</span><HugeiconsIcon icon={ArrowDown01Icon} size={12} aria-hidden className="shrink-0 transition-transform group-data-[state=open]:rotate-180" /></span>
                <Amount text={money(current.balance, current.currency)} hidden={hidden} className="text-[15px] font-medium leading-5" />
              </span>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[min(340px,92vw)] p-1.5">
              <ul aria-label="Accounts">
                {accounts.map((a) => (
                  <li key={a.id}>
                    <PopoverClose onClick={() => onAccountChange(a.id)} aria-current={a.id === current.id || undefined} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                      <span className="grid size-4 shrink-0 place-items-center">{a.id === current.id && <HugeiconsIcon icon={Tick02Icon} size={15} aria-hidden />}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate font-medium">{a.name}</span><span className="block text-xs text-muted-foreground">{a.currency}, ending in {a.number}</span></span>
                      <span className="grid justify-items-end">
                        <Amount text={money(a.balance, a.currency)} hidden={hidden} className="font-medium" />
                        {!!a.today && <Amount text={`${money(a.today, a.currency, true)} today`} hidden={hidden} className={cn("text-xs", a.today > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")} />}
                      </span>
                    </PopoverClose>
                  </li>
                ))}
              </ul>
              {total && <p className="mt-1.5 flex items-center justify-between border-t border-border px-2.5 pb-1 pt-2.5"><span className="text-muted-foreground">All accounts</span><Amount text={total} hidden={hidden} className="font-medium" /></p>}
            </PopoverContent>
          </Popover>
          <button type="button" aria-label={hidden ? "Show amounts" : "Hide amounts"} aria-pressed={hidden} onClick={() => onHiddenChange(!hidden)} className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", ring)}><HugeiconsIcon icon={hidden ? ViewOffSlashIcon : ViewIcon} size={16} aria-hidden /></button>
        </div>

        <nav aria-label="Main" className="relative ml-auto flex max-lg:hidden">
          <Tabs tabs={tabs} tab={tab} onTabChange={onTabChange} />
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3 lg:ml-4">
          <DropdownMenu>
            <DropdownMenuTrigger className={cn("group flex h-9 items-center gap-1.5 rounded-full bg-foreground pl-4 pr-3 font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background", ring)}>
              <span>Move <span className="max-sm:hidden">money</span></span><HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="transition-transform group-data-[state=open]:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {actions.map((a) => (
                <DropdownMenuItem key={a.id} onSelect={() => onAction(a.id)} icon={<HugeiconsIcon icon={a.icon} aria-hidden className="!size-4" />} className="gap-3 py-2">
                  <span><span className="block font-medium">{a.label}</span>{a.detail && <span className="block text-xs text-muted-foreground">{a.detail}</span>}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <a href="#account" aria-label="Your profile" className={cn("flex rounded-full", ring)}><Avatar name={user.name} /></a>
        </div>
      </div>
      <nav aria-label="Main" className="relative flex overflow-x-auto border-t border-border px-1 [scrollbar-width:none] lg:hidden">
        <Tabs tabs={tabs} tab={tab} onTabChange={onTabChange} />
      </nav>
    </header>
  );
}

function Tabs({ tabs, tab, onTabChange }: Pick<BankNavbarProps, "tabs" | "tab" | "onTabChange">) {
  return (
    <>
      <SlidingHighlight target="[aria-current=page]" className="after:absolute after:inset-x-3 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-foreground" />
      {tabs.map((t) => (
        <button key={t.id} type="button" aria-current={t.id === tab ? "page" : undefined} onClick={() => onTabChange(t.id)} className={cn("relative flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 transition-colors focus-visible:ring-inset lg:h-16", ring, t.id === tab ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
          {t.label}{!!t.count && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-muted px-1 text-[10px] font-medium text-foreground"><AnimatedCounter value={t.count} /></span>}
        </button>
      ))}
    </>
  );
}
