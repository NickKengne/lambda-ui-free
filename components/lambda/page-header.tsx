"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Breadcrumb } from "@/components/lambda/breadcrumb";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  /** Lets people rename the page in place. */
  onRename?: (title: string) => void;
  breadcrumb?: { label: string; href?: string }[];
  status?: React.ReactNode;
  /** Short facts under the title. */
  meta?: React.ReactNode[];
  actions?: React.ReactNode;
  tabs?: { value: string; label: string; count?: number }[];
  tab?: string;
  onTabChange?: (value: string) => void;
  className?: string;
}

export function PageHeader({ title, onRename, breadcrumb, status, meta, actions, tabs, tab, onTabChange, className }: PageHeaderProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const skip = React.useRef(false);
  const save = () => {
    const next = draft?.trim();
    if (!skip.current && next && next !== title) onRename?.(next);
    skip.current = false;
    setDraft(null);
  };
  return (
    <header className={cn("w-full border-b border-border text-[13px] text-foreground", !tabs && "pb-5", className)}>
      {breadcrumb && <Breadcrumb items={[...breadcrumb, { label: title }]} className="mb-3" />}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex items-center gap-2.5">
            {draft !== null ? (
              <input autoFocus aria-label="Title" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === "Escape") skip.current = true; if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur(); }} className="-mx-1.5 h-8 min-w-0 flex-1 rounded-md bg-muted px-1.5 text-xl font-medium tracking-tight outline-none" />
            ) : (
              <h1 className="min-w-0 text-xl font-medium leading-8 tracking-tight">
                {onRename ? <button type="button" title="Rename" onClick={() => setDraft(title)} className="-ml-1.5 block max-w-[calc(100%+6px)] truncate rounded-md px-1.5 text-left hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{title}</button> : title}
              </h1>
            )}
            {status}
          </div>
          {meta && <ul className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">{meta.map((m, i) => <li key={i} className="flex items-center gap-1.5">{m}</li>)}</ul>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {tabs && (
        <nav aria-label="Sections" className="relative -mb-px mt-4 flex gap-5 overflow-x-auto">
          <SlidingHighlight className="after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-foreground" />
          {tabs.map((t) => (
            <button key={t.value} type="button" aria-current={t.value === tab ? "page" : undefined} onClick={() => onTabChange?.(t.value)} className={cn("flex shrink-0 items-center gap-1.5 rounded-t border-b border-transparent py-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40", t.value === tab ? "font-medium" : "text-muted-foreground hover:text-foreground")}>
              {t.label}{t.count !== undefined && <span className="text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={t.count} /></span>}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
