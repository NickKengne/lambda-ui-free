"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface DocsPage { id: string; title: string; tag?: "New" | "Beta" | "Updated"; pages?: DocsPage[] }
export interface DocsSidebarProps {
  sections: { title: string; pages: DocsPage[] }[];
  value: string;
  onValueChange: (id: string) => void;
  className?: string;
}

const norm = (s: string) => s.toLowerCase();
const has = (p: DocsPage, id: string): boolean => p.id === id || !!p.pages?.some((c) => has(c, id));

/** The table of contents for documentation: sections with nested pages that fold, a filter that keeps the parents of what matches, tags for new and beta pages, and the open page kept in view. */
export function DocsSidebar({ sections, value, onValueChange, className }: DocsSidebarProps) {
  const [q, setQ] = React.useState("");
  const [open, setOpen] = React.useState<string[]>(() => sections.flatMap((s) => s.pages).filter((p) => has(p, value) && p.pages).map((p) => p.id));
  const reduced = useReducedMotion();
  const list = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { list.current?.querySelector<HTMLElement>("[aria-current=page]")?.scrollIntoView({ block: "nearest" }); }, [value]);
  const term = norm(q.trim());
  const keep = (p: DocsPage): DocsPage | null => {
    if (!term) return p;
    const kids = (p.pages ?? []).map(keep).filter(Boolean) as DocsPage[];
    return norm(p.title).includes(term) || kids.length ? { ...p, pages: kids.length ? kids : p.pages && norm(p.title).includes(term) ? p.pages : undefined } : null;
  };
  const shown = sections.map((s) => ({ ...s, pages: s.pages.map(keep).filter(Boolean) as DocsPage[] })).filter((s) => s.pages.length);
  const mark = (t: string) => { const i = norm(t).indexOf(term); return term && i >= 0 ? <>{t.slice(0, i)}<mark className="rounded-sm bg-foreground/10 text-foreground">{t.slice(i, i + term.length)}</mark>{t.slice(i + term.length)}</> : t; };

  const page = (p: DocsPage, depth: number): React.ReactNode => {
    const folds = !!p.pages?.length, unfolded = folds && (!!term || open.includes(p.id));
    return (
      <li key={p.id}>
        <button type="button" aria-current={p.id === value ? "page" : undefined} aria-expanded={folds ? unfolded : undefined}
          onClick={() => { if (folds) setOpen(open.includes(p.id) ? open.filter((x) => x !== p.id) : [...open, p.id]); if (!folds || !p.pages?.some((c) => c.id === value)) onValueChange(folds ? p.pages![0].id : p.id); }}
          style={{ paddingLeft: 8 + depth * 14 }}
          className={cn("relative flex min-h-8 w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", p.id === value ? "font-medium text-foreground" : has(p, value) ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
          <span className="flex-1">{mark(p.title)}</span>
          {p.tag && <span className="rounded-full border border-border px-1.5 text-[10px] leading-4 text-muted-foreground">{p.tag}</span>}
          {folds && <HugeiconsIcon icon={ArrowRight01Icon} size={13} aria-hidden className={cn("shrink-0 text-muted-foreground transition-transform", unfolded && "rotate-90")} />}
        </button>
        <AnimatePresence initial={false}>
          {unfolded && (
            <motion.ul initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="relative grid gap-px overflow-hidden">
              <span aria-hidden className="absolute bottom-1 top-1 w-px bg-border" style={{ left: 14 + depth * 14 }} />
              {p.pages!.map((c) => page(c, depth + 1))}
            </motion.ul>
          )}
        </AnimatePresence>
      </li>
    );
  };

  return (
    <nav aria-label="Documentation" className={cn("flex h-full w-64 shrink-0 flex-col text-[13px] text-foreground", className)}>
      <label className="mx-2 mb-3 flex h-8 items-center gap-2 rounded-md border border-border px-2.5 focus-within:border-foreground/30">
        <HugeiconsIcon icon={Search01Icon} size={14} aria-hidden className="text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} placeholder="Filter pages" aria-label="Filter pages" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
      </label>
      <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        <SlidingHighlight target="[aria-current=page]" className="rounded-md bg-muted" />
        {shown.length ? shown.map((s) => (
          <div key={s.title} className="mb-5">
            <p className="px-2 pb-1.5 text-xs font-medium">{s.title}</p>
            <ul className="grid gap-px">{s.pages.map((p) => page(p, 0))}</ul>
          </div>
        )) : <p className="px-2 py-4 text-muted-foreground">No page matches “{q.trim()}”.</p>}
      </div>
    </nav>
  );
}
