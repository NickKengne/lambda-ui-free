"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Copy01Icon, Menu01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { CodeBlock } from "@/components/lambda/code-block";
import { CommandDialog } from "@/components/lambda/command-palette";
import { Drawer, DrawerContent } from "@/components/lambda/drawer";
import { Kbd } from "@/components/lambda/kbd";
import { pill, ring } from "@/components/lambda/page-kit";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { TableOfContents } from "@/components/lambda/table-of-contents";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface DocSection { title: string; /** The words of this section. **bold** and `code` work. */ text: string[]; /** Several labels make tabs, for example one per language. */ code?: { label: string; code: string }[]; note?: string; table?: { head: string[]; rows: string[][] } }
export interface DocPage { id: string; title: string; text: string; sections: DocSection[] }

export interface DocsSiteProps {
  logo: React.ReactNode;
  groups: { label: string; pages: DocPage[] }[];
  defaultPage?: string;
  /** Called with the id of the page. Use it to change the address. */
  onNavigate?: (page: string) => void;
  /** For example a version, a link to GitHub or a theme button. */
  actions?: React.ReactNode;
  className?: string;
}

const inline = (text: string) => text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) => (part.startsWith("**") ? <strong key={i} className="font-medium">{part.slice(2, -2)}</strong> : part.startsWith("`") ? <code key={i} className="rounded-[5px] bg-muted px-1.5 py-0.5 text-[.86em]">{part.slice(1, -1)}</code> : part));

/** The same page as Markdown, to paste in an assistant. */
export const toMarkdown = (page: DocPage) => [`# ${page.title}`, page.text, ...page.sections.flatMap((s) => [`## ${s.title}`, ...s.text, ...(s.code ?? []).map((c) => `${s.code!.length > 1 ? `${c.label}:\n\n` : ""}\`\`\`\n${c.code}\n\`\`\``), ...(s.table ? [[s.table.head, s.table.head.map(() => "---"), ...s.table.rows].map((r) => `| ${r.join(" | ")} |`).join("\n")] : []), ...(s.note ? [`> ${s.note}`] : [])])].join("\n\n");

