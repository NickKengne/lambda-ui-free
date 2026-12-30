"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface AnnouncementBarProps {
  children: React.ReactNode;
  /** Short word before the text, for example "New". */
  tag?: string;
  link?: { label: string; href: string };
  /** Remembers that people closed it. Change the key for the next announcement. */
  storageKey?: string;
  className?: string;
}

export function AnnouncementBar({ children, tag, link, storageKey, className }: AnnouncementBarProps) {
  const [closed, setClosed] = React.useState(false);

  React.useEffect(() => {
    try {
      if (storageKey && localStorage.getItem(storageKey)) setClosed(true);
    } catch {
      // Storage can be blocked: the bar simply stays
    }
  }, [storageKey]);

  if (closed) return null;
  return (
    <aside aria-label="Announcement" className={cn("relative flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 border-b border-border bg-background py-2 pl-4 pr-10 text-center text-[13px] text-foreground", className)}>
      {tag && <span className="rounded-full border border-border px-1.5 text-xs leading-5 text-muted-foreground">{tag}</span>}
      <span>{children}</span>
      {link && (
        <a href={link.href} className="group inline-flex items-center gap-0.5 rounded font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          {link.label}
          <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </a>
      )}
      <button
        type="button"
        aria-label="Close the announcement"
        onClick={() => {
          setClosed(true);
          try {
            if (storageKey) localStorage.setItem(storageKey, "closed");
          } catch {
            // Same as above
          }
        }}
        className="absolute right-2 top-1.5 grid size-7 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
      </button>
    </aside>
  );
}
