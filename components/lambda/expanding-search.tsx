"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ExpandingSearchProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  /** Open width in pixels. */
  width?: number;
  className?: string;
}

/** An icon until it is needed. Closes by itself when left empty. */
export function ExpandingSearch({ placeholder = "Search", onSearch, width = 220, className }: ExpandingSearchProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);

  const search = (next: string) => {
    setQuery(next);
    onSearch?.(next);
  };
  const close = () => {
    if (query) search("");
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div
      role="search"
      style={{ width: open ? width : 32 }}
      onBlur={(e) => !query && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      className={cn("flex h-8 max-w-full items-center overflow-hidden rounded-lg border bg-background transition-[width,border-color] duration-200 ease-out focus-within:border-foreground/40 motion-reduce:transition-none", open ? "border-border" : "border-transparent hover:bg-muted", className)}
    >
      <button
        ref={button}
        type="button"
        aria-label={placeholder}
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          input.current?.focus();
        }}
        className="grid size-[30px] shrink-0 place-items-center text-muted-foreground outline-none hover:text-foreground"
      >
        <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-4" />
      </button>
      <input
        ref={input}
        type="text"
        enterKeyHint="search"
        aria-label={placeholder}
        placeholder={placeholder}
        tabIndex={open ? 0 : -1}
        value={query}
        onChange={(e) => search(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className={cn("min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/70 md:text-[13px]", !open && "opacity-0")}
      />
      {open && (
        <button type="button" aria-label="Close search" onClick={close} className="mr-0.5 grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
        </button>
      )}
    </div>
  );
}
