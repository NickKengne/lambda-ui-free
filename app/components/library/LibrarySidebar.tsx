"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon, FilterHorizontalIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import type { Section } from "@/lib/library/catalog";
import { useSaved } from "./saved";

const FILTERS = { all: "Everything", saved: "Saved" };
type Filter = keyof typeof FILTERS;

export function LibrarySidebar({ catalog }: { catalog: Section[] }) {
  const pathname = usePathname();
  const section = catalog.find(({ kind }) => pathname.split("/")[1] === kind) ?? catalog[0];
  const { kind } = section;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const { saved } = useSaved();
  const navRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpen(false);
    // Keep the current entry visible in the list, without moving the page
    const list = navRef.current;
    const link = list?.querySelector<HTMLElement>("[aria-current=page]");
    if (!list || !link) return;
    const offset = link.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (offset < 0 || offset > list.clientHeight - 60) list.scrollTop += offset - list.clientHeight / 2;
  }, [pathname]);

  const entries = section.groups.flatMap((group) => group.entries);
  const matches = (entry: (typeof entries)[number], by: Filter) =>
    by === "all" || saved.includes(entry.slug);
  const q = query.trim().toLowerCase();
  const groups = section.groups
    .map((group) => ({
      ...group,
      entries: group.entries.filter((entry) => `${entry.name} ${group.name}`.toLowerCase().includes(q) && matches(entry, filter)),
    }))
    .filter((group) => group.entries.length);
  const current = entries.find((entry) => pathname.endsWith(`/${entry.slug}`));

  return (
    <aside className="sticky top-[var(--nav-h,69px)] z-30 border-b border-neutral-100 bg-page md:top-[var(--nav-h,77px)] lg:h-[calc(100dvh-var(--nav-h,77px))] lg:border-b-0 lg:border-r">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="library-nav"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm text-ink lg:hidden"
      >
        {current?.name ?? section.label}
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <div id="library-nav" className={`${open ? "flex" : "hidden"} max-h-[70dvh] flex-col px-4 lg:flex lg:h-full lg:max-h-none lg:pt-5`}>
        {/* One control: type to narrow the list, or open the filter at the end of the field */}
        <div className="flex h-10 shrink-0 items-center rounded-control bg-neutral-100 pl-3 pr-1 transition-shadow focus-within:ring-1 focus-within:ring-neutral-300">
          <HugeiconsIcon icon={Search01Icon} size={16} aria-hidden className="shrink-0 text-neutral-500" />
          <input
            ref={inputRef}
            aria-label={`Find in ${section.label.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder={`Find in ${entries.length} ${kind}`}
            className="h-full w-full min-w-0 bg-transparent px-2 text-base text-ink outline-none placeholder:text-neutral-500 md:text-sm"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="grid size-7 shrink-0 place-items-center rounded-[10px] text-neutral-500 hover:text-ink"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden />
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Filter: ${FILTERS[filter]}`}
              title="Filter"
              className={`grid size-8 shrink-0 place-items-center rounded-[10px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-raised data-[state=open]:text-ink ${
                filter === "all" ? "text-neutral-500 hover:text-ink" : "bg-ink text-page data-[state=open]:bg-ink data-[state=open]:text-page"
              }`}
            >
              <HugeiconsIcon icon={FilterHorizontalIcon} size={16} aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-48">
              {(Object.keys(FILTERS) as Filter[]).map((name) => (
                <DropdownMenuItem
                  key={name}
                  aria-current={filter === name || undefined}
                  icon={<HugeiconsIcon icon={Tick02Icon} aria-hidden className={filter === name ? "" : "opacity-0"} />}
                  onSelect={() => setFilter(name)}
                >
                  <span className="flex justify-between gap-6">
                    {FILTERS[name]}
                    <span className="tabular-nums text-muted-foreground">{entries.filter((entry) => matches(entry, name)).length}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <nav
          ref={navRef}
          aria-label={section.label}
          className="scrollbar-thin relative -mx-1 mt-3 min-h-0 flex-1 overflow-y-auto px-1 pb-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-40px),transparent)]"
        >
          <SlidingHighlight className="rounded-[10px] bg-neutral-100" />
          <Link
            href={`/${kind}`}
            aria-current={pathname === `/${kind}` ? "page" : undefined}
            className={`relative block rounded-[10px] px-3 py-1.5 text-sm transition-colors ${pathname === `/${kind}` ? "text-ink" : "text-neutral-600 hover:text-ink"}`}
          >
            All {kind}
          </Link>
          {groups.map((group) => {
            const id = `${kind}-${group.name}`;
            const isOpen = !!q || !closed.includes(id);
            return (
              <div key={id} className="mt-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setClosed(isOpen ? [...closed, id] : closed.filter((c) => c !== id))}
                  className="group flex w-full items-center gap-1.5 rounded-md px-3 py-1 text-left font-display text-sm font-medium text-ink"
                >
                  {group.name}
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    size={13}
                    aria-hidden
                    className={`text-neutral-400 transition group-hover:text-ink ${isOpen ? "lg:opacity-0 lg:group-hover:opacity-100" : "-rotate-90"}`}
                  />
                </button>
                {isOpen && (
                  <ul className="mt-0.5 grid gap-px">
                    {group.entries.map((entry) => {
                      const href = `/${kind}/${entry.slug}`;
                      const active = pathname === href;
                      return (
                        <li key={entry.slug}>
                          {entry.ready ? (
                            <Link
                              href={href}
                              aria-current={active ? "page" : undefined}
                              className={`relative block rounded-[10px] px-3 py-1.5 text-sm transition-colors ${active ? "text-ink" : "text-neutral-600 hover:text-ink"}`}
                            >
                              {entry.name}
                            </Link>
                          ) : (
                            <span className="flex items-center justify-between px-3 py-1.5 text-sm text-neutral-400">
                              {entry.name} <span className="text-xs">Soon</span>
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          {!groups.length && (
            <div className="px-3 py-8 text-sm text-neutral-500">
              {filter === "saved" && !q ? "Nothing saved here yet." : "Nothing matches."}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="mt-2 block text-ink underline decoration-neutral-300 underline-offset-4"
              >
                Show everything
              </button>
            </div>
          )}
        </nav>
      </div>
    </aside>
  );
}
