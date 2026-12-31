"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { Button, type ButtonProps } from "@/components/lambda/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

/** Spread on purpose: in Base UI projects the shadcn CLI rewrites a plain asChild, and these parts are Radix. */
const slot = { asChild: true } as const;

export interface SplitButtonProps extends Omit<ButtonProps, "size"> {
  actions: { label: string; icon?: React.ReactNode; onSelect?: () => void }[];
  /** Accessible name of the arrow button. */
  menuLabel?: string;
}

export function SplitButton({ actions, menuLabel = "More actions", variant = "secondary", className, children, ...props }: SplitButtonProps) {
  return (
    <div className={cn("inline-flex", className)}>
      <Button variant={variant} className="rounded-r-none focus-visible:z-10" {...props}>
        {children}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger {...slot}>
          <Button
            variant={variant}
            size="icon"
            aria-label={menuLabel}
            className={cn("w-7 rounded-l-none focus-visible:z-10", variant === "primary" ? "ml-px" : "-ml-px")}
          >
            <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="!size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {actions.map((action) => (
            <DropdownMenuItem key={action.label} icon={action.icon} onSelect={action.onSelect}>
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
