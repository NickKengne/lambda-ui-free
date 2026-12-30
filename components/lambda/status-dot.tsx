import * as React from "react";
import { cn } from "@/lib/utils";

const tones = { neutral: "bg-muted-foreground", success: "bg-emerald-500", warning: "bg-amber-500", danger: "bg-red-500" };

export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof tones;
  /** Soft ping, for things happening right now. */
  live?: boolean;
}

export function StatusDot({ tone = "neutral", live, className, children, ...props }: StatusDotProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px] text-foreground", className)} {...props}>
      <span aria-hidden className="relative flex size-1.5">
        {live && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden", tones[tone])} />}
        <span className={cn("relative size-1.5 rounded-full", tones[tone])} />
      </span>
      {children}
    </span>
  );
}
