"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button, type ButtonProps } from "@/components/lambda/button";

type Status = "idle" | "pending" | "success" | "error";

export interface ActionButtonProps extends Omit<ButtonProps, "onClick" | "loading"> {
  /** Runs on click. The button follows the promise: pending, then success or error. */
  action: () => Promise<unknown>;
  pendingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  /** How long the result stays visible, in ms. */
  resetAfter?: number;
}

export function ActionButton({
  action,
  children,
  pendingLabel = "Working",
  successLabel = "Done",
  errorLabel = "Try again",
  resetAfter = 1800,
  ...props
}: ActionButtonProps) {
  const [status, setStatus] = React.useState<Status>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduced = useReducedMotion();

  React.useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    if (status === "pending") return;
    clearTimeout(timer.current);
    setStatus("pending");
    try {
      await action();
      setStatus("success");
    } catch {
      setStatus("error");
    }
    timer.current = setTimeout(() => setStatus("idle"), resetAfter);
  }

  const content = {
    idle: children,
    pending: <><HugeiconsIcon icon={Loading03Icon} aria-hidden className="animate-spin" />{pendingLabel}</>,
    success: <><HugeiconsIcon icon={Tick02Icon} aria-hidden />{successLabel}</>,
    error: <><HugeiconsIcon icon={Cancel01Icon} aria-hidden />{errorLabel}</>,
  }[status];

  return (
    <Button {...props} onClick={run} aria-busy={status === "pending"} aria-live="polite">
      <span className="relative inline-flex overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={status}
            initial={reduced ? { opacity: 0 } : { y: "110%" }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "-110%" }}
            transition={{ type: "spring", duration: 0.3, bounce: 0 }}
            className="inline-flex items-center gap-2"
          >
            {content}
          </motion.span>
        </AnimatePresence>
      </span>
    </Button>
  );
}
