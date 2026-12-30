"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface InlineEditProps {
  defaultValue: string;
  onSave?: (value: string) => void;
  "aria-label": string;
  className?: string;
}

/** Reads as text until you click it. Enter or blur saves, Escape cancels. */
export function InlineEdit({ defaultValue, onSave, className, "aria-label": label }: InlineEditProps) {
  const [saved, setSaved] = React.useState(defaultValue);
  const [draft, setDraft] = React.useState(defaultValue);
  const cancelled = React.useRef(false);

  function commit() {
    const next = draft.trim();
    if (cancelled.current || !next || next === saved) setDraft(saved);
    else {
      setSaved(next);
      setDraft(next);
      onSave?.(next);
    }
    cancelled.current = false;
  }

  return (
    <input
      aria-label={label}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancelled.current = true;
        if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur();
      }}
      className={cn(
        "w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-[15px] font-medium text-foreground outline-none transition-colors",
        "hover:bg-foreground/5 focus:border-foreground/30 focus:bg-background",
        className
      )}
    />
  );
}
