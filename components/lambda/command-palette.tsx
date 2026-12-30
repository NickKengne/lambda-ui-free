"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import { Kbd } from "@/components/lambda/kbd";
import { cn } from "@/lib/utils";

export interface CommandGroup {
  heading: string;
  items: { id: string; label: string; icon?: React.ReactNode; shortcut?: string[]; keywords?: string[]; onSelect?: () => void }[];
}

/** Exact words first: the label, then the keywords. No fuzzy surprises. */
function rank(_value: string, search: string, keywords: string[] = []) {
  const query = search.trim().toLowerCase();
  const label = (keywords[0] ?? "").toLowerCase();
  const all = keywords.join(" ").toLowerCase();
  if (label.startsWith(query)) return 1;
  if (label.includes(query)) return 0.8;
  return query.split(/\s+/).every((word) => all.includes(word)) ? 0.5 : 0;
}

export interface CommandPaletteProps {
  groups: CommandGroup[];
  placeholder?: string;
  /** Called after any item runs, for example to close the dialog. */
  onDone?: () => void;
  autoFocus?: boolean;
  className?: string;
}

export function CommandPalette({ groups, placeholder = "Type a command or search", onDone, autoFocus, className }: CommandPaletteProps) {
  return (
    <Command filter={rank} label={placeholder} className={cn("w-full overflow-hidden rounded-xl border border-border bg-popover text-[13px] text-popover-foreground", className)}>
      <Command.Input
        autoFocus={autoFocus}
        placeholder={placeholder}
        className="h-11 w-full border-b border-border bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground/70 md:text-sm"
      />
      <Command.List className="max-h-80 overflow-y-auto p-1.5">
        <Command.Empty className="py-8 text-center text-muted-foreground">No results</Command.Empty>
        {groups.map((group) => (
          <Command.Group
            key={group.heading}
            heading={group.heading}
            className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            {group.items.map((item) => (
              <Command.Item
                key={item.id}
                value={item.id}
                keywords={[item.label, ...(item.keywords ?? [])]}
                onSelect={() => {
                  item.onSelect?.();
                  onDone?.();
                }}
                className="flex h-9 cursor-default select-none items-center gap-3 rounded-lg px-2.5 data-[selected=true]:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground"
              >
                {item.icon}
                <span className="flex-1 truncate">{item.label}</span>
                {item.shortcut && <Kbd keys={item.shortcut} />}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command>
  );
}

export interface CommandDialogProps extends Omit<CommandPaletteProps, "onDone" | "autoFocus"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The palette in a dialog. Opens with ⌘K or Ctrl+K. */
export function CommandDialog({ open, onOpenChange, ...props }: CommandDialogProps) {
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      onOpenChange(!open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[14vh] z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 outline-none"
        >
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          <CommandPalette {...props} onDone={() => onOpenChange(false)} className="shadow-2xl" />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
