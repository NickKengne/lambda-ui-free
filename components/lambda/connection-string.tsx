"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, EyeOffIcon } from "@hugeicons/core-free-icons";
import { CopyButton } from "@/components/lambda/copy-button";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { TextScramble } from "@/components/lambda/text-scramble";
import { cn } from "@/lib/utils";

export interface ConnectionMode { id: string; label: string; /** Write {password} where the secret goes. */ value: string; note?: string }

export interface ConnectionStringProps { modes: ConnectionMode[]; password: string; title?: string; className?: string }

export function ConnectionString({ modes, password, title = "Connect", className }: ConnectionStringProps) {
  const [id, setId] = React.useState(modes[0].id);
  const [shown, setShown] = React.useState(false);
  const mode = modes.find((m) => m.id === id) ?? modes[0];
  const [before, after] = mode.value.split("{password}");
  React.useEffect(() => { if (!shown) return; const t = setTimeout(() => setShown(false), 20000); return () => clearTimeout(t); }, [shown]);
  return (
    <section aria-label={title} className={cn("w-full max-w-xl rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5"><h3 className="font-medium">{title}</h3>
        <div role="group" aria-label="Connection type" className="relative flex rounded-lg bg-muted p-0.5 text-xs"><SlidingHighlight className="rounded-md border border-border bg-background" />{modes.map((m) => <button key={m.id} type="button" aria-pressed={m.id === id} onClick={() => setId(m.id)} className={cn("relative h-6 rounded-md px-2.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", m.id === id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>{m.label}</button>)}</div>
      </div>
      <div className="m-4 flex items-start gap-1 rounded-lg bg-muted py-1.5 pl-3.5 pr-1.5">
        <code className="min-w-0 flex-1 break-all py-1.5 text-xs leading-5"><TextScramble text={before} />{after !== undefined && <span className="text-emerald-700 dark:text-emerald-400"><TextScramble text={shown ? password : "\u2022".repeat(password.length)} /></span>}{after && <TextScramble text={after} />}</code>
        <button type="button" aria-pressed={shown} aria-label={shown ? "Hide the password" : "Show the password"} title={shown ? "Hide" : "Show"} onClick={() => setShown(!shown)} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={shown ? EyeOffIcon : EyeIcon} aria-hidden className="size-4" /></button>
        <CopyButton value={mode.value.replace("{password}", password)} aria-label="Copy with the password" />
      </div>
      {mode.note && <p className="-mt-1 px-4 pb-4 text-xs text-muted-foreground">{mode.note}</p>}
    </section>
  );
}
