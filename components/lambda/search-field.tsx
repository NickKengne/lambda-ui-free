"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Input, type InputProps } from "@/components/lambda/input";
import { Kbd } from "@/components/lambda/kbd";

export interface SearchFieldProps extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "icon" | "trailing" | "type"> {
  onSearch?: (query: string) => void;
  /** Single key that focuses the field from anywhere on the page. */
  hotkey?: string;
}

export function SearchField({ onSearch, hotkey, placeholder = "Search", ...props }: SearchFieldProps) {
  const [query, setQuery] = React.useState("");
  const ref = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (e.key !== hotkey || typing || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hotkey]);

  function update(next: string) {
    setQuery(next);
    onSearch?.(next);
  }

  return (
    <Input
      ref={ref}
      role="searchbox"
      aria-label={props.label ? undefined : placeholder}
      placeholder={placeholder}
      value={query}
      onChange={(e) => update(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && query) update("");
      }}
      icon={<HugeiconsIcon icon={Search01Icon} />}
      trailing={
        query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              update("");
              ref.current?.focus();
            }}
            className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
          </button>
        ) : (
          hotkey && <Kbd keys={[hotkey]} className="pointer-events-none pr-1" />
        )
      }
      {...props}
    />
  );
}
