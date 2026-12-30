"use client";

import * as React from "react";
import { Avatar } from "@/components/lambda/avatar";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface BlogPost { title: string; text: string; href: string; category: string; date: string; minutes: number; author: string; cover: React.ReactNode }

export interface BlogGridProps { posts: BlogPost[]; /** Makes the first post bigger. */ featured?: boolean; className?: string }

export function BlogGrid({ posts, featured = true, className }: BlogGridProps) {
  const [category, setCategory] = React.useState("All");
  const shown = posts.filter((p) => category === "All" || p.category === category);
  return (
    <section aria-label="Articles" className={cn("w-full text-[13px] text-foreground", className)}>
      <div role="group" aria-label="Subject" className="relative mb-5 flex gap-0.5 overflow-x-auto"><SlidingHighlight className="rounded-md bg-foreground/[.07]" />{["All", ...Array.from(new Set(posts.map((p) => p.category)))].map((c) => <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className="relative h-7 shrink-0 rounded-md px-2.5 text-muted-foreground hover:text-foreground aria-pressed:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{c}</button>)}</div>
      <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => {
          const big = featured && i === 0 && category === "All";
          return (
            <li key={p.href} className={cn("group relative", big && "grid items-center gap-x-8 sm:col-span-full sm:grid-cols-2")}>
              <div aria-hidden className={cn("overflow-hidden rounded-xl border border-border bg-muted [&>*]:size-full [&>*]:object-cover", big ? "aspect-[16/9]" : "aspect-[16/10]")}>{p.cover}</div>
              <div className="mt-3.5"><p className="text-xs text-muted-foreground">{p.category}, {p.date}</p><h3 className={cn("mt-1 text-balance font-medium tracking-tight", big ? "text-xl sm:text-2xl" : "text-sm")}><a href={p.href} className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring/40 group-hover:underline group-hover:decoration-foreground/30 group-hover:underline-offset-4">{p.title}</a></h3><p className="mt-1.5 line-clamp-2 leading-relaxed text-muted-foreground">{p.text}</p><p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Avatar name={p.author} size="xs" />{p.author}, {p.minutes} min</p></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
