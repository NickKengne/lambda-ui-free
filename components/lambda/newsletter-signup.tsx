"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface NewsletterSignupProps { title: string; text: string; /** Throw an Error to show its message. */ onSubmit: (email: string) => Promise<void>; action?: string; note?: string; className?: string }

export function NewsletterSignup({ title, text, onSubmit, action = "Subscribe", note, className }: NewsletterSignupProps) {
  const id = React.useId();
  const [email, setEmail] = React.useState("");
  const [phase, setPhase] = React.useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = React.useState("");
  const field = React.useRef<HTMLInputElement>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError("Enter a valid email address."); return field.current?.focus(); }
    setPhase("sending");
    try { await onSubmit(email); setPhase("done"); } catch (reason) { setPhase("idle"); setError(reason instanceof Error ? reason.message : "It did not go through. Try again."); }
  }
  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground grid items-center gap-x-10 gap-y-5 p-6 md:grid-cols-2", className)}>
      <div><h2 className="text-balance text-lg font-medium tracking-tight">{title}</h2><p className="mt-1.5 max-w-[44ch] leading-relaxed text-muted-foreground">{text}</p></div>
      {phase === "done" ? <p role="status" className="flex min-h-10 items-center gap-2"><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4 shrink-0 text-emerald-600 dark:text-emerald-500" />Check your inbox, we sent a link to {email}</p> : (
        <form noValidate onSubmit={submit}><div className="flex gap-2"><input ref={field} type="email" aria-label="Email" autoComplete="email" placeholder="you@company.com" aria-invalid={!!error} aria-describedby={`${id}-note`} value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} className={cn(fieldClass, "h-10")} /><Button type="submit" size="lg" loading={phase === "sending"}>{action}</Button></div><p id={`${id}-note`} role={error ? "alert" : undefined} className={cn("mt-2 min-h-4 text-xs", error ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{error || note}</p></form>
      )}
    </section>
  );
}
