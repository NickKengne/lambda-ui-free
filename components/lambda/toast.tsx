"use client";

import * as React from "react";
import { toast as sonner, Toaster as SonnerToaster } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, Cancel01Icon, InformationCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "error";

const tones = {
  info: { Icon: InformationCircleIcon, className: "text-sky-600 dark:text-sky-400" },
  success: { Icon: Tick02Icon, className: "text-emerald-600 dark:text-emerald-400" },
  error: { Icon: AlertCircleIcon, className: "text-red-600 dark:text-red-400" },
};

/** Render once, near the root of the app. */
export function Toaster(props: React.ComponentProps<typeof SonnerToaster>) {
  return <SonnerToaster position="bottom-right" {...props} />;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: Tone;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

/** Lets a page that embeds this one in a frame show its toasts instead. Leave unset in an app. */
declare global { interface Window { __lambdaToastHost?: { toast: (options: ToastOptions) => unknown; undoToast: (options: import("./undo-toast").UndoToastOptions) => unknown } } }

export function toast(options: ToastOptions) {
  const host = typeof window !== "undefined" ? window.__lambdaToastHost : undefined;
  if (host) return host.toast(options);
  const { title, description, tone = "info", action, duration = 4000 } = options;
  const { Icon, className } = tones[tone];
  return sonner.custom(
    (id) => (
      <div className="flex w-[min(356px,calc(100vw-2rem))] items-start gap-2.5 rounded-[10px] border border-border bg-popover p-3 font-sans text-popover-foreground shadow-lg">
        <span aria-hidden className={cn("mt-0.5 shrink-0", className)}>
          <HugeiconsIcon icon={Icon} className="size-[15px]" />
        </span>
        <div className="grid flex-1 gap-0.5">
          <p className="text-[13px] font-medium leading-[18px]">{title}</p>
          {description && <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              sonner.dismiss(id);
            }}
            className="rounded-md px-1.5 text-xs font-medium leading-[18px] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => sonner.dismiss(id)}
          className="grid size-[18px] shrink-0 place-items-center rounded text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
        </button>
      </div>
    ),
    { duration }
  );
}
