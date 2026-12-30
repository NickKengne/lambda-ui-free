"use client";

import * as React from "react";
import { toast as sonner } from "sonner";

export interface UndoToastOptions {
  title: string;
  onUndo: () => void;
  /** Runs once the delay is over, or when the toast is closed. Delete for real here. */
  onCommit?: () => void;
  /** Time to change one's mind, in ms. */
  duration?: number;
}

/** Act at once, and leave a few seconds to take it back. Needs the Toaster from Toast on the page. */
export function undoToast(options: UndoToastOptions) {
  const host = typeof window !== "undefined" ? window.__lambdaToastHost : undefined;
  if (host) return host.undoToast(options);
  const { title, onUndo, onCommit, duration = 6000 } = options;
  let settled = false;
  const settle = (action?: () => void) => {
    if (settled) return;
    settled = true;
    action?.();
  };

  return sonner.custom(
    (id) => (
      <div className="flex w-[min(356px,calc(100vw-2rem))] items-center gap-2.5 rounded-[10px] border border-border bg-popover py-2 pl-3 pr-2 font-sans text-[13px] text-popover-foreground shadow-lg">
        <style>{"@keyframes lambda-undo { to { stroke-dashoffset: 1 } }"}</style>
        <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="size-4 shrink-0 -rotate-90">
          <circle cx={10} cy={10} r={8} opacity={0.15} />
          {/* Stops while the pointer is on the toasts, like the timer does */}
          <circle cx={10} cy={10} r={8} pathLength={1} strokeDasharray={1} style={{ animation: `lambda-undo ${duration}ms linear forwards` }} className="[[data-sonner-toaster]:hover_&]:[animation-play-state:paused]" />
        </svg>
        <p className="flex-1 truncate">{title}</p>
        <button
          type="button"
          onClick={() => {
            settle(onUndo);
            sonner.dismiss(id);
          }}
          className="h-7 rounded-md border border-border px-2.5 text-xs font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          Undo
        </button>
      </div>
    ),
    { duration, onAutoClose: () => settle(onCommit), onDismiss: () => settle(onCommit) }
  );
}
