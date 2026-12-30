"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Add01Icon, ArrowDown01Icon, ArrowRight01Icon, ArrowUpDownIcon, Cancel01Icon, Logout01Icon, Menu01Icon, Settings01Icon, SidebarLeftIcon, Tick02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

/** A link that looks like a small Button. */
export const linkButton = cn("inline-flex h-7 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted [&_svg]:size-3.5", ring);

/** Days are written "2026-12-21" everywhere, so a time zone never moves them. */
export const toDate = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const toDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const addDays = (day: string, n: number) => {
  const date = toDate(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
};
/** Rounded, so a day of 23 or 25 hours still counts as one. */
export const daysBetween = (from: string, to: string) => Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86400000);
export const write = (day: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) => toDate(day).toLocaleDateString("en-US", options);

/** Shortcuts for a whole page. They stay quiet while someone types or while a menu is open. */
export function useKeys(keys: Record<string, () => void>) {
  const latest = React.useRef(keys);
  latest.current = keys;
  React.useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || document.querySelector("[role=menu],[role=dialog],[role=listbox]")) return;
      const run = latest.current[e.key];
      if (!run) return;
      e.preventDefault();
      run();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);
}

export interface AppPageProps {
  title: React.ReactNode;
  /** Right after the title, for example a count. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  /** Your own menu, for example a Sidebar. On phones it opens from a button. */
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** A menu on the left, one line at the top, and the work below. */
export function AppPage({ title, meta, actions, sidebar, children, className }: AppPageProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={cn("flex h-full min-h-[560px] w-full overflow-hidden bg-background text-[13px] text-foreground", className)}>
      {sidebar && <div className="hidden shrink-0 lg:block">{sidebar}</div>}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-4 py-2">
          {sidebar && (
            <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
              <DialogPrimitive.Trigger aria-label="Open the menu" className={cn("-ml-1.5 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden", ring)}><HugeiconsIcon icon={SidebarLeftIcon} aria-hidden className="size-4" /></DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content aria-describedby={undefined} onClick={(e) => (e.target as HTMLElement).closest("button:not([aria-expanded]),a") && setOpen(false)} className="fixed inset-y-0 left-0 z-50 bg-background shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none">
                  <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
                  {sidebar}
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          )}
          <h1 className="truncate font-medium">{title}</h1>
          {meta && <div className="text-xs text-muted-foreground">{meta}</div>}
          {actions && <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{actions}</div>}
        </header>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </main>
    </div>
  );
}

/* ───────────────────────── App shell ───────────────────────── */

export const tint = {
  /** The active row or chip. */
  on: "bg-foreground/[.07] text-foreground",
  primary: "bg-foreground text-background hover:bg-foreground/85",
};
/** A rounded outline button, the toolbar look. */
export const pill = cn("inline-flex h-8 select-none items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 text-[13px] text-foreground transition-colors hover:bg-muted disabled:opacity-40 [&_svg]:size-3.5 [&_svg]:text-muted-foreground", ring);
export const pillPrimary = cn("inline-flex h-8 select-none items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-colors disabled:opacity-40 [&_svg]:size-3.5", tint.primary, ring);

export interface ShellItem { id: string; label: string; icon?: IconSvgElement; logo?: React.ReactNode; count?: number; /** Small text on the right instead of a count. */ hint?: string; /** Shows an arrow: the item opens more pages. */ more?: boolean }
export interface ShellGroup { label?: string; items: ShellItem[]; /** Shows a + next to the label. */ onAdd?: () => void }
export interface AppShellProps {
  brand: { name: string; logo: React.ReactNode };
  /** Other workspaces in the switcher. */
  workspaces?: { name: string; logo: React.ReactNode }[];
  groups: ShellGroup[];
  value: string;
  onValueChange: (id: string) => void;
  /** A small card above the user, for example who is online. */
  widget?: React.ReactNode;
  /** Anything under the menu, for example a small calendar. */
  extra?: React.ReactNode;
  /** Anything above the menu, for example a search field. */
  top?: React.ReactNode;
  /** Starts with the menu as a thin rail of icons, for pages that need the width. */
  defaultCollapsed?: boolean;
  user: { name: string; detail: string };
  children: React.ReactNode;
  className?: string;
}

