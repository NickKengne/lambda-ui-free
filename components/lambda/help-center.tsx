"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Search01Icon, ThumbsDownIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { AvatarGroup } from "@/components/lambda/avatar-group";
import { Button } from "@/components/lambda/button";
import { ring } from "@/components/lambda/page-kit";
import { TableOfContents } from "@/components/lambda/table-of-contents";
import { cn } from "@/lib/utils";

export interface HelpArticle { id: string; title: string; text: string; minutes: number; sections: { title: string; text: React.ReactNode }[] }
export interface HelpTopic { id: string; title: string; text: string; icon: IconSvgElement; articles: HelpArticle[] }

export interface HelpCenterProps {
  logo: React.ReactNode;
  title?: string;
  topics: HelpTopic[];
  /** Ids of the articles shown first. */
  popular: string[];
  contact: { people: string[]; reply: string; onContact: () => void };
  onVote?: (article: string, helpful: boolean) => void;
  /** Called with an article id, or null for the first page. Use it to change the address. */
  onNavigate?: (article: string | null) => void;
  actions?: React.ReactNode;
  className?: string;
}

export function HelpCenter({ logo, title = "How can we help?", topics, popular, contact, onVote, onNavigate, actions, className }: HelpCenterProps) {
  const [id, setId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [at, setAt] = React.useState(0);
  const [votes, setVotes] = React.useState<Record<string, boolean>>({});
  const page = React.useRef<HTMLDivElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const list = React.useId();
  const all = topics.flatMap((t) => t.articles.map((a) => ({ ...a, topic: t })));
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? all.filter((a) => words.every((w) => `${a.title} ${a.text} ${a.topic.title}`.toLowerCase().includes(w))).slice(0, 6) : [];
  const article = all.find((a) => a.id === id);

  function open(next: string | null) {
    setId(next);
    setQuery("");
    setAt(0);
    onNavigate?.(next);
    requestAnimationFrame(() => { page.current?.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); });
  }
  const search = (
    <div className="relative">
      <HugeiconsIcon icon={Search01Icon} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        role="combobox" aria-label="Search the help center" aria-expanded={words.length > 0} aria-controls={list} aria-activedescendant={found[at] ? `${list}-${at}` : undefined} aria-autocomplete="list" autoComplete="off"
        placeholder="Search for a question" value={query}
        onChange={(e) => { setQuery(e.target.value); setAt(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (found.length) setAt((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length); }
          if (e.key === "Enter" && found[at]) open(found[at].id);
          if (e.key === "Escape") setQuery("");
        }}
        className={cn("w-full rounded-xl border border-border bg-background pl-10 pr-4 text-base placeholder:text-muted-foreground/70 focus:border-foreground/40", article ? "h-9 md:text-[13px]" : "h-12", ring)}
      />
      {words.length > 0 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 rounded-xl border border-border bg-popover p-1 text-left shadow-lg">
          <ul id={list} role="listbox" aria-label="Articles">
            {found.map((a, i) => <li key={a.id} id={`${list}-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => open(a.id)} className={cn("cursor-pointer rounded-lg px-3 py-2", i === at && "bg-muted")}><p className="truncate">{a.title}</p><p className="truncate text-xs text-muted-foreground">{a.topic.title}</p></li>)}
          </ul>
          {!found.length && <p className="px-3 py-4 text-muted-foreground">No article about that. <button type="button" onClick={contact.onContact} className={cn("rounded text-foreground underline underline-offset-4", ring)}>Ask us</button></p>}
        </div>
      )}
    </div>
  );
  const row = (a: { id: string; title: string; minutes: number }) => (
    <li key={a.id}><button type="button" onClick={() => open(a.id)} className={cn("group -mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-muted", ring)}><span className="flex-1">{a.title}</span><span className="text-xs tabular-nums text-muted-foreground">{a.minutes} min</span><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" /></button></li>
  );

  return (
    <div ref={page} className={cn("h-full w-full overflow-y-auto bg-background text-[13px] text-foreground", className)}>
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-5">
          <button type="button" onClick={() => open(null)} className={cn("flex shrink-0 items-center gap-2.5 rounded-md", ring)}>{logo}<span className="text-muted-foreground max-sm:hidden">Help</span></button>
          {article && <div className="ml-auto w-full max-w-72">{search}</div>}
          <div className={cn("flex shrink-0 items-center gap-2", !article && "ml-auto")}>{actions}</div>
        </div>
      </header>
      {article ? (
        <div className="mx-auto grid max-w-5xl gap-12 px-5 py-10 lg:grid-cols-[minmax(0,1fr)_200px]">
          <article className="max-w-[65ch]">
            <button type="button" onClick={() => open(null)} className={cn("-ml-1 flex items-center gap-1.5 rounded-md px-1 text-muted-foreground hover:text-foreground", ring)}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" />{article.topic.title}</button>
            <h1 ref={heading} tabIndex={-1} className="mt-5 text-balance font-display text-3xl font-medium tracking-tight outline-none">{article.title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{article.text}</p>
            {article.sections.map((s, i) => <section key={s.title}><h2 id={`${article.id}-${i}`} className="scroll-mt-20 pt-9 text-lg font-medium tracking-tight">{s.title}</h2><div className="mt-2.5 grid gap-3 text-[15px] leading-relaxed">{s.text}</div></section>)}
            <div className="mt-12 flex min-h-16 flex-wrap items-center gap-3 rounded-xl border border-border px-4 py-3">
              {article.id in votes ? <p role="status">{votes[article.id] ? "Good to know, thank you." : <>Sorry about that. <button type="button" onClick={contact.onContact} className={cn("rounded underline underline-offset-4", ring)}>Write to us</button> and we will help.</>}</p> : (
                <><p className="mr-auto">Did this help?</p>{([true, false] as const).map((yes) => <Button className="rounded-full" key={String(yes)} size="sm" variant="secondary" onClick={() => { setVotes({ ...votes, [article.id]: yes }); onVote?.(article.id, yes); }}><HugeiconsIcon icon={yes ? ThumbsUpIcon : ThumbsDownIcon} aria-hidden /> {yes ? "Yes" : "No"}</Button>)}</>
              )}
            </div>
            {article.topic.articles.length > 1 && <><h2 className="mt-10 font-medium">More about {article.topic.title.toLowerCase()}</h2><ul className="mt-2">{article.topic.articles.filter((a) => a.id !== article.id).map(row)}</ul></>}
          </article>
          <aside className="hidden lg:block"><TableOfContents key={article.id} container={page} className="sticky top-24" items={article.sections.map((s, i) => ({ id: `${article.id}-${i}`, label: s.title }))} /></aside>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl px-5 pb-20 pt-16 sm:pt-24">
          <div className="mx-auto max-w-xl text-center"><h1 ref={heading} tabIndex={-1} className="mb-7 text-balance font-display text-4xl font-medium tracking-tight outline-none">{title}</h1>{search}</div>
          <ul className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((t) => (
              <li key={t.id} className="bg-background p-5">
                <HugeiconsIcon icon={t.icon} aria-hidden className="size-5 text-muted-foreground" />
                <h2 className="mt-4 flex items-baseline gap-2 text-sm font-medium">{t.title}<span className="text-xs font-normal text-muted-foreground"><AnimatedCounter value={t.articles.length} /></span></h2>
                <p className="mt-1 text-muted-foreground">{t.text}</p>
                <ul className="mt-4 grid justify-items-start gap-1.5">{t.articles.slice(0, 3).map((a) => <li key={a.id}><button type="button" onClick={() => open(a.id)} className={cn("rounded text-left underline-offset-4 hover:underline", ring)}>{a.title}</button></li>)}</ul>
              </li>
            ))}
          </ul>
          <div className="mt-14 grid gap-12 md:grid-cols-[minmax(0,1fr)_300px]">
            <section><h2 className="text-sm font-medium">Read the most</h2><ul className="mt-2">{popular.flatMap((p) => all.find((a) => a.id === p) ?? []).map(row)}</ul></section>
            <section className="self-start rounded-xl border border-border p-5"><AvatarGroup people={contact.people.map((name) => ({ name }))} /><h2 className="mt-4 text-sm font-medium">Talk to a person</h2><p className="mt-1 text-muted-foreground">{contact.reply}</p><Button className="mt-4 rounded-full bg-foreground text-background hover:bg-foreground/85" onClick={contact.onContact}>Write to us</Button></section>
          </div>
        </div>
      )}
    </div>
  );
}
