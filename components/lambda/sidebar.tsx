"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowDown01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface SidebarItem { id: string; label: string; icon?: IconSvgElement; count?: number; children?: { id: string; label: string }[] }

export interface SidebarProps {
  workspace: { name: string; logo?: React.ReactNode };
  groups: { label?: string; items: SidebarItem[] }[];
  value: string;
  onValueChange: (id: string) => void;
  /** Stays at the bottom, for example a User menu. */
  footer?: (collapsed: boolean) => React.ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
}

const row = "relative flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

export function Sidebar({ workspace, groups, value, onValueChange, footer, defaultCollapsed = false, className }: SidebarProps) {
  const [small, setSmall] = React.useState(defaultCollapsed);
  const [open, setOpen] = React.useState<string[]>(() => groups.flatMap((g) => g.items).filter((i) => i.children?.some((c) => c.id === value)).map((i) => i.id));

  const item = (it: SidebarItem) => {
    const on = value === it.id || (small && !!it.children?.some((c) => c.id === value));
    const unfolded = !small && open.includes(it.id);
    return (
      <li key={it.id}>
        <button
          type="button"
          title={small ? it.label : undefined}
          aria-label={small ? it.label : undefined}
          aria-current={value === it.id ? "page" : undefined}
          data-on={on || undefined}
          aria-expanded={it.children && !small ? unfolded : undefined}
          onClick={() => (it.children && !small ? setOpen(unfolded ? open.filter((o) => o !== it.id) : [...open, it.id]) : onValueChange(it.children?.[0].id ?? it.id))}
          className={cn(row, on ? "font-medium" : "text-muted-foreground hover:bg-foreground/[.04] hover:text-foreground", small && "justify-center px-0")}
        >
          {it.icon && <HugeiconsIcon icon={it.icon} aria-hidden className="size-4 shrink-0" />}
          {!small && <span className="flex-1 truncate">{it.label}</span>}
          {!small && !!it.count && <span className="text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={it.count} /></span>}
          {!small && it.children && <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 transition-transform motion-reduce:transition-none", !unfolded && "-rotate-90")} />}
        </button>
        {unfolded && (
          <ul className="my-0.5 ml-4 grid gap-0.5 border-l border-border pl-2">
            {it.children!.map((c) => (
              <li key={c.id}><button type="button" data-on={value === c.id || undefined} aria-current={value === c.id ? "page" : undefined} onClick={() => onValueChange(c.id)} className={cn(row, "h-7", value === c.id ? "font-medium" : "text-muted-foreground hover:text-foreground")}><span className="truncate">{c.label}</span></button></li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <nav aria-label={workspace.name} className={cn("flex h-full shrink-0 flex-col border-r border-border bg-muted/40 p-2 text-[13px] text-foreground transition-[width] duration-200 motion-reduce:transition-none", small ? "w-[52px]" : "w-56", className)}>
      <div className={cn("mb-2 flex h-9 items-center gap-2", small ? "justify-center" : "pl-2")}>
        {!small && <>{workspace.logo && <span aria-hidden className="grid size-5 place-items-center [&>*]:size-full">{workspace.logo}</span>}<span className="flex-1 truncate font-medium">{workspace.name}</span></>}
        <button type="button" aria-label={small ? "Open the sidebar" : "Fold the sidebar"} aria-expanded={!small} onClick={() => setSmall(!small)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[.05] hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={SidebarLeftIcon} aria-hidden className="size-4" /></button>
      </div>
      <div className="relative grid min-h-0 flex-1 content-start gap-4 overflow-y-auto">
        <SlidingHighlight target="[data-on]" className="rounded-lg bg-foreground/[.07]" />
        {groups.map((g, i) => <div key={g.label ?? i}>{g.label && (small ? <hr className="mx-2 mb-2 border-border" /> : <p className="px-2 pb-1 text-xs text-muted-foreground">{g.label}</p>)}<ul className="grid gap-0.5">{g.items.map(item)}</ul></div>)}
      </div>
      {footer && <div className="pt-2">{footer(small)}</div>}
    </nav>
  );
}
