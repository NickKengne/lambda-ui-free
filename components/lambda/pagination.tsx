"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  /** Number of pages. */
  total: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

/** First, last and the neighbours of the current page. Gaps become null. */
function range(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, Math.min(page - 1, total - 4));
  const end = Math.min(total - 1, Math.max(page + 1, 5));
  const middle = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [1, ...(start > 2 ? [null] : []), ...middle, ...(end < total - 1 ? [null] : []), total];
}

export function Pagination({ total, defaultPage = 1, onPageChange, className }: PaginationProps) {
  const [page, setPage] = React.useState(defaultPage);
  const go = (next: number) => {
    setPage(next);
    onPageChange?.(next);
  };
  const button =
    "relative grid h-7 min-w-7 place-items-center rounded-md px-1.5 text-xs tabular-nums text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-30";

  return (
    <nav aria-label="Pagination" className={cn("relative flex items-center gap-0.5", className)}>
      <SlidingHighlight className="rounded-md border border-border bg-background" />
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => go(page - 1)} className={button}>
        <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" />
      </button>
      {range(page, total).map((n, i) =>
        n === null ? (
          <span key={`gap-${i}`} aria-hidden className="w-7 text-center text-xs text-muted-foreground">…</span>
        ) : (
          <button
            key={n}
            type="button"
            aria-label={`Page ${n}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => go(n)}
            className={cn(button, n === page && "text-foreground")}
          >
            {n}
          </button>
        )
      )}
      <button type="button" aria-label="Next page" disabled={page === total} onClick={() => go(page + 1)} className={button}>
        <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5" />
      </button>
    </nav>
  );
}
