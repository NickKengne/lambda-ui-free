"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";

/** Spread on purpose: in Base UI projects the shadcn CLI rewrites a plain asChild, and these parts are Radix. */
const slot = { asChild: true } as const;

export interface ConfirmPopoverProps {
  /** The button that asks. */
  children: React.ReactElement;
  title: string;
  description?: string;
  confirmLabel?: string;
  danger?: boolean;
  /** Return a promise to show the wait. The popover closes when it is done. */
  onConfirm: () => void | Promise<unknown>;
}

/** A short question next to the button, for actions too small for a dialog. */
export function ConfirmPopover({ children, title, description, confirmLabel = "Confirm", danger, onConfirm }: ConfirmPopoverProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "busy" | "failed">("idle");
  const cancel = React.useRef<HTMLButtonElement>(null);

  async function confirm() {
    setState("busy");
    try {
      await onConfirm();
      setOpen(false);
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (state === "busy") return;
        setOpen(next);
        setState("idle");
      }}
    >
      <PopoverTrigger {...slot}>{children}</PopoverTrigger>
      <PopoverContent
        role="alertdialog"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-text` : undefined}
        className="w-64"
        onOpenAutoFocus={(e) => {
          // The safe choice comes first
          e.preventDefault();
          cancel.current?.focus();
        }}
      >
        <p id={`${id}-title`} className="font-medium">{title}</p>
        {description && <p id={`${id}-text`} className="mt-1 leading-relaxed text-muted-foreground">{description}</p>}
        {state === "failed" && <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">That did not work. Try again.</p>}
        <div className="mt-3 flex justify-end gap-1.5">
          <Button ref={cancel} size="sm" variant="ghost" disabled={state === "busy"} onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" variant={danger ? "danger" : "primary"} loading={state === "busy"} onClick={confirm}>{confirmLabel}</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
