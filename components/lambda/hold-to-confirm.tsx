"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface HoldToConfirmProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  onConfirm: () => void;
  /** Hold time in ms. */
  duration?: number;
  confirmedLabel?: string;
}

export function HoldToConfirm({
  onConfirm,
  duration = 1200,
  confirmedLabel = "Deleted",
  children,
  className,
  ...props
}: HoldToConfirmProps) {
  const [state, setState] = React.useState<"idle" | "holding" | "done">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  function start() {
    if (state !== "idle") return;
    setState("holding");
    timer.current = setTimeout(() => {
      setState("done");
      onConfirm();
      timer.current = setTimeout(() => setState("idle"), 1600);
    }, duration);
  }

  function cancel() {
    if (state !== "holding") return;
    clearTimeout(timer.current);
    setState("idle");
  }

  return (
    <button
      type="button"
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "relative h-8 touch-none select-none overflow-hidden rounded-lg border border-border bg-background px-3 text-[13px] font-medium text-red-600 outline-none dark:text-red-400",
        "focus-visible:ring-2 focus-visible:ring-red-500/40",
        className
      )}
      {...props}
    >
      <span aria-live="polite">{state === "done" ? confirmedLabel : children}</span>
      {/* Same label on red, revealed left to right while holding */}
      <span
        aria-hidden
        className="absolute inset-0 flex items-center justify-center bg-red-600 text-white"
        style={{
          clipPath: state === "idle" ? "inset(0 100% 0 0)" : "inset(0 0 0 0)",
          transition: `clip-path ${state === "holding" ? `${duration}ms linear` : "200ms ease-out"}`,
        }}
      >
        {state === "done" ? confirmedLabel : children}
      </span>
    </button>
  );
}