export function DocsSite({ logo, groups, defaultPage, onNavigate, actions, className }: DocsSiteProps) {
  const pages = groups.flatMap((g) => g.pages);
  const [id, setId] = React.useState(defaultPage ?? pages[0].id);
  const [search, setSearch] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  // One choice for the whole site: people read one language
  const [tab, setTab] = React.useState<string | null>(null);
  const main = React.useRef<HTMLDivElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const at = Math.max(0, pages.findIndex((p) => p.id === id));
  const page = pages[at];
  const anchor = (i: number, of = page) => `${of.id}-${i}`;

  function open(next: string, section?: number) {
    setId(next);
    setMenu(false);
    setCopied(false);
    if (next !== id) onNavigate?.(next);
    // Waits for the new page, and for the dialog to give the focus back
    setTimeout(() => {
      const target = section === undefined ? null : document.getElementById(`${next}-${section}`);
      const box = main.current;
      if (box) box.scrollTop = target ? box.scrollTop + target.getBoundingClientRect().top - box.getBoundingClientRect().top - 24 : 0;
      (target ?? heading.current)?.focus({ preventScroll: true });
    }, 60);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(toMarkdown(page));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ title: "Could not copy the page", tone: "error" });
    }
  }
  const nav = (
    <nav aria-label="Pages" className="relative grid gap-6">
      <SlidingHighlight className="rounded-lg bg-foreground/[.06]" />
      {groups.map((g) => <div key={g.label}><h2 className="px-2.5 pb-1.5 font-medium">{g.label}</h2><ul className="grid gap-px">{g.pages.map((p) => <li key={p.id}><button type="button" aria-current={p.id === id ? "page" : undefined} onClick={() => open(p.id)} className={cn("relative block w-full rounded-lg px-2.5 py-1.5 text-left transition-colors", p.id === id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground", ring)}>{p.title}</button></li>)}</ul></div>)}
    </nav>
  );
  const step = (p: DocPage | undefined, next: boolean) => p && <button type="button" onClick={() => open(p.id)} className={cn("group rounded-xl border border-border px-4 py-3 transition-colors hover:border-foreground/25", next ? "col-start-2 text-right" : "text-left", ring)}><span className={cn("flex items-center gap-1 text-xs text-muted-foreground", next && "justify-end")}>{!next && <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3" />}{next ? "Next" : "Before"}{next && <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3" />}</span><span className="mt-0.5 block font-medium">{p.title}</span></button>;

  return (
    <div className={cn("flex h-full w-full flex-col overflow-hidden bg-background text-[13px] text-foreground", className)}>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
        <button type="button" aria-label="Open the pages" onClick={() => setMenu(true)} className={cn("-ml-1.5 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden", ring)}><HugeiconsIcon icon={Menu01Icon} aria-hidden className="size-4" /></button>
        <button type="button" onClick={() => open(pages[0].id)} className={cn("flex items-center gap-2.5 rounded-md", ring)}>{logo}</button>
        <button type="button" aria-label="Search the docs" onClick={() => setSearch(true)} className={cn("ml-auto flex h-8 items-center gap-2 rounded-lg border border-border px-2.5 text-muted-foreground transition-colors hover:bg-muted sm:w-56", ring)}><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5" /><span className="max-sm:hidden">Search</span><Kbd keys={["⌘", "K"]} className="ml-auto max-sm:hidden" /></button>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 shrink-0 overflow-y-auto border-r border-border p-4 lg:block">{nav}</aside>
        <div ref={main} className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto grid max-w-5xl gap-12 px-5 py-10 sm:px-10 xl:grid-cols-[minmax(0,1fr)_180px]">
            <article className="min-w-0 max-w-2xl">
              <div className="flex items-center justify-between gap-3"><p className="text-muted-foreground">{groups.find((g) => g.pages.includes(page))?.label}</p><button type="button" className={pill} onClick={copy}><HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} aria-hidden /> <span aria-live="polite">{copied ? "Copied" : "Copy page"}</span></button></div>
              <h1 ref={heading} tabIndex={-1} className="mt-2 text-balance font-display text-3xl font-medium tracking-tight outline-none">{page.title}</h1>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{inline(page.text)}</p>
              {page.sections.map((s, i) => {
                const code = s.code?.find((c) => c.label === tab) ?? s.code?.[0];
                return (
                  <section key={anchor(i)} aria-labelledby={anchor(i)}>
                    <h2 id={anchor(i)} tabIndex={-1} className="pt-10 text-lg font-medium tracking-tight outline-none">{s.title}</h2>
                    <div className="mt-2.5 grid gap-3 text-[15px] leading-relaxed">{s.text.map((t) => <p key={t}>{inline(t)}</p>)}</div>
                    {code && (
                      <div className="mt-4">
                        {s.code!.length > 1 && <div role="group" aria-label="Language" className="relative mb-2 flex gap-0.5"><SlidingHighlight className="rounded-lg bg-foreground/[.07]" />{s.code!.map((c) => <button key={c.label} type="button" aria-pressed={c === code} onClick={() => setTab(c.label)} className={cn("relative h-7 rounded-lg px-2.5 text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground", ring)}>{c.label}</button>)}</div>}
                        <CodeBlock key={code.label} code={code.code} />
                      </div>
                    )}
                    {s.table && <div className="mt-4 overflow-x-auto rounded-[10px] border border-border"><table className="w-full text-left"><thead><tr className="border-b border-border text-xs text-muted-foreground">{s.table.head.map((t) => <th key={t} scope="col" className="px-3 py-2 font-normal">{t}</th>)}</tr></thead><tbody>{s.table.rows.map((r) => <tr key={r[0]} className="border-b border-border last:border-0">{r.map((t, c) => <td key={c} className="px-3 py-2 align-top leading-relaxed">{inline(t)}</td>)}</tr>)}</tbody></table></div>}
                    {s.note && <p className="mt-4 rounded-[10px] border border-border bg-muted/50 px-4 py-3 leading-relaxed">{inline(s.note)}</p>}
                  </section>
                );
              })}
              <div className="mt-14 grid grid-cols-2 gap-3">{step(pages[at - 1], false)}{step(pages[at + 1], true)}</div>
            </article>
            <aside className="hidden xl:block"><TableOfContents key={page.id} container={main} className="sticky top-0" items={page.sections.map((s, i) => ({ id: anchor(i), label: s.title }))} /></aside>
          </div>
        </div>
      </div>
      <Drawer open={menu} onOpenChange={setMenu}><DrawerContent title="Pages">{nav}</DrawerContent></Drawer>
      <CommandDialog open={search} onOpenChange={setSearch} placeholder="Search the docs" groups={groups.map((g) => ({ heading: g.label, items: g.pages.flatMap((p) => [{ id: p.id, label: p.title, keywords: p.text.split(" "), onSelect: () => open(p.id) }, ...p.sections.map((s, i) => ({ id: `${p.id}-${i}`, label: `${p.title}: ${s.title}`, keywords: s.text.join(" ").split(" "), onSelect: () => open(p.id, i) }))]) }))} />
    </div>
  );
}
