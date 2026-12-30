"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Mark } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { RadioCards } from "@/components/lambda/radio-cards";
import { cn } from "@/lib/utils";

export interface SetupSource { id: string; name: string; detail: string; logo?: React.ReactNode }
export interface SetupChoice { value: string; label: string; description?: string }

export interface AiSetupWizardProps {
  title: string;
  sources: SetupSource[];
  /** Calls `progress` with 0 to 100 while it syncs. */
  onConnect: (id: string, progress: (value: number) => void) => Promise<void>;
  access: SetupChoice[];
  onFinish: (setup: { sources: string[]; access: string }) => void;
  className?: string;
}

const STEPS = ["Connect", "Access", "Review"];

export function AiSetupWizard({ title, sources, onConnect, access, onFinish, className }: AiSetupWizardProps) {
  const [step, setStep] = React.useState(0);
  const [sync, setSync] = React.useState<Record<string, number | "error">>({});
  const [who, setWho] = React.useState(access[0]?.value ?? "");
  const [finished, setFinished] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const connected = sources.filter((s) => sync[s.id] === 100);

  // A new step starts at its title, for keyboards and screen readers
  React.useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, finished]);

  const go = (next: number) => { moved.current = true; setStep(next); };

  async function connect(id: string) {
    const set = (value: number | "error") => setSync((all) => ({ ...all, [id]: value }));
    set(0);
    try {
      await onConnect(id, (value) => set(Math.min(99, Math.round(value))));
      set(100);
    } catch {
      set("error");
    }
  }

  const titles = ["What should it read?", "Who can ask?", "Ready to turn on"];

  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex h-11 items-center justify-between border-b border-border px-4">
        <p className="font-medium">{title}</p>
        <ol className="flex items-center gap-1.5">
          {STEPS.map((name, i) => <li key={name} aria-current={i === step ? "step" : undefined} className={cn("h-1 w-6 rounded-full transition-colors", i <= step ? "bg-foreground" : "bg-foreground/15")}><span className="sr-only">{name}</span></li>)}
        </ol>
      </header>
      {finished ? (
        <div className="grid min-h-72 content-center justify-items-center gap-1.5 p-6 text-center">
          <span className="mb-2 grid size-9 place-items-center rounded-full border border-border"><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4" /></span>
          <h3 ref={heading} tabIndex={-1} className="text-sm font-medium outline-none">{title} is on</h3>
          <p className="max-w-64 text-muted-foreground">It answers from {connected.map((s) => s.name).join(", ")}.</p>
        </div>
      ) : (
        <>
          <div className="min-h-72 p-4">
            <h3 ref={heading} tabIndex={-1} className="mb-3 text-sm font-medium outline-none">{titles[step]}</h3>
            {step === 0 && (
              <ul className="divide-y divide-border rounded-lg border border-border">
                {sources.map((s) => {
                  const state = sync[s.id];
                  const syncing = typeof state === "number" && state < 100;
                  return (
                    <li key={s.id} className="relative flex h-14 items-center gap-3 px-3">
                      <Mark logo={s.logo} className="size-5" />
                      <div className="min-w-0 flex-1"><p>{s.name}</p><p className={cn("truncate text-xs", state === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{state === "error" ? "Could not connect. Try again." : syncing ? "Reading your pages" : s.detail}</p></div>
                      {state === 100 ? <span className="flex items-center gap-1.5 pr-1 text-xs text-muted-foreground"><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5" />Connected</span>
                        : syncing ? <span className="pr-1 text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={`${state}%`} /></span>
                        : <Button variant="secondary" size="sm" aria-label={`Connect ${s.name}`} onClick={() => connect(s.id)}>Connect</Button>}
                      {syncing && <span role="progressbar" aria-label={`Reading ${s.name}`} aria-valuenow={state} aria-valuemin={0} aria-valuemax={100} className="absolute inset-x-0 -bottom-px h-px"><span className="block h-full bg-foreground transition-[width] motion-reduce:transition-none" style={{ width: `${state}%` }} /></span>}
                    </li>
                  );
                })}
              </ul>
            )}
            {step === 1 && <RadioCards aria-label="Who can ask?" options={access} value={who} onValueChange={setWho} />}
            {step === 2 && (
              <dl className="divide-y divide-border rounded-lg border border-border">
                {[["Reads", connected.map((s) => s.name).join(", ")], ["Open to", access.find((a) => a.value === who)?.label ?? ""]].map(([k, v]) => <div key={k} className="flex justify-between gap-6 px-3 py-2.5"><dt className="text-muted-foreground">{k}</dt><dd className="text-right">{v}</dd></div>)}
              </dl>
            )}
          </div>
          <footer className="flex items-center gap-1.5 border-t border-border p-2.5">
            {step > 0 && <Button variant="ghost" onClick={() => go(step - 1)}>Back</Button>}
            {step === 0 && !connected.length && <p className="pl-1.5 text-xs text-muted-foreground">Connect at least one</p>}
            <Button className="ml-auto" disabled={!connected.length} onClick={() => { if (step < 2) return go(step + 1); moved.current = true; setFinished(true); onFinish({ sources: connected.map((s) => s.id), access: who }); }}>{step < 2 ? "Continue" : "Turn on"}</Button>
          </footer>
        </>
      )}
    </section>
  );
}
