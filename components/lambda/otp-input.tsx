"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { cn } from "@/lib/utils";

export interface OtpInputProps {
  label?: string;
  length?: number;
  /** Called with the last digit. Throw an Error to refuse the code. */
  onComplete: (code: string) => Promise<void> | void;
  /** Shows a link to ask for another code, after a wait. */
  onResend?: () => void;
  resendAfter?: number;
  autoFocus?: boolean;
  className?: string;
}

export function OtpInput({ label = "Code", length = 6, onComplete, onResend, resendAfter = 30, autoFocus, className }: OtpInputProps) {
  const id = React.useId();
  const field = React.useRef<HTMLInputElement>(null);
  const [code, setCode] = React.useState("");
  const [focus, setFocus] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "checking" | "ok">("idle");
  const [error, setError] = React.useState("");
  const [wait, setWait] = React.useState(resendAfter);

  React.useEffect(() => {
    if (!onResend || wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait, onResend]);

  async function change(raw: string) {
    const next = raw.replace(/\D/g, "").slice(0, length);
    setCode(next);
    setError("");
    if (next.length < length) return;
    setState("checking");
    try {
      await onComplete(next);
      setState("ok");
    } catch (reason) {
      setState("idle");
      setCode("");
      setError(reason instanceof Error ? reason.message : "This code is not right.");
      requestAnimationFrame(() => field.current?.focus());
    }
  }

  return (
    <div className={cn("grid w-max gap-2 text-[13px] text-foreground", className)}>
      <label htmlFor={id} className="font-medium">{label}</label>
      <div className="relative">
        {/* One real field over drawn boxes: paste, autofill and screen readers keep working */}
        <input ref={field} id={id} autoFocus={autoFocus} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" value={code} readOnly={state !== "idle"} aria-invalid={!!error} aria-describedby={`${id}-note`} onChange={(e) => change(e.target.value)} onFocus={(e) => { setFocus(true); e.target.setSelectionRange(code.length, code.length); }} onBlur={() => setFocus(false)} className="absolute inset-0 z-10 size-full cursor-text opacity-0 text-base" />
        <div aria-hidden className="flex gap-1.5">
          {Array.from({ length }, (_, i) => (
            <span key={i} className={cn("grid h-11 w-9 place-items-center rounded-lg border bg-background text-lg font-medium tabular-nums transition-colors", error ? "border-red-500/70" : focus && state === "idle" && i === Math.min(code.length, length - 1) ? "border-foreground/60 ring-2 ring-ring/30" : "border-border", state === "checking" && "opacity-50", length === 6 && i === 2 && "mr-2")}>
              {code[i] ?? (focus && i === code.length ? <span className="h-5 w-px animate-pulse bg-foreground motion-reduce:animate-none" /> : "")}
            </span>
          ))}
        </div>
      </div>
      <p id={`${id}-note`} role="status" className={cn("flex min-h-5 items-center gap-1.5 text-xs", error ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>
        {error || (state === "checking" ? "Checking" : state === "ok" ? <><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5 text-emerald-600 dark:text-emerald-500" />Verified</> : "")}
      </p>
      {onResend && state !== "ok" && <button type="button" disabled={wait > 0} onClick={() => { onResend(); setWait(resendAfter); setError(""); }} className="w-fit rounded text-xs text-foreground underline-offset-2 hover:underline disabled:text-muted-foreground disabled:no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{wait > 0 ? <>New code in <span className="tabular-nums"><AnimatedCounter value={`${wait}s`} /></span></> : "Send a new code"}</button>}
    </div>
  );
}
