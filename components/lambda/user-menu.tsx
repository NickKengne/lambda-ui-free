"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Logout03Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

export interface UserMenuProps {
  user: { name: string; email: string; src?: string };
  /** Second line of the trigger, for example the plan. */
  detail?: string;
  items: ({ label: string; icon?: React.ReactNode; shortcut?: string; onSelect?: () => void } | "separator")[];
  onSignOut: () => void;
  className?: string;
}

export function UserMenu({ user, detail, items, onSignOut, className }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account of ${user.name}`}
        className={cn("flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left text-[13px] text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted", className)}
      >
        <Avatar name={user.name} src={user.src} size="md" />
        <span className="min-w-0 flex-1 leading-[18px]">
          <span className="block truncate font-medium">{user.name}</span>
          {detail && <span className="block truncate text-xs text-muted-foreground">{detail}</span>}
        </span>
        <HugeiconsIcon icon={UnfoldMoreIcon} aria-hidden className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-56">
        <p className="truncate px-2 py-1.5 text-xs text-muted-foreground">{user.email}</p>
        {items.map((item, i) =>
          item === "separator" ? (
            <DropdownMenuSeparator key={i} />
          ) : (
            <DropdownMenuItem key={item.label} icon={item.icon} shortcut={item.shortcut} onSelect={item.onSelect}>{item.label}</DropdownMenuItem>
          )
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<HugeiconsIcon icon={Logout03Icon} aria-hidden />} onSelect={onSignOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
