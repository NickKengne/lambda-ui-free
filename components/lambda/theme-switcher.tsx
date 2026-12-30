"use client";

import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { HugeiconsIcon } from "@hugeicons/react";
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "system", label: "System", icon: ComputerIcon },
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
];

export interface ThemeSwitcherProps {
  /** "system", "light" or "dark". Leave undefined until the theme is known. */
  value?: string;
  onValueChange: (theme: string) => void;
  className?: string;
}

/** Works with any theme library, for example next-themes. */
export function ThemeSwitcher({ value, onValueChange, className }: ThemeSwitcherProps) {
  return (
    <RadioGroup.Root aria-label="Theme" orientation="horizontal" value={value ?? ""} onValueChange={onValueChange} className={cn("relative inline-flex rounded-full border border-border bg-background p-0.5", className)}>
      <SlidingHighlight className="rounded-full bg-foreground/[.08]" />
      {THEMES.map((theme) => (
        <RadioGroup.Item
          key={theme.value}
          value={theme.value}
          aria-label={theme.label}
          title={theme.label}
          className="relative grid size-7 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=checked]:text-foreground"
        >
          <HugeiconsIcon icon={theme.icon} aria-hidden className="relative size-3.5" />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
