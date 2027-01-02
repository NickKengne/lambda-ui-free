"use client";

import * as React from "react";
import { ArrowRight02Icon, Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Accordion } from "@/components/lambda/accordion";
import { Avatar } from "@/components/lambda/avatar";
import { MegaMenu, type MegaMenuProps } from "@/components/lambda/mega-menu";
import { cn } from "@/lib/utils";

const FRAME = "mx-auto w-full max-w-[1200px] border-border xl:border-x";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** The root of a platform page. Anchors stop under the bar. */
export function PlatformFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-full overflow-x-clip bg-background text-foreground [&_[id]]:scroll-mt-16", className)}>{children}</div>;
}

export function PlatformButton({ quiet, small, className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { quiet?: boolean; small?: boolean }) {
  return <a {...props} className={cn("inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium transition active:scale-[0.98]", small ? "h-9 px-3.5 text-[13px]" : "h-11 px-5 text-sm", quiet ? "border border-border bg-background hover:bg-muted" : "bg-foreground text-background hover:opacity-90", ring, className)} />;
}

export interface PlatformNavProps { logo: React.ReactNode; items: MegaMenuProps["items"]; signin?: string; sales?: string; cta: { label: string; href: string } }

/** A full width bar with menus. On phones the menus unfold in one list. */
export function PlatformNav({ logo, items, signin, sales, cta }: PlatformNavProps) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  return (
    <header onKeyDown={(e) => e.key === "Escape" && setOpen(false)} className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-6 sm:px-10">
        <a href="#" className={cn("flex shrink-0 items-center gap-2 rounded font-display text-[17px] font-medium tracking-[-0.02em]", ring)}>{logo}</a>
        <MegaMenu items={items} className="max-lg:hidden" />
        <div className="ml-auto flex items-center gap-2">
          {signin && <a href={signin} className={cn("rounded-md px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground max-sm:hidden", ring)}>Sign in</a>}
          {sales && <PlatformButton quiet small href={sales} className="max-md:hidden">Contact sales</PlatformButton>}
          <PlatformButton small href={cta.href}>{cta.label}</PlatformButton>
          <button type="button" aria-expanded={open} aria-controls={id} aria-label={open ? "Close the menu" : "Open the menu"} onClick={() => setOpen(!open)} className={cn("grid size-9 place-items-center rounded-lg lg:hidden", ring)}><HugeiconsIcon icon={open ? Cancel01Icon : Menu01Icon} aria-hidden className="size-5" /></button>
        </div>
      </div>
      {open && (
        <nav id={id} aria-label="Menu" className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-border px-6 py-4 sm:px-10 lg:hidden">
          <ul className="grid gap-5">
            {items.map((item) => <li key={item.label}>{"links" in item ? <><p className="text-[13px] text-muted-foreground">{item.label}</p><ul className="mt-1 grid sm:grid-cols-2">{item.links.map((l) => <li key={l.label}><a href={l.href} onClick={() => setOpen(false)} className={cn("flex h-10 items-center rounded text-[15px]", ring)}>{l.label}</a></li>)}</ul></> : <a href={item.href} onClick={() => setOpen(false)} className={cn("flex h-10 items-center rounded text-[15px]", ring)}>{item.label}</a>}</li>)}
            {(signin || sales) && <li className="flex gap-2 border-t border-border pt-4">{signin && <PlatformButton quiet small href={signin}>Sign in</PlatformButton>}{sales && <PlatformButton quiet small href={sales}>Contact sales</PlatformButton>}</li>}
          </ul>
        </nav>
      )}
    </header>
  );
}

/** One line of news above a title. */
export function PlatformNews({ label = "New", text, href }: { label?: string; text: string; href: string }) {
  return <a href={href} className={cn("group inline-flex max-w-full items-center gap-2.5 rounded-full border border-border bg-background py-1 pl-1 pr-3.5 text-[13px]", ring)}><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">{label}</span><span className="truncate">{text}</span><HugeiconsIcon icon={ArrowRight02Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" /></a>;
}

/** A section between two hairlines. The claim is in full color, what explains it is softer. */
export function PlatformSection({ id, title, text, aside, children, className }: { id?: string; title?: string; text?: string; aside?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section id={id} className="border-t border-border">
      <div className={cn(FRAME, className)}>
        {title && <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-6 pb-10 pt-20 sm:px-10 sm:pb-14 sm:pt-28"><h2 className="max-w-[33ch] text-pretty font-display text-[26px] font-medium leading-[1.2] tracking-[-0.03em] sm:text-[36px] sm:leading-[1.16]">{title} {text && <span className="text-muted-foreground">{text}</span>}</h2>{aside}</div>}
        {children}
      </div>
    </section>
  );
}

/** The space around something that does not touch the hairlines. */
export function PlatformBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-6 pb-20 sm:px-10 sm:pb-28", className)}>{children}</div>;
}