const ShellContext = React.createContext<{ openMenu: () => void }>({ openMenu: () => {} });

/** The button that opens the menu on phones. Put it first in a page's toolbar. */
export function ShellMenuButton() {
  const { openMenu } = React.useContext(ShellContext);
  return <button type="button" aria-label="Open the menu" onClick={openMenu} className={cn("-ml-1 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden", ring)}><HugeiconsIcon icon={Menu01Icon} aria-hidden className="size-4" /></button>;
}

/** A grey frame with the menu on the left and the work on a raised card. Every page uses it. */
export function AppShell({ brand, workspaces = [], groups, value, onValueChange, widget, extra, top, defaultCollapsed = false, user, children, className }: AppShellProps) {
  const [small, setSmall] = React.useState(defaultCollapsed);
  const [open, setOpen] = React.useState(false);
  const [folded, setFolded] = React.useState<string[]>([]);
  const pick = (id: string) => { onValueChange(id); setOpen(false); };

  const menu = (compact: boolean) => (
    <nav aria-label={brand.name} className={cn("flex h-full flex-col gap-1 py-2.5 transition-[width] duration-200", compact ? "w-[60px] px-2" : "w-[244px] px-2.5")}>
      <div className="flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger className={cn("flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-left hover:bg-foreground/5", ring)}>
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-lg">{brand.logo}</span>
            {!compact && <><span className="truncate font-semibold">{brand.name}</span><HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /></>}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
            {[brand, ...workspaces].map((w) => <DropdownMenuItem key={w.name} onSelect={() => w.name !== brand.name && toast({ title: `Switched to ${w.name}`, description: "In your app this loads the other workspace." })}><span className="grid size-5 shrink-0 place-items-center overflow-hidden rounded-md [&>*]:!size-5 [&>*]:!rounded-md [&_svg]:!size-3">{w.logo}</span><span className="min-w-0 flex-1 truncate">{w.name}</span>{w.name === brand.name && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="ml-auto size-4" />}</DropdownMenuItem>)}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => toast({ title: "New workspace", description: "Name it and invite your team." })}><HugeiconsIcon icon={Add01Icon} aria-hidden className="size-4" />Create a workspace</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {!compact && <button type="button" aria-label="Collapse the menu" onClick={() => setSmall(true)} className={cn("hidden size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/5 hover:text-foreground lg:grid", ring)}><HugeiconsIcon icon={SidebarLeftIcon} aria-hidden className="size-4" /></button>}
      </div>
      {compact && <button type="button" aria-label="Expand the menu" onClick={() => setSmall(false)} className={cn("mx-auto grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/5", ring)}><HugeiconsIcon icon={SidebarLeftIcon} aria-hidden className="size-4" /></button>}
      <div className="relative mt-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        <SlidingHighlight target="[aria-current=page]" className={cn("rounded-lg", tint.on.split(" ").filter((c) => c.startsWith("bg-") || c.startsWith("dark:bg-")).join(" "))} />
        {top && !compact && <div className="relative z-10 pb-1">{top}</div>}
        {groups.map((g, gi) => {
          const key = g.label ?? String(gi), shut = !compact && folded.includes(key);
          return (
            <div key={key} className="grid gap-px">
              {g.label && !compact && (
                <div className="flex h-7 items-center gap-1 px-2 text-xs text-muted-foreground">
                  <button type="button" aria-expanded={!shut} onClick={() => setFolded(shut ? folded.filter((f) => f !== key) : [...folded, key])} className={cn("flex items-center gap-1 rounded hover:text-foreground", ring)}>{g.label}<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3 transition-transform", shut && "-rotate-90")} /></button>
                  {g.onAdd && <button type="button" aria-label={`Add to ${g.label}`} onClick={g.onAdd} className={cn("ml-auto grid size-5 place-items-center rounded hover:bg-foreground/5 hover:text-foreground", ring)}><HugeiconsIcon icon={Add01Icon} aria-hidden className="size-3.5" /></button>}
                </div>
              )}
              <AnimatePresence initial={false}>
                {!shut && (
                  <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="grid grid-cols-[minmax(0,1fr)] gap-px overflow-hidden">
                    {g.items.map((it) => {
                      const on = value === it.id;
                      return (
                        <li key={it.id}>
                          <button type="button" aria-current={on ? "page" : undefined} title={compact ? it.label : undefined} aria-label={compact ? it.label : undefined} onClick={() => pick(it.id)}
                            className={cn("relative z-10 flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left text-foreground/80 transition-colors hover:text-foreground", !on && "hover:bg-foreground/5", on && "font-medium text-foreground", compact && "justify-center px-0", ring)}>
                            {it.logo ? <span className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">{it.logo}</span> : it.icon && <HugeiconsIcon icon={it.icon} aria-hidden className={cn("size-4 shrink-0", !on && "text-muted-foreground")} />}
                            {!compact && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
                            {!compact && (it.count !== undefined || it.hint) && <span className={cn("ml-auto shrink-0 whitespace-nowrap text-xs tabular-nums", on ? "text-foreground" : "text-muted-foreground")}>{it.hint ?? <AnimatedCounter value={it.count!} />}</span>}
                            {!compact && it.more && <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="ml-auto size-3.5 shrink-0 text-muted-foreground" />}
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        {extra && !compact && <div className="relative z-10">{extra}</div>}
      </div>
      {widget && !compact && <div className="px-1 pb-1">{widget}</div>}
      <DropdownMenu>
        <DropdownMenuTrigger className={cn("flex h-11 items-center gap-2.5 rounded-lg px-1.5 text-left hover:bg-foreground/5", compact && "justify-center px-0", ring)}>
          <Avatar name={user.name} size="md" />
          {!compact && <><span className="min-w-0 flex-1 leading-tight"><span className="block truncate font-medium">{user.name}</span><span className="block truncate text-xs text-muted-foreground">{user.detail}</span></span><HugeiconsIcon icon={ArrowUpDownIcon} aria-hidden className="size-3.5 text-muted-foreground" /></>}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" className="w-56">
          <DropdownMenuItem onSelect={() => toast({ title: "Profile", description: "Name, photo and notifications live here." })}><HugeiconsIcon icon={UserIcon} aria-hidden className="size-4" />Profile</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => toast({ title: "Settings" })}><HugeiconsIcon icon={Settings01Icon} aria-hidden className="size-4" />Settings</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => toast({ title: "Signed out", description: "This is a preview, so nothing happened." })}><HugeiconsIcon icon={Logout01Icon} aria-hidden className="size-4" />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );

  return (
    <ShellContext.Provider value={{ openMenu: () => setOpen(true) }}>
      <div className={cn("flex h-full min-h-[600px] w-full overflow-hidden bg-[#f4f4f5] text-[13px] text-foreground dark:bg-[#0c0c0d]", className)}>
        <div className="hidden shrink-0 lg:block">{menu(small)}</div>
        <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <DialogPrimitive.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 bg-[#f4f4f5] shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none dark:bg-[#0c0c0d]">
              <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
              {menu(false)}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-background lg:my-2 lg:mr-2 lg:rounded-xl lg:border lg:border-border lg:shadow-[0_1px_2px_rgba(0,0,0,0.04)]">{children}</main>
      </div>
    </ShellContext.Provider>
  );
}

/** A row above the work: menu button on phones, then whatever you put in. */
export function Toolbar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 flex-wrap items-center gap-2 px-4 pt-4 sm:px-6 sm:pt-5", className)}><ShellMenuButton />{children}</div>;
}

export interface FilterChipProps { label: string; icon?: IconSvgElement; options: { value: string; label: string; icon?: React.ReactNode }[]; value: string[]; onValueChange: (value: string[]) => void }

/** A round button that opens a list of checkboxes. It shows what is picked. */
export function FilterChip({ label, icon, options, value, onValueChange }: FilterChipProps) {
  const picked = options.filter((o) => value.includes(o.value));
  return (
    <Popover>
      <PopoverTrigger className={cn(pill, picked.length > 0 && cn(tint.on, "border-transparent hover:bg-foreground/10 [&_svg]:text-current"))}>
        {icon && <HugeiconsIcon icon={icon} aria-hidden />}
        {picked.length === 0 ? label : picked.length === 1 ? picked[0].label : `${label} · ${picked.length}`}
        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1">
        <ul role="listbox" aria-multiselectable aria-label={label} className="grid">
          {options.map((o) => {
            const on = value.includes(o.value);
            return (
              <li key={o.value} role="option" aria-selected={on}>
                <button type="button" onClick={() => onValueChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])} className={cn("flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] hover:bg-muted", ring)}>
                  <span className={cn("grid size-4 place-items-center rounded border transition-colors", on ? "border-foreground bg-foreground text-background" : "border-border")}>{on && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3" />}</span>
                  {o.icon}{o.label}
                </button>
              </li>
            );
          })}
        </ul>
        {value.length > 0 && <button type="button" onClick={() => onValueChange([])} className={cn("mt-1 h-8 w-full rounded-md border-t border-border text-xs text-muted-foreground hover:text-foreground", ring)}>Clear</button>}
      </PopoverContent>
    </Popover>
  );
}

export interface SegmentedProps { options: { value: string; label: string; count?: number }[]; value: string; onValueChange: (value: string) => void; "aria-label": string; className?: string }

/** Pill tabs with a sliding white thumb. */
export function Segmented({ options, value, onValueChange, className, ...rest }: SegmentedProps) {
  return (
    <div role="tablist" aria-label={rest["aria-label"]} className={cn("relative inline-flex rounded-full bg-muted p-0.5", className)}>
      <SlidingHighlight className="rounded-full bg-background shadow-sm ring-1 ring-border/60" />
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} data-state={value === o.value ? "active" : undefined} onClick={() => onValueChange(o.value)}
          className={cn("relative z-10 flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground data-[state=active]:text-foreground", ring)}>
          {o.label}{o.count !== undefined && <span className="text-xs tabular-nums opacity-70">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

const TONES = {
  green: "bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300",
  blue: "bg-blue-500/10 text-blue-700 ring-blue-600/20 dark:text-blue-300",
  amber: "bg-amber-500/10 text-amber-700 ring-amber-600/25 dark:text-amber-300",
  red: "bg-red-500/10 text-red-700 ring-red-600/20 dark:text-red-300",
  violet: "bg-violet-500/10 text-violet-700 ring-violet-600/20 dark:text-violet-300",
  gray: "bg-muted text-muted-foreground ring-border",
};
export type Tone = keyof typeof TONES;
/** A soft rounded label. */
export function SoftBadge({ tone = "gray", children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-medium ring-1 ring-inset", TONES[tone], className)}>{children}</span>;
}

/** A panel that slides in on the right of the card. On phones it covers the card. */
export function SidePanel({ open, onClose, title, children, width = 400 }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: number }) {
  React.useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("[role=menu],[role=dialog],[role=listbox]") && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.aside aria-label={title} initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 24, opacity: 0 }} transition={{ type: "spring", stiffness: 520, damping: 42 }}
          style={{ ["--w" as string]: `${width}px` }} className="absolute inset-0 z-30 flex flex-col overflow-hidden bg-background md:inset-y-0 md:left-auto md:w-[var(--w)] md:border-l md:border-border md:shadow-[-12px_0_32px_-20px_rgba(0,0,0,0.25)]">
          <button type="button" aria-label="Close" onClick={onClose} className={cn("absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground", ring)}><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-4" /></button>
          {children}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
