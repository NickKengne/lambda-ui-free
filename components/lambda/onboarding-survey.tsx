"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface SurveyQuestion { id: string; title: string; hint?: string; multiple?: boolean; options: { value: string; label: string; detail?: string }[] }

export interface OnboardingSurveyProps {
  product: string;
  questions: SurveyQuestion[];
  /** What setting up does, one line each, shown while `onDone` runs. */
  setup: (answers: Record<string, string[]>) => string[];
  onDone: (answers: Record<string, string[]>) => Promise<void>;
  onSkip?: () => void;
  className?: string;
}

/** A few questions before the product opens, one per screen with number keys for answers, then a setup list that ticks off what the answers changed. */
export function OnboardingSurvey({ product, questions, setup, onDone, onSkip, className }: OnboardingSurveyProps) {
  const [i, setI] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const [answers, setAnswers] = React.useState<Record<string, string[]>>({});
  const [done, setDone] = React.useState<string[] | null>(null);
  const [ticked, setTicked] = React.useState(0);
  const reduced = useReducedMotion();
  const q = questions[i];
  const group = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);
  // Keep keyboard focus in the card when a question replaces the last one
  React.useEffect(() => { if (!moved.current) { moved.current = true; return; } (group.current?.querySelector("button") as HTMLButtonElement | null)?.focus({ preventScroll: true }); }, [i]);
  const picked = answers[q?.id] ?? [];
  const go = (to: number) => { setDir(to > i ? 1 : -1); setI(to); };
  const finish = async (a: Record<string, string[]>) => {
    const lines = setup(a); setDone(lines);
    const run = onDone(a);
    for (let k = 1; k <= lines.length; k++) { await new Promise((r) => setTimeout(r, reduced ? 0 : 650)); setTicked(k); }
    await run;
  };
  const choose = (v: string) => {
    const next = q.multiple ? (picked.includes(v) ? picked.filter((x) => x !== v) : [...picked, v]) : [v];
    const a = { ...answers, [q.id]: next };
    setAnswers(a);
    if (!q.multiple) setTimeout(() => (i < questions.length - 1 ? go(i + 1) : void finish(a)), reduced ? 0 : 260);
  };

  return (
    <section aria-label={`Set up ${product}`} className={cn("w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-background text-foreground", className)}
      onKeyDown={(e) => { if (done || (e.target as HTMLElement).tagName === "INPUT") return; const n = Number(e.key); if (n >= 1 && n <= q.options.length) { e.preventDefault(); choose(q.options[n - 1].value); } if (e.key === "Enter" && q.multiple && picked.length) { e.preventDefault(); i < questions.length - 1 ? go(i + 1) : void finish(answers); } }}>
      <div className="h-1 bg-muted"><motion.div className="h-full bg-foreground" animate={{ width: `${((done ? questions.length : i) / questions.length) * 100}%` }} /></div>
      <div className="flex items-center justify-between px-6 pt-4 text-[12px] text-muted-foreground">
        {i > 0 && !done ? <button type="button" onClick={() => go(i - 1)} className="inline-flex items-center gap-1 rounded-md outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={ArrowLeft01Icon} size={13} aria-hidden />Back</button> : <span>{product}</span>}
        <span className="tabular-nums">{done ? "Setting up" : `${i + 1} of ${questions.length}`}</span>
      </div>
      <div className="relative min-h-[360px]">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          {!done ? (
            <motion.div key={q.id} custom={dir} initial={reduced ? false : { x: dir * 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduced ? undefined : { x: -dir * 40, opacity: 0 }} transition={{ duration: 0.25 }} className="px-6 pb-6 pt-5">
              <h3 className="font-display text-xl tracking-tight">{q.title}</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">{q.hint ?? (q.multiple ? "Pick all that apply." : "Pick one.")}</p>
              <div ref={group} role={q.multiple ? "group" : "radiogroup"} aria-label={q.title} className="mt-5 grid gap-2">
                {q.options.map((o, k) => {
                  const on = picked.includes(o.value);
                  return (
                    <button key={o.value} type="button" role={q.multiple ? "checkbox" : "radio"} aria-checked={on} onClick={() => choose(o.value)}
                      className={cn("flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", on ? "border-foreground bg-foreground/[.03]" : "border-border hover:border-foreground/25")}>
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border text-[11px] tabular-nums", on ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground")}>{on ? <HugeiconsIcon icon={Tick02Icon} size={12} aria-hidden /> : k + 1}</span>
                      <span className="min-w-0 flex-1"><span className="block text-[14px]">{o.label}</span>{o.detail && <span className="block text-[12px] text-muted-foreground">{o.detail}</span>}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 flex items-center justify-between">
                {onSkip ? <button type="button" onClick={onSkip} className="text-[12px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">Skip for now</button> : <span />}
                {q.multiple && <Button disabled={!picked.length} onClick={() => (i < questions.length - 1 ? go(i + 1) : void finish(answers))}>{i < questions.length - 1 ? "Continue" : "Finish"}</Button>}
              </div>
            </motion.div>
          ) : (
            <motion.div key="done" initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="px-6 pb-6 pt-5" aria-live="polite">
              <h3 className="font-display text-xl tracking-tight">{ticked >= done.length ? `${product} is ready` : `Setting up ${product}`}</h3>
              <ul className="mt-5 grid gap-3">
                {done.map((line, k) => (
                  <li key={line} className={cn("flex items-center gap-3 text-[14px] transition-colors", k < ticked ? "text-foreground" : k === ticked ? "text-foreground" : "text-muted-foreground")}>
                    <span className="grid size-5 shrink-0 place-items-center">
                      {k < ticked ? <motion.span initial={reduced ? false : { scale: 0 }} animate={{ scale: 1 }} className="grid size-5 place-items-center rounded-full bg-foreground text-background"><HugeiconsIcon icon={Tick02Icon} size={11} aria-hidden /></motion.span>
                        : k === ticked ? <HugeiconsIcon icon={Loading03Icon} size={15} className="animate-spin" aria-hidden /> : <span className="size-1.5 rounded-full bg-muted-foreground/40" />}
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
