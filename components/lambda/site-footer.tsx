"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SiteFooterProps { logo: React.ReactNode; text?: string; columns: { label: string; links: { label: string; href: string }[] }[]; social?: { label: string; href: string; logo: React.ReactNode }[]; /** Left side of the last line. */ legal: React.ReactNode; status?: { label: string; href: string; ok: boolean }; className?: string }

export function SiteFooter({ logo, text, columns, social = [], legal, status, className }: SiteFooterProps) {
  const link = "rounded text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
  return (
    <footer className={cn("w-full border-t border-border text-[13px] text-foreground", className)}>
      <div className="mx-auto max-w-5xl px-4 pb-6 pt-10">
        <div className="grid gap-x-8 gap-y-9 md:grid-cols-[1.4fr_2.6fr]">
          <div><div className="flex items-center gap-2 font-medium">{logo}</div>{text && <p className="mt-3 max-w-[30ch] leading-relaxed text-muted-foreground">{text}</p>}{social.length > 0 && <ul className="-ml-2 mt-4 flex">{social.map((s) => <li key={s.label}><a href={s.href} aria-label={s.label} className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 [&>svg]:size-4">{s.logo}</a></li>)}</ul>}</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">{columns.map((c) => <nav key={c.label} aria-label={c.label}><h2 className="mb-3 font-medium">{c.label}</h2><ul className="grid gap-2.5">{c.links.map((l) => <li key={l.label}><a href={l.href} className={link}>{l.label}</a></li>)}</ul></nav>)}</div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground"><div>{legal}</div>{status && <a href={status.href} className={cn(link, "flex items-center gap-2")}><span aria-hidden className={cn("size-1.5 rounded-full", status.ok ? "bg-emerald-500" : "bg-red-500")} />{status.label}</a>}</div>
      </div>
    </footer>
  );
}
