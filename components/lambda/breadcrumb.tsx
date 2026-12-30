import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  /** The last item is the current page. */
  items: { label: string; href?: string; icon?: React.ReactNode }[];
}

export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-1 text-[13px]">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          const content = "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 [&_svg]:size-3.5";
          return (
            <li key={item.label} className="flex items-center gap-1">
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className={cn(content, last ? "text-foreground" : "text-muted-foreground")}>
                  {item.icon} {item.label}
                </span>
              ) : (
                <a href={item.href} className={cn(content, "text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40")}>
                  {item.icon} {item.label}
                </a>
              )}
              {!last && <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3 text-muted-foreground/60" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
