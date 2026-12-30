"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface IconMorphProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** Off, then on. */
  icons: [React.ReactNode, React.ReactNode];
  /** What a click does in each state, for example ["Play", "Pause"]. */
  labels: [string, string];
  on?: boolean;
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
}

/** An icon button whose icon turns into the other one. */
export function IconMorph({ icons, labels, on, defaultOn = false, onChange, className, ...props }: IconMorphProps) {
  const [inner, setInner] = React.useState(defaultOn);
  const active = on ?? inner;
  return (
    <button
      type="button"
      aria-label={labels[active ? 1 : 0]}
      title={labels[active ? 1 : 0]}
      onClick={() => {
        setInner(!active);
        onChange?.(!active);
      }}
      className={cn("grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 [&_svg]:size-4", className)}
      {...props}
    >
      {icons.map((icon, i) => (
        <span
          key={i}
          aria-hidden
          className={cn(
            "col-start-1 row-start-1 transition-[opacity,transform,filter] duration-200 motion-reduce:transition-none",
            (i === 1) !== active && (i ? "rotate-90 scale-50 opacity-0 blur-[2px]" : "-rotate-90 scale-50 opacity-0 blur-[2px]")
          )}
        >
          {icon}
        </span>
      ))}
    </button>
  );
}
