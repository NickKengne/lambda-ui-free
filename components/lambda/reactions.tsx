"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SmileIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { cn } from "@/lib/utils";

export interface Reaction { emoji: string; name: string; count: number; mine?: boolean }

export interface ReactionsProps {
  defaultValue?: Reaction[];
  /** What the picker offers. */
  choices?: { emoji: string; name: string }[];
  onToggle?: (emoji: string, on: boolean) => void;
  className?: string;
}

const CHOICES = [
  { emoji: "👍", name: "Thumbs up" },
  { emoji: "❤️", name: "Heart" },
  { emoji: "🎉", name: "Party" },
  { emoji: "😂", name: "Laugh" },
  { emoji: "👀", name: "Eyes" },
  { emoji: "🚀", name: "Rocket" },
];

export function Reactions({ defaultValue = [], choices = CHOICES, onToggle, className }: ReactionsProps) {
  const [items, setItems] = React.useState(defaultValue);
  const reduced = useReducedMotion();

  function toggle({ emoji, name }: { emoji: string; name: string }) {
    const found = items.find((item) => item.emoji === emoji);
    const on = !found?.mine;
    setItems(
      found
        ? items.map((item) => (item === found ? { ...item, mine: on, count: item.count + (on ? 1 : -1) } : item)).filter((item) => item.count > 0)
        : [...items, { emoji, name, count: 1, mine: true }]
    );
    onToggle?.(emoji, on);
  }

  const chip = "inline-flex h-7 items-center gap-1.5 rounded-full border px-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40";

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <motion.button
            key={item.emoji}
            type="button"
            layout={!reduced}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
            transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
            aria-pressed={!!item.mine}
            aria-label={`${item.name}, ${item.count}`}
            onClick={() => toggle(item)}
            className={cn(chip, item.mine ? "border-foreground/40 bg-muted text-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground")}
          >
            <span aria-hidden>{item.emoji}</span>
            <span aria-hidden className="tabular-nums"><AnimatedCounter value={item.count} /></span>
          </motion.button>
        ))}
      </AnimatePresence>
      <Popover>
        <PopoverTrigger aria-label="Add a reaction" className={cn(chip, "w-8 justify-center border-border bg-background px-0 text-muted-foreground hover:text-foreground")}>
          <HugeiconsIcon icon={SmileIcon} aria-hidden className="size-4" />
        </PopoverTrigger>
        <PopoverContent side="top" className="flex w-auto gap-0.5 rounded-full p-1">
          {choices.map((choice) => (
            <PopoverClose
              key={choice.emoji}
              aria-label={choice.name}
              onClick={() => toggle(choice)}
              className="grid size-8 place-items-center rounded-full text-lg outline-none transition-transform duration-150 hover:scale-125 focus-visible:bg-muted motion-reduce:transition-none"
            >
              {choice.emoji}
            </PopoverClose>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}
