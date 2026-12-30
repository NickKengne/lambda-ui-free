"use client";

import * as React from "react";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface TableOfContentsProps {
  /** Ids of the headings, in the order of the page. */
  items: { id: string; label: string; level?: 1 | 2 | 3 }[];
  title?: string;
  /** Element that scrolls, when it is not the page. */
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** Follows the reader and marks the section on screen. */
export function TableOfContents({ items, title = "On this page", container, className }: TableOfContentsProps) {
  const [active, setActive] = React.useState(items[0]?.id);

  React.useEffect(() => {
    const root = container?.current ?? null;
    const target: HTMLElement | Window = root ?? window;
    const read = () => {
      const top = root?.getBoundingClientRect().top ?? 0;
      const [scrolled, full, view] = root ? [root.scrollTop, root.scrollHeight, root.clientHeight] : [window.scrollY, document.documentElement.scrollHeight, window.innerHeight];
      // The last sections may be too short to reach the top
      if (scrolled > 0 && scrolled + view >= full - 2) return setActive(items[items.length - 1]?.id);
      const passed = items.filter((item) => (document.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) - top < 96);
      setActive((passed[passed.length - 1] ?? items[0])?.id);
    };
    read();
    target.addEventListener("scroll", read, { passive: true });
    return () => target.removeEventListener("scroll", read);
  }, [items, container]);

  return (
    <nav aria-label={title} className={cn("text-[13px]", className)}>
      <p className="mb-2 text-xs text-muted-foreground">{title}</p>
      <ul className="relative border-l border-border">
        <SlidingHighlight as="li" className="after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-foreground" />
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              onClick={(e) => {
                if (!container?.current) return;
                e.preventDefault();
                const heading = document.getElementById(item.id);
                const box = container.current;
                if (heading) box.scrollTo({ top: box.scrollTop + heading.getBoundingClientRect().top - box.getBoundingClientRect().top - 16, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
              }}
              style={{ paddingLeft: 12 + ((item.level ?? 1) - 1) * 12 }}
              className={cn(
                "-ml-px block border-l border-transparent py-1 pr-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40",
                item.id === active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
