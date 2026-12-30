import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-muted-foreground",
  info: "bg-sky-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  violet: "bg-violet-500",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof tones;
  /** Colored dot before the label. */
  dot?: boolean;
}

export function Badge({ tone = "neutral", dot = true, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-2 text-xs text-foreground", className)}
      {...props}
    >
      {dot && <span aria-hidden className={cn("size-1.5 rounded-full", tones[tone])} />}
      {children}
    </span>
  );
}
