"use client";

import * as React from "react";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface MegaMenuLink { label: string; href: string; description?: string; icon?: React.ReactNode }

export interface MegaMenuProps {
  /** An entry with links opens a panel. An entry with an href is a plain link. */
  items: ({ label: string; links: MegaMenuLink[] } | { label: string; href: string })[];
  className?: string;
}

export function MegaMenu({ items, className }: MegaMenuProps) {
  const entry = "inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:text-foreground";
  return (
    <NavigationMenu.Root delayDuration={100} className={cn("relative z-10 flex", className)}>
      <NavigationMenu.List className="flex list-none">
        {items.map((item) => (
          <NavigationMenu.Item key={item.label}>
            {"links" in item ? (
              <>
                <NavigationMenu.Trigger className={cn(entry, "group")}>
                  {item.label}
                  <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content className="absolute left-0 top-0 w-full duration-200 data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-16 data-[motion=from-start]:slide-in-from-left-16 data-[motion=to-end]:slide-out-to-right-16 data-[motion=to-start]:slide-out-to-left-16 motion-reduce:animate-none sm:w-[440px]">
                  <ul className="grid gap-0.5 p-1.5 sm:grid-cols-2">
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <NavigationMenu.Link href={link.href} className="flex gap-2.5 rounded-md p-2.5 text-[13px] outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                          {link.icon && <span aria-hidden className="mt-0.5 text-muted-foreground [&_svg]:size-4">{link.icon}</span>}
                          <span>
                            <span className="block font-medium text-foreground">{link.label}</span>
                            {link.description && <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{link.description}</span>}
                          </span>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                </NavigationMenu.Content>
              </>
            ) : (
              <NavigationMenu.Link href={item.href} className={entry}>{item.label}</NavigationMenu.Link>
            )}
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
      <div className="absolute left-0 top-full pt-1.5">
        <NavigationMenu.Viewport className="relative h-[var(--radix-navigation-menu-viewport-height)] w-[min(440px,calc(100vw-2rem))] origin-top-left overflow-hidden rounded-[10px] border border-border bg-popover shadow-lg transition-[height] duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 motion-reduce:transition-none" />
      </div>
    </NavigationMenu.Root>
  );
}
