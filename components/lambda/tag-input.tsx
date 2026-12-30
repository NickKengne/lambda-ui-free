"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface TagInputProps {
  label: string;
  defaultValue?: string[];
  placeholder?: string;
  onValueChange?: (tags: string[]) => void;
  className?: string;
}

export function TagInput({ label, defaultValue = [], placeholder = "Add a tag", onValueChange, className }: TagInputProps) {
  const id = React.useId();
  const [tags, setTags] = React.useState(defaultValue);
  const [draft, setDraft] = React.useState("");

  function update(next: string[]) {
    setTags(next);
    onValueChange?.(next);
  }

  function add() {
    const tag = draft.trim();
    setDraft("");
    if (tag && !tags.includes(tag)) update([...tags, tag]);
  }

  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className="flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-border bg-background p-1 transition-colors focus-within:border-foreground/40">
        {tags.map((tag) => (
          <span key={tag} className="inline-flex h-[22px] items-center gap-1 rounded-md bg-muted pl-2 pr-1 text-xs text-foreground">
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => update(tags.filter((t) => t !== tag))}
              className="grid size-4 place-items-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={tags.length ? undefined : placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === ",") && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add();
            }
            if (e.key === "Backspace" && !draft && tags.length) update(tags.slice(0, -1));
          }}
          className="h-[22px] min-w-20 flex-1 bg-transparent px-1.5 text-base text-foreground outline-none placeholder:text-muted-foreground/70 md:text-[13px]"
        />
      </div>
    </div>
  );
}