export interface PlatformCapability { title: string; text: string; media?: React.ReactNode; href?: string; wide?: boolean }

/** Capabilities in cells that share their borders. */
export function PlatformGrid({ items, columns = 3 }: { items: PlatformCapability[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn("grid gap-px border-t border-border bg-border", columns === 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>
      {items.map((c) => (
        <li key={c.title} className={cn("group relative flex flex-col bg-background", c.wide && "md:col-span-2")}>
          {c.media && <div className="h-[264px] overflow-hidden [&>*]:size-full">{c.media}</div>}
          <div className="flex flex-1 items-end justify-between gap-6 px-6 py-7 sm:px-10 sm:py-9">
            <div className="max-w-[46ch] self-start text-[15px] leading-relaxed text-muted-foreground"><h3 className="inline font-medium text-foreground">{c.href ? <a href={c.href} className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">{c.title}.</a> : `${c.title}.`}</h3> <p className="inline">{c.text}</p></div>
            {c.href && <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors group-hover:text-foreground"><HugeiconsIcon icon={ArrowRight02Icon} className="size-4" /></span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Short facts in columns, without pictures. */
export function PlatformPoints({ items }: { items: { title: string; text: string }[] }) {
  return <ul className={cn("grid gap-px border-t border-border bg-border sm:grid-cols-2", items.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>{items.map((p) => <li key={p.title} className="bg-background px-6 py-7 sm:px-10 sm:py-9"><h3 className="text-[15px] font-medium">{p.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p></li>)}</ul>;
}

export function PlatformFigures({ items }: { items: { value: string; label: string }[] }) {
  return <dl className={cn("grid gap-px border-t border-border bg-border", items.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>{items.map((m) => <div key={m.label} className="flex flex-col bg-background px-6 py-7 sm:px-10 sm:py-9"><dt className="order-2 mt-1.5 text-sm text-muted-foreground">{m.label}</dt><dd className="font-display text-[28px] font-medium tracking-[-0.035em] sm:text-[36px]">{m.value}</dd></div>)}</dl>;
}

/* Made up companies. Put your own customers here. */
const CUSTOMERS: [string, React.ReactNode][] = [
  ["Northwind", <path key="a" d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5" />],
  ["Fernhill", <path key="b" d="M5 20C5 10 11 4 20 4c0 9-6 15-15 16zm0 0 8-9" />],
  ["Halcyon", <><circle key="c" cx="12" cy="12" r="9" /><path key="d" d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" /></>],
  ["Osprey", <path key="e" d="m3 7 9 5 9-5M3 12.5l9 5 9-5" />],
  ["Tidewater", <path key="f" d="M2 9c3.3-3 6.700-3 10 0s6.700 3 10 0M2 15c3.300-3 6.700-3 10 0s6.700 3 10 0" />],
  ["Meridian", <><circle key="g" cx="12" cy="12" r="9" /><path key="h" d="M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" /></>],
];
export function CustomerMark({ name, className }: { name: string; className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("size-5", className)}>{CUSTOMERS.find(([n]) => n === name)?.[1]}</svg>;
}
export function PlatformCustomers({ title }: { title: string }) {
  return (
    <section aria-label="Customers" className="border-t border-border"><div className={cn(FRAME, "grid lg:grid-cols-[220px_1fr]")}>
      <p className="flex items-center px-6 pt-8 text-[13px] leading-5 text-muted-foreground sm:px-10 lg:py-8 lg:pr-4">{title}</p>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">{CUSTOMERS.map(([name]) => <li key={name} className="flex h-20 items-center gap-2 px-6 font-display text-[15px] font-medium tracking-[-0.02em] text-foreground/70 sm:justify-center sm:px-2 lg:h-24"><CustomerMark name={name} />{name}</li>)}</ul>
    </div></section>
  );
}

export interface PlatformStoryProps { quote: string; name: string; role: string; company: string; photo?: string; results: { value: string; label: string }[] }

/** One customer, their words and what changed in numbers. */
export function PlatformStory({ quote, name, role, company, photo, results }: PlatformStoryProps) {
  return (
    <section aria-label={`Customer story: ${company}`} className="border-t border-border bg-muted/40"><div className={cn(FRAME, "grid lg:grid-cols-[1.9fr_1fr]")}>
      <figure className="flex flex-col justify-between gap-14 px-6 py-14 sm:px-10 sm:py-20">
        <p className="flex items-center gap-2 font-display text-[17px] font-medium tracking-[-0.02em]"><CustomerMark name={company} />{company}</p>
        <blockquote className="max-w-[36ch] text-pretty font-display text-2xl font-medium leading-[1.28] tracking-[-0.025em] sm:text-[32px]">&ldquo;{quote}&rdquo;</blockquote>
        <figcaption className="flex items-center gap-3 text-sm"><Avatar name={name} src={photo} size="lg" /><span><span className="block font-medium">{name}</span><span className="block text-muted-foreground">{role}, {company}</span></span></figcaption>
      </figure>
      <dl className="grid border-border max-lg:grid-cols-3 max-lg:border-t lg:border-l">{results.map((r) => <div key={r.label} className="flex flex-col border-border px-6 lg:justify-center py-7 sm:px-10 sm:py-9 lg:border-b lg:last:border-b-0"><dt className="order-2 mt-1 text-[13px] leading-5 text-muted-foreground">{r.label}</dt><dd className="font-display text-[26px] font-medium tracking-[-0.035em] sm:text-[34px]">{r.value}</dd></div>)}</dl>
    </div></section>
  );
}

export interface PlatformPlan { id: string; name: string; text: string; price: string; per?: string; features: string[]; action: { label: string; href: string }; best?: boolean }

export function PlatformPlans({ plans }: { plans: PlatformPlan[] }) {
  return (
    <ul className={cn("grid gap-px border-t border-border bg-border", plans.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3")}>
      {plans.map((p) => (
        <li key={p.id} className={cn("flex flex-col px-6 py-7 sm:px-10 sm:py-9", p.best ? "bg-muted" : "bg-background")}>
          <h3 className="flex items-center justify-between text-[15px] font-medium">{p.name}{p.best && <span className="text-xs font-normal text-muted-foreground">Most popular</span>}</h3>
          <p className="mt-6 font-display text-[36px] font-medium leading-none tracking-[-0.04em]">{p.price}</p><p className="mt-2 min-h-5 text-[13px] text-muted-foreground">{p.per}</p>
          <p className="mt-5 min-h-[46px] text-sm leading-relaxed text-muted-foreground">{p.text}</p>
          <PlatformButton href={p.action.href} quiet={!p.best} className="mt-6 w-full">{p.action.label}</PlatformButton>
          <ul className="mt-8 grid text-sm">{p.features.map((f) => <li key={f} className="border-t border-border py-2.5">{f}</li>)}</ul>
        </li>
      ))}
    </ul>
  );
}

export function PlatformFaq({ items, contact }: { items: { title: string; content: React.ReactNode }[]; contact: string }) {
  return (
    <PlatformSection id="faq"><div className="grid gap-10 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-[1fr_1.6fr]">
      <div><h2 className="font-display text-[26px] font-medium leading-[1.2] tracking-[-0.03em] sm:text-[36px]">Common questions</h2><p className="mt-4 max-w-[32ch] text-[15px] leading-relaxed text-muted-foreground">Need a detailed answer? <a href={contact} className={cn("rounded text-foreground underline underline-offset-4", ring)}>Talk to our team</a>.</p></div>
      <Accordion items={items} defaultOpen={0} className="[&_h3_button]:py-4 [&_h3_button]:text-[15px] [&_p]:text-sm" />
    </div></PlatformSection>
  );
}

export function PlatformCta({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return <section className="border-t border-border"><div className={cn(FRAME, "flex flex-wrap items-end justify-between gap-10 px-6 py-24 sm:px-10 sm:py-32")}><h2 className="max-w-[22ch] text-balance font-display text-4xl font-medium leading-[1.08] tracking-[-0.04em] sm:text-[52px]">{title} <span className="text-muted-foreground">{text}</span></h2><div className="flex flex-wrap gap-3">{children}</div></div></section>;
}

export interface PlatformFooterProps { logo: React.ReactNode; columns: { label: string; links: (string | { label: string; href: string })[] }[]; legal: string; status: string }

export function PlatformFooter({ logo, columns, legal, status }: PlatformFooterProps) {
  return (
    <footer className="border-t border-border text-[13px]"><div className={FRAME}>
      <div className="grid gap-10 px-6 py-14 sm:px-10 sm:py-16 lg:grid-cols-[180px_1fr]">
        <div className="flex h-fit items-center gap-2 font-display text-[17px] font-medium tracking-[-0.02em]">{logo}</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">{columns.map((c) => <nav key={c.label} aria-label={c.label}><h2 className="font-medium">{c.label}</h2><ul className="mt-3 grid gap-0.5">{c.links.map((l) => { const { label, href } = typeof l === "string" ? { label: l, href: "#" } : l; return <li key={label}><a href={href} className={cn("inline-block rounded py-1 text-muted-foreground hover:text-foreground", ring)}>{label}</a></li>; })}</ul></nav>)}</div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border px-6 py-6 text-muted-foreground sm:px-10"><p>{legal}</p>{["Privacy", "Terms", "Security"].map((l) => <a key={l} href="#" className={cn("rounded hover:text-foreground", ring)}>{l}</a>)}<a href="#" className={cn("flex items-center gap-2 rounded hover:text-foreground sm:ml-auto", ring)}><span aria-hidden className="size-2 rounded-full bg-emerald-500" />{status}</a></div>
    </div></footer>
  );
}
