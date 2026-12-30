"use client";

import * as React from "react";
import { Accordion } from "@/components/lambda/accordion";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface FaqSectionProps { title?: string; text?: React.ReactNode; /** Questions, in groups when there are many. */ groups: { label: string; items: { title: string; content: React.ReactNode }[] }[]; className?: string }

export function FaqSection({ title = "Questions", text, groups, className }: FaqSectionProps) {
  const [at, setAt] = React.useState(0);
  return (
    <section aria-label={title} className={cn("grid w-full gap-x-12 gap-y-6 text-foreground md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]", className)}>
      <div>
        <h2 className="text-balance text-2xl font-medium tracking-[-0.02em]">{title}</h2>{text && <div className="mt-2.5 max-w-[36ch] text-[13px] leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2">{text}</div>}
        {groups.length > 1 && <div role="group" aria-label="Subject" className="relative mt-5 flex gap-0.5 overflow-x-auto md:flex-col md:overflow-visible md:items-start"><SlidingHighlight className="rounded-lg bg-foreground/[.07]" />{groups.map((g, i) => <button key={g.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className="relative h-8 shrink-0 rounded-lg px-2.5 text-[13px] text-muted-foreground hover:text-foreground aria-pressed:text-foreground md:-ml-2.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">{g.label}</button>)}</div>}
      </div>
      <Accordion key={at} items={groups[at].items} defaultOpen={0} />
    </section>
  );
}
