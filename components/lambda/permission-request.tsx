"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface PermissionChoice { id: string; label: string; /** A second line, for example what "always" covers. */ note?: string }

export interface PermissionRequestProps {
  /** For example "Run a command" or "Edit a file". */
  title: string;
  /** What exactly it wants to do. */
  children: React.ReactNode;
  /** Why it asks, in one line. */
  reason?: string;
  /** Written as a warning. */
  risk?: string;
  choices?: PermissionChoice[];
  /** Called with the id of the choice, and a note when the answer is no. */
  onAnswer: (id: string, note?: string) => void;
  accent?: string;
  className?: string;
}

const CHOICES: PermissionChoice[] = [{ id: "yes", label: "Yes, once" }, { id: "always", label: "Yes, and do not ask again for this" }, { id: "no", label: "No, and tell it what to do instead" }];

export function PermissionRequest({ title, children, reason, risk, choices = CHOICES, onAnswer, accent = "#d97757", className }: PermissionRequestProps) {
  const [at, setAt] = React.useState(0);
  const [note, setNote] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const id = React.useId();
  React.useEffect(() => { root.current?.querySelector<HTMLElement>("[role=radio][tabindex='0']")?.focus({ preventScroll: true }); }, []);
  const pick = (i: number) => { setAt(i); if (choices[i].id === "no") setNote(""); else onAnswer(choices[i].id); };
  function key(e: React.KeyboardEvent) {
    if (note !== null) return;
    const n = Number(e.key);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (n >= 1 && n <= choices.length) { e.preventDefault(); pick(n - 1); }
    else if (step) { e.preventDefault(); const next = (at + step + choices.length) % choices.length; setAt(next); (root.current?.querySelectorAll("[role=radio]")[next] as HTMLElement)?.focus(); }
    else if (e.key === "Escape") { e.preventDefault(); onAnswer("no"); }
  }
  return (
    <motion.div ref={root} role="alertdialog" aria-labelledby={`${id}t`} aria-describedby={`${id}d`} onKeyDown={key} initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", duration: 0.4, bounce: 0.2 }} className={cn("w-full max-w-xl overflow-hidden rounded-xl border bg-background text-[13px] text-foreground", className)} style={{ borderColor: `color-mix(in srgb, ${accent} 55%, transparent)` }}>
      <div className="px-4 pb-3 pt-3.5"><h3 id={`${id}t`} className="font-medium" style={{ color: `color-mix(in srgb, ${accent} 78%, var(--color-foreground, hsl(var(--foreground))))` }}>{title}</h3><div id={`${id}d`}><div className="mt-2 max-h-56 overflow-auto rounded-lg bg-muted px-3 py-2 text-xs leading-5">{children}</div>{reason && <p className="mt-2 text-muted-foreground">{reason}</p>}{risk && <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">{risk}</p>}</div></div>
      {note === null ? (
        <div role="radiogroup" aria-label="Your answer" className="relative grid border-t border-border p-1.5">
          <SlidingHighlight target="[aria-checked=true]" className="rounded-lg bg-muted" />
          {choices.map((c, i) => <button key={c.id} type="button" role="radio" aria-checked={i === at} tabIndex={i === at ? 0 : -1} onPointerMove={() => setAt(i)} onClick={() => pick(i)} className="relative flex items-baseline gap-3 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/30"><span aria-hidden className="w-3 shrink-0 text-xs" style={{ color: i === at ? accent : "var(--color-muted-foreground, hsl(var(--muted-foreground)))" }}>{i + 1}</span><span>{c.label}{c.note && <span className="block text-xs text-muted-foreground">{c.note}</span>}</span></button>)}
        </div>
      ) : (
        <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={(e) => { e.preventDefault(); onAnswer("no", note.trim() || undefined); }} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setNote(null); } }} className="flex items-center gap-2.5 border-t border-border px-4 "><span aria-hidden className="font-semibold" style={{ color: accent }}>&gt;</span><input autoFocus aria-label="What to do instead" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should it do instead? Enter to send" className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></motion.form>
      )}
      <p className="hidden border-t border-border px-4 py-2 text-xs text-muted-foreground sm:block">{note === null ? `1 to ${choices.length} to answer, Escape to refuse` : "Escape to go back"}</p>
    </motion.div>
  );
}
