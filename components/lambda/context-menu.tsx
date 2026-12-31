"use client";

import * as React from "react";
import * as Menu from "@radix-ui/react-context-menu";
import { cn } from "@/lib/utils";

export interface ContextMenuProps {
  items: ({ label: string; icon?: React.ReactNode; shortcut?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void } | "separator")[];
  /** The area that reacts to right click or long press. */
  children: React.ReactNode;
  /** Uses the child element as the area, for a card or row that is already focusable. */
  asChild?: boolean;
  className?: string;
}

export function ContextMenu({ items, children, asChild, className }: ContextMenuProps) {
  return (
    <Menu.Root>
      {/* Spread on purpose: in Base UI projects the shadcn CLI removes a plain asChild */}
      <Menu.Trigger {...{ asChild }} tabIndex={asChild ? undefined : 0} className={asChild ? undefined : cn("outline-none focus-visible:ring-2 focus-visible:ring-ring/40", className)}>
        {children}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="z-50 min-w-52 rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          {items.map((item, i) =>
            item === "separator" ? (
              <Menu.Separator key={i} className="-mx-1 my-1 h-px bg-border" />
            ) : (
              <Menu.Item
                key={item.label}
                disabled={item.disabled}
                onSelect={item.onSelect}
                className={cn(
                  "flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] outline-none data-[disabled]:opacity-40 [&_svg]:size-3.5",
                  item.danger
                    ? "text-red-600 data-[highlighted]:bg-red-500/10 dark:text-red-400"
                    : "data-[highlighted]:bg-muted [&_svg]:text-muted-foreground"
                )}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {item.shortcut && <span className="text-xs text-muted-foreground">{item.shortcut}</span>}
              </Menu.Item>
            )
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
