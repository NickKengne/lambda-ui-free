"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface ReleaseCheck { id: string; label: string; detail: string; state: "passed" | "running" | "failed" | "waiting"; required?: boolean; owner?: string; action?: { label: string; onSelect: () => void } }

export interface ReleaseReadinessProps { version: string; checks: ReleaseCheck[]; onShip: () => Promise<void>; className?: string }

export function ReleaseReadiness({ version, checks, onShip, className }: ReleaseReadinessProps) {
  const [phase, setPhase] = React.useState<"idle" | "shipping" | "shipped" | "error">("idle");
  const passed = checks.filter((c) => c.state === "passed").length;
  const blockers = checks.filter((c) => c.required && c.state !== "passed");
  return (
    <section aria-label={`Release ${version}`} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center gap-4 p-4">
        <span aria-hidden className="relative grid size-11 shrink-0 place-items-center text-xs font-medium tabular-nums">
          <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90"><circle cx="22" cy="22" r="20" fill="none" strokeWidth="2.5" className="stroke-foreground/10" /><circle cx="22" cy="22" r="20" fill="none" strokeWidth="2.5" strokeLinecap="round" pathLength={100} strokeDasharray={`${(passed / checks.length) * 100} 100`} className={cn("transition-[stroke-dasharray] duration-500 motion-reduce:transition-none", blockers.length ? "stroke-amber-500" : "stroke-emerald-600 dark:stroke-emerald-500")} /></svg>
          <AnimatedCounter value={`${passed}/${checks.length}`} />
        </span>
        <div className="min-w-0 flex-1"><h3 className="font-medium">Version {version}</h3><p role="status" className="text-muted-foreground">{phase === "shipped" ? "On its way to the stores" : phase === "error" ? "It did not go through. Try again." : blockers.length ? <AnimatedCounter value={`${blockers.length} to fix before release`} /> : "Ready to release"}</p></div>
        <Button disabled={!!blockers.length || phase === "shipped"} loading={phase === "shipping"} onClick={async () => { setPhase("shipping"); try { await onShip(); setPhase("shipped"); } catch { setPhase("error"); } }}>{phase === "shipped" ? "Released" : "Release"}</Button>
      </header>
      <ul className="divide-y divide-border border-t border-border">
        {checks.map((c) => (
          <li key={c.id} className="flex min-h-12 items-center gap-3 px-4 py-2">
            <span className={cn("grid size-4 shrink-0 place-items-center", c.state === "passed" ? "text-emerald-600 dark:text-emerald-500" : c.state === "failed" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>
              {c.state === "waiting" ? <span aria-hidden className="size-2.5 rounded-full border border-dashed border-current" /> : <HugeiconsIcon icon={c.state === "passed" ? Tick02Icon : c.state === "failed" ? Cancel01Icon : Loading03Icon} aria-hidden className={cn("size-4", c.state === "running" && "animate-spin motion-reduce:animate-none")} />}
              <span className="sr-only">{c.state}</span>
            </span>
            <span className="min-w-0 flex-1"><span className="block">{c.label}{!c.required && <span className="text-muted-foreground"> (optional)</span>}</span><span className="block truncate text-xs text-muted-foreground">{c.detail}</span></span>
            {c.action && c.state !== "passed" && c.state !== "running" && <Button variant="secondary" size="sm" onClick={c.action.onSelect}>{c.action.label}</Button>}
            {c.owner && <Avatar name={c.owner} size="xs" />}
          </li>
        ))}
      </ul>
    </section>
  );
}
