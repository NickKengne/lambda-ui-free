"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface CountdownProps {
  to: Date;
  /** Names what ends, for example "Launch offer". */
  label: string;
  /** Shown once the time is over. */
  children?: React.ReactNode;
  onComplete?: () => void;
  className?: string;
}

const UNITS = [["Days", 86400], ["Hours", 3600], ["Minutes", 60], ["Seconds", 1]] as const;

export function Countdown({ to, label, children, onComplete, className }: CountdownProps) {
  // Unknown until the page is in the browser, so server and client agree
  const [left, setLeft] = React.useState<number | null>(null);
  const end = to.getTime();
  const complete = React.useRef(onComplete);
  React.useEffect(() => {
    complete.current = onComplete;
  });

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const ms = end - Date.now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms <= 0) return complete.current?.();
      // Wait for the next full second, so it never drifts
      timer = setTimeout(tick, ms % 1000 || 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [end]);

  if (left === 0) return <div role="status" className={cn("text-[13px] text-foreground", className)}>{children ?? `${label}: over`}</div>;

  let rest = left ?? 0;
  const parts = UNITS.map(([unit, seconds]) => {
    const value = Math.floor(rest / seconds);
    rest -= value * seconds;
    return { unit, value };
  });
  const spoken = left === null ? "" : parts.slice(0, 3).filter((p) => p.value).map((p) => `${p.value} ${p.unit.toLowerCase()}`).join(", ") || "less than a minute";

  return (
    <div role="timer" aria-label={`${label}: ${spoken}`} className={cn("inline-flex divide-x divide-border rounded-[10px] border border-border bg-background", className)}>
      {parts.map(({ unit, value }) => (
        <div key={unit} aria-hidden className="w-[68px] py-2.5 text-center">
          <p className="text-xl font-medium tabular-nums tracking-tight text-foreground"><AnimatedCounter value={left === null ? "00" : String(value).padStart(2, "0")} /></p>
          <p className="text-[11px] text-muted-foreground">{unit}</p>
        </div>
      ))}
    </div>
  );
}
