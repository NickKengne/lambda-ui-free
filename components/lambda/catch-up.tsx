"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Mark } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { TextShimmer } from "@/components/lambda/text-shimmer";
import { cn } from "@/lib/utils";

export interface CatchUpItem { id: string; source: string; title: string; detail: string; /** Someone waits for an answer. */ needsYou?: boolean; href?: string }

export interface CatchUpProps {
  ranges: string[];
  sources: { name: string; logo?: React.ReactNode }[];
  /** Most important first. */
  onCatchUp: (range: string, sources: string[], signal: AbortSignal) => Promise<CatchUpItem[]>;
  className?: string;
}

export function CatchUp({ ranges, sources, onCatchUp, className }: CatchUpProps) {
  const [range, setRange] = React.useState(ranges[0]);
  const [on, setOn] = React.useState(sources.map((s) => s.name));
  const [state, setState] = React.useState<"idle" | "reading" | "ready" | "error">("idle");
  const [items, setItems] = React.useState<CatchUpItem[]>([]);
  const [done, setDone] = React.useState<string[]>([]);
  const job = React.useRef<AbortController | null>(null);
  const left = items.filter((i) => !done.includes(i.id)).length;

  React.useEffect(() => () => job.current?.abort(), []);

  async function read(when = range) {
    job.current?.abort();
    const me = new AbortController();
    job.current = me;
    setState("reading");
    try {
      const next = await onCatchUp(when, on, me.signal);
      if (me.signal.aborted) return;
      setItems(next);
      setDone([]);
      setState("ready");
    } catch {
      if (!me.signal.aborted) setState("error");
    }
  }

  return (
    <section aria-label="Catch up" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="grid gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-medium">While you were away</h3>
          <SegmentedControl aria-label="Since when" options={ranges.map((r) => ({ value: r, label: r }))} value={range} onValueChange={(r) => { setRange(r); if (state !== "idle") read(r); }} />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {sources.map((s) => (
            <button key={s.name} type="button" aria-pressed={on.includes(s.name)} onClick={() => setOn(on.includes(s.name) ? on.filter((n) => n !== s.name) : [...on, s.name])} className="flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-xs outline-none transition-[opacity,background-color] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 aria-[pressed=false]:border-dashed aria-[pressed=false]:opacity-50">
              <Mark logo={s.logo} className="size-3.5" />{s.name}
            </button>
          ))}
          <Button size="sm" className="ml-auto" loading={state === "reading"} disabled={!on.length} onClick={() => read()}>{state === "idle" ? "Catch me up" : "Refresh"}</Button>
        </div>
      </header>
      <p role="status" className="sr-only">{state === "reading" ? "Reading" : state === "ready" ? `${items.length} things to know` : ""}</p>
      {state === "reading" && <div className="border-t border-border p-4"><TextShimmer>{`Reading ${on.join(", ")}`}</TextShimmer></div>}
      {state === "error" && <p role="alert" className="border-t border-border p-4 text-red-600 dark:text-red-400">Some apps did not answer. Refresh to try again.</p>}
      {state === "ready" && (
        <>
          <ol className="divide-y divide-border border-t border-border">
            {items.map((item, i) => {
              const checked = done.includes(item.id);
              return (
                <li key={item.id} style={{ animationDelay: `${i * 70}ms` }} className="flex gap-3 px-4 py-3 fill-mode-backwards animate-in fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none">
                  <Mark logo={sources.find((s) => s.name === item.source)?.logo} className="mt-0.5" />
                  <div className={cn("min-w-0 flex-1 transition-opacity", checked && "opacity-45")}>
                    <p className={cn("font-medium", checked && "line-through decoration-foreground/40")}>{item.href ? <a href={item.href} className="outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40">{item.title}</a> : item.title}</p>
                    <p className="mt-0.5 leading-relaxed text-muted-foreground">{item.detail}</p>
                    {item.needsYou && <p className="mt-1 flex items-center gap-1.5 text-xs"><span aria-hidden className="size-1.5 rounded-full bg-amber-500" />Waiting for you</p>}
                  </div>
                  <button type="button" role="checkbox" aria-checked={checked} aria-label={`Done: ${item.title}`} onClick={() => setDone(checked ? done.filter((d) => d !== item.id) : [...done, item.id])} className={cn("grid size-7 shrink-0 place-items-center rounded-md outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40", checked ? "text-foreground" : "text-muted-foreground/60")}>
                    <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4" />
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">{!items.length ? "Nothing happened. Enjoy the quiet." : left ? `${left} left` : "You are up to date."}</p>
        </>
      )}
    </section>
  );
}
