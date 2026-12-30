"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/lambda/avatar";
import { cn } from "@/lib/utils";

export interface PresenceStackProps {
  /** People on the page right now. Pass a new list when someone comes or goes. */
  people: { name: string; src?: string; /** Writing or editing at this moment. */ active?: boolean }[];
  max?: number;
  className?: string;
}

/** Who is here, live. Arrivals and departures slide in and out. */
export function PresenceStack({ people, max = 4, className }: PresenceStackProps) {
  const reduced = useReducedMotion();
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const names = people.map((p) => p.name);
  const sentence = !names.length ? "Nobody else is here" : names.length === 1 ? `${names[0]} is here` : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} are here`;

  return (
    <div className={cn("flex items-center", className)}>
      <span role="status" className="sr-only">{sentence}</span>
      <ul aria-hidden className="flex items-center -space-x-1.5 py-1 pl-1">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((person) => (
            <motion.li
              key={person.name}
              layout={!reduced}
              initial={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.6 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0 }}
              title={person.active ? `${person.name}, editing` : person.name}
              className={cn("relative flex size-7 shrink-0 rounded-full", person.active ? "z-10 ring-2 ring-emerald-500 ring-offset-2 ring-offset-background" : "ring-2 ring-background")}
            >
              <Avatar name={person.name} src={person.src} className="size-full text-[10px]" />
            </motion.li>
          ))}
          {rest > 0 && (
            <motion.li key="rest" layout={!reduced} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} title={names.slice(max).join(", ")} className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-muted text-[10px] font-medium text-muted-foreground ring-2 ring-background">
              +{rest}
            </motion.li>
          )}
        </AnimatePresence>
      </ul>
    </div>
  );
}
