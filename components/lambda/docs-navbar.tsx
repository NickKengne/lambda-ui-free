"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Kbd } from "@/components/lambda/kbd";
import { Select } from "@/components/lambda/select";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface DocsNavbarProps {
  logo: React.ReactNode;
  /** The sections of the docs, shown as tabs on the second row. */
  tabs: { id: string; label: string }[];
  value: string;
  onValueChange: (id: string) => void;
  versions?: string[];
  version?: string;
  onVersionChange?: (version: string) => void;
  /** Opens your search, for example a Command palette. ⌘K and / also call it. */
  onSearch: () => void;
  /** Icons on the right, such as GitHub or a theme switch. */
  actions?: React.ReactNode;
  className?: string;
}

/** A two row navbar for documentation: logo, version, a search that answers ⌘K and links on top, then the sections as tabs with a sliding underline. The tabs scroll sideways on phones. */
export function DocsNavbar({ logo, tabs, value, onValueChange, versions, version, onVersionChange, onSearch, actions, className }: DocsNavbarProps) {
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input,textarea,[contenteditable=true]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); onSearch(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onSearch]);
  return (
    <header className={cn("sticky top-0 z-40 w-full border-b border-border bg-background/90 text-[13px] text-foreground backdrop-blur-xl", className)}>
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <a href="/" className="flex shrink-0 items-center gap-2 rounded-md font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{logo}</a>
        {versions && version && onVersionChange && <div className="w-24 max-sm:hidden"><Select aria-label="Version" value={version} onValueChange={onVersionChange} options={versions.map((v) => ({ value: v, label: v }))} /></div>}
        <button type="button" onClick={onSearch} className="ml-auto flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-left text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 max-sm:w-9 max-sm:justify-center max-sm:px-0">
          <HugeiconsIcon icon={Search01Icon} size={15} aria-hidden />
          <span className="flex-1 max-sm:sr-only">Search the docs</span>
          <Kbd keys={["⌘", "K"]} className="max-sm:hidden" />
        </button>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
      <nav aria-label="Sections" className="relative flex overflow-x-auto px-2 sm:px-4 [scrollbar-width:none]">
        <SlidingHighlight target="[aria-current=page]" className="after:absolute after:inset-x-3 after:bottom-0 after:h-[1.5px] after:rounded-full after:bg-foreground" />
        {tabs.map((t) => (
          <button key={t.id} type="button" aria-current={t.id === value ? "page" : undefined} onClick={() => onValueChange(t.id)}
            className={cn("relative flex h-10 shrink-0 items-center px-3 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40", t.id === value ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {t.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
