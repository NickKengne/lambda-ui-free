"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { cn } from "@/lib/utils";

export interface ProfilePageProps {
  name: string;
  handle?: string;
  bio: string;
  photo?: string;
  presence?: "online" | "away" | "offline";
  /** Behind the photo. */
  cover?: React.ReactNode;
  facts: { icon: IconSvgElement; label: string; href?: string }[];
  stats: { label: string; value: string }[];
  actions?: React.ReactNode;
  /** Projects, activity, anything about them. */
  sections: { title: string; content: React.ReactNode }[];
  className?: string;
}

export function ProfilePage({ name, handle, bio, photo, presence, cover, facts, stats, actions, sections, className }: ProfilePageProps) {
  return (
    <article aria-label={name} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div aria-hidden className="h-28 overflow-hidden bg-muted [&>*]:size-full [&>*]:object-cover">{cover}</div>
      <div className="px-5 pb-5">
        <div className="-mt-9 flex items-end justify-between gap-3"><Avatar name={name} src={photo} presence={presence} className="size-[72px] rounded-full text-lg ring-4 ring-background" /><div className="flex gap-2">{actions}</div></div>
        <h2 className="mt-3 text-lg font-medium tracking-tight">{name} {handle && <span className="text-[13px] font-normal text-muted-foreground">{handle}</span>}</h2>
        <p className="mt-1 max-w-[56ch] leading-relaxed text-muted-foreground">{bio}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-muted-foreground">{facts.map((f) => <li key={f.label} className="flex items-center gap-1.5"><HugeiconsIcon icon={f.icon} aria-hidden className="size-3.5" />{f.href ? <a href={f.href} className="rounded underline-offset-2 hover:text-foreground hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{f.label}</a> : f.label}</li>)}</ul>
      </div>
      <dl className="flex divide-x divide-border border-y border-border">{stats.map((s) => <div key={s.label} className="flex flex-1 flex-col-reverse px-5 py-3"><dt className="text-xs text-muted-foreground">{s.label}</dt><dd className="text-base font-medium tabular-nums"><AnimatedCounter value={s.value} rollIn /></dd></div>)}</dl>
      {sections.map((s) => <section key={s.title} className="border-b border-border p-5 last:border-b-0"><h3 className="mb-3 font-medium">{s.title}</h3>{s.content}</section>)}
    </article>
  );
}
