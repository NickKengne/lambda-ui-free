"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface SignupCtaProps {
  title: string;
  text?: string;
  /** Button label. */
  action?: string;
  /** Called with the email. Throw to show the message of the error. */
  onSubmit: (email: string) => Promise<void>;
  /** How many joined already. It goes up by one when this person does. */
  count?: { value: number; label: string };
  /** Faces next to the count. */
  faces?: React.ReactNode;
  className?: string;
}

/** A closing call with one field: the button turns into a confirmation and the count of people goes up. */
export function SignupCta({ title, text, action = "Join", onSubmit, count, faces, className }: SignupCtaProps) {
  const reduce = useReducedMotion();
  const [email, setEmail] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = React.useState("");
  const [extra, setExtra] = React.useState(0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("This email looks incomplete.");
    setError("");
    setState("sending");
    try {
      await onSubmit(email);
      setState("done");
      setExtra(1);
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  };

  return (
    <section className={cn("flex w-full flex-col items-center px-6 py-16 text-center text-foreground sm:py-20", className)}>
      <h2 className="max-w-[20ch] text-balance text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-[40px]">{title}</h2>
      {text && <p className="mt-3 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-muted-foreground">{text}</p>}
      <form onSubmit={submit} noValidate className="mt-8 w-full max-w-md">
        <motion.div layout={!reduce} className={cn("flex items-center gap-1.5 rounded-full border bg-background p-1.5 pl-4 transition-colors", error ? "border-red-500/50" : "border-border", "focus-within:ring-2 focus-within:ring-ring/30")}>
          <AnimatePresence initial={false} mode="popLayout">
            {state !== "done" ? (
              <motion.input key="field" exit={{ opacity: 0, x: -8 }} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@company.com" aria-label="Email" aria-invalid={!!error} aria-describedby="cta-message" disabled={state === "sending"}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            ) : (
              <motion.p key="thanks" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="min-w-0 flex-1 truncate text-left text-sm">Check {email} for the link.</motion.p>
            )}
          </AnimatePresence>
          <motion.button layout={!reduce} type="submit" disabled={state !== "idle"} className={cn("flex h-9 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full px-4 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40", state === "done" ? "w-9 bg-emerald-600 px-0 text-white" : "bg-foreground text-background")}>
            {state === "done" ? (
              <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}><HugeiconsIcon icon={Tick02Icon} aria-label="Done" className="size-4" /></motion.span>
            ) : state === "sending" ? (
              <><span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />Sending</>
            ) : action}
          </motion.button>
        </motion.div>
        <p id="cta-message" role="status" className={cn("mt-2 min-h-4 text-left text-xs", error ? "pl-4 text-red-600 dark:text-red-400" : "text-muted-foreground")}>{error}</p>
      </form>
      {count && (
        <div className="mt-3 flex items-center gap-2.5 text-[13px] text-muted-foreground">
          {faces && <span className="flex -space-x-1.5">{faces}</span>}
          <span><AnimatedCounter value={count.value + extra} className="font-medium text-foreground" /> {count.label}</span>
        </div>
      )}
    </section>
  );
}
