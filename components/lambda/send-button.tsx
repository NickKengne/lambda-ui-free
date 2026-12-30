"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, StopIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

const STATES = { idle: { icon: ArrowUp02Icon, label: "Send" }, busy: { icon: StopIcon, label: "Stop" }, done: { icon: Tick02Icon, label: "Sent" } };

export interface SendButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Busy shows a ring and becomes a stop button. */
  state?: keyof typeof STATES;
  onSend: () => void;
  onStop?: () => void;
}

export function SendButton({ state = "idle", onSend, onStop, className, ...props }: SendButtonProps) {
  const reduced = useReducedMotion();
  const { icon, label } = STATES[state];
  return (
    <motion.button
      type="button" aria-label={label} whileTap={reduced ? undefined : { scale: 0.92 }}
      onClick={() => (state === "busy" ? onStop?.() : state === "idle" && onSend())}
      className={cn("relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-foreground text-background outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-35", className)}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={state} className="grid place-items-center"
          initial={reduced ? { opacity: 0 } : { y: state === "idle" ? 22 : 0, scale: state === "idle" ? 1 : 0.4, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: state === "idle" ? 0 : -26, scale: state === "idle" ? 0.4 : 1, opacity: 0 }}
          transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
        >
          <HugeiconsIcon icon={icon} aria-hidden className={cn("size-4", state === "busy" && "size-3 [&_path]:fill-current")} strokeWidth={2.2} />
        </motion.span>
      </AnimatePresence>
      {state === "busy" && <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 animate-spin motion-reduce:animate-none"><circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="24 74" opacity=".7" /></svg>}
    </motion.button>
  );
}
