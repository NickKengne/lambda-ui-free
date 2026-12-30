"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface SiteLink { label: string; href: string; /** Opens a panel instead of a page. */ children?: { label: string; href: string; text: string; icon?: React.ReactNode }[] }

export interface SiteHeaderProps { logo: React.ReactNode; homeHref?: string; links: SiteLink[]; actions?: React.ReactNode; className?: string }

export function SiteHeader({ logo, homeHref = "/", links, actions, className }: SiteHeaderProps) {
  const id = React.useId();
  const root = React.useRef<HTMLElement>(null);
  const [panel, setPanel] = React.useState<string | null>(null);
  const [menu, setMenu] = React.useState(false);
  React.useEffect(() => {
    if (!panel && !menu) return;
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && (setPanel(null), setMenu(false));
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [panel, menu]);
  const open = links.find((l) => l.label === panel);
  const link = "flex h-8 items-center gap-1 rounded-lg px-2.5 text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
  const card = (c: NonNullable<SiteLink["children"]>[number]) => <a key={c.label} href={c.href} className="flex gap-3 rounded-lg p-2.5 hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{c.icon && <span aria-hidden className="mt-0.5 [&>*]:size-4">{c.icon}</span>}<span><span className="block font-medium">{c.label}</span><span className="block text-muted-foreground">{c.text}</span></span></a>;
  return (
    <header ref={root} onKeyDown={(e) => { if (e.key !== "Escape") return; if (panel) document.getElementById(`${id}-${panel}`)?.focus(); setPanel(null); setMenu(false); }} onMouseLeave={() => setPanel(null)} className={cn("relative z-40 w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
        <a href={homeHref} className="flex items-center gap-2 rounded-md font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{logo}</a>
        <nav aria-label="Main" className="hidden flex-1 md:block"><ul className="flex">{links.map((l) => <li key={l.label}>{l.children ? <button id={`${id}-${l.label}`} type="button" aria-expanded={panel === l.label} aria-controls={`${id}-panel`} onClick={() => setPanel(l.label)} onMouseEnter={() => setPanel(l.label)} className={cn(link, panel === l.label && "text-foreground")}>{l.label}<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3 transition-transform motion-reduce:transition-none", panel === l.label && "rotate-180")} /></button> : <a href={l.href} onMouseEnter={() => setPanel(null)} className={link}>{l.label}</a>}</li>)}</ul></nav>
        <div className="ml-auto flex items-center gap-2">{actions}<button type="button" aria-label={menu ? "Close the menu" : "Open the menu"} aria-expanded={menu} aria-controls={`${id}-menu`} onClick={() => setMenu(!menu)} className="grid size-9 place-items-center rounded-lg hover:bg-muted md:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={menu ? Cancel01Icon : Menu01Icon} aria-hidden className="size-[18px]" /></button></div>
      </div>
      <div id={`${id}-panel`} hidden={!open} className="absolute inset-x-0 top-full hidden border-b border-border bg-background shadow-lg animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none md:[&:not([hidden])]:block"><div className="mx-auto grid max-w-5xl grid-cols-3 gap-1 p-2.5">{open?.children?.map(card)}</div></div>
      <nav id={`${id}-menu`} aria-label="Menu" hidden={!menu} className="absolute inset-x-0 top-full max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-border bg-background p-2.5 shadow-lg md:!hidden">{links.map((l) => l.children ? <div key={l.label} className="py-1.5"><p className="px-2.5 pb-1 text-xs text-muted-foreground">{l.label}</p>{l.children.map(card)}</div> : <a key={l.label} href={l.href} className="block rounded-lg px-2.5 py-2.5 font-medium hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{l.label}</a>)}</nav>
    </header>
  );
}
