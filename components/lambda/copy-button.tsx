"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  /** Visible label. Without it the button is icon only. */
  label?: string;
}

export function CopyButton({ value, label, className, ...props }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  const icon = "col-start-1 row-start-1 size-3.5 transition-[opacity,transform] duration-200 motion-reduce:transition-none";

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : label ? undefined : "Copy"}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-2 rounded-lg text-[13px] font-medium text-muted-foreground outline-none transition-colors",
        "hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
        label ? "px-2.5" : "w-8",
        className
      )}
      {...props}
    >
      <span aria-hidden className="grid">
        <HugeiconsIcon icon={Copy01Icon} className={cn(icon, copied && "scale-50 opacity-0")} />
        <HugeiconsIcon icon={Tick02Icon} className={cn(icon, !copied && "scale-50 opacity-0")} />
      </span>
      {label && (copied ? "Copied" : label)}
    </button>
  );
}
