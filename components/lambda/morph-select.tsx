"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface MorphOption { value: string; label: string; icon?: React.ReactNode; meta?: string; disabled?: boolean }
export interface MorphGroup { label?: string; options: MorphOption[] }

export interface MorphSelectProps {
  label: string;
  groups: MorphGroup[];
  value: string;
  onValueChange: (value: string) => void;
  /** Shows the label in the trigger, as a field. Leave it off for a pill in a toolbar. */
  showLabel?: boolean;
  className?: string;
}

/** A select whose trigger grows into its list on one spring, with a gliding highlight, groups and type-ahead. */
export function MorphSelect({ label, groups, value, onValueChange, showLabel, className }: MorphSelectProps) {
  const [open, setOpen] = React.useState(false);
  const all = React.useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const [lit, setLit] = React.useState(() => Math.max(0, all.findIndex((o) => o.value === value)));
  const root = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const typed = React.useRef({ text: "", at: 0 });
  const reduced = useReducedMotion();
  const id = React.useId();
  const chosen = all.find((o) => o.value === value);
  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 520, damping: 40, mass: 0.8 };

  React.useEffect(() => {
    if (!open) return;
    setLit(Math.max(0, all.findIndex((o) => o.value === value)));
    requestAnimationFrame(() => list.current?.focus());
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, all, value]);
  React.useEffect(() => { if (open) document.getElementById(`${id}-${lit}`)?.scrollIntoView({ block: "nearest" }); }, [lit, open, id]);

  const close = (focus = true) => { setOpen(false); if (focus) requestAnimationFrame(() => trigger.current?.focus()); };
  const pick = (o: MorphOption) => { if (o.disabled) return; onValueChange(o.value); close(); };
  const move = (by: number) => setLit((i) => { let n = i; for (let k = 0; k < all.length; k++) { n = (n + by + all.length) % all.length; if (!all[n].disabled) return n; } return i; });
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Home") { e.preventDefault(); setLit(0); }
    else if (e.key === "End") { e.preventDefault(); setLit(all.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(all[lit]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(false);
    else if (e.key.length === 1) {
      const now = Date.now(), t = typed.current;
      t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase(); t.at = now;
      const hit = all.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(t.text));
      if (hit >= 0) setLit(hit);
    }
  };

  let n = -1;
  return (
    <div ref={root} className={cn("relative inline-block text-[13px] text-foreground", className)}>
      <button ref={trigger} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${chosen?.label ?? "None"}`} onClick={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); } }}
        className={cn("flex h-8 items-center gap-2 rounded-full border border-border bg-background px-3 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40", open && "invisible")}>
        {showLabel && <span className="text-muted-foreground">{label}</span>}
        {chosen?.icon && <span className="grid size-4 place-items-center [&_svg]:size-4">{chosen.icon}</span>}
        <span className="font-medium">{chosen?.label ?? "None"}</span>
        <HugeiconsIcon icon={UnfoldMoreIcon} size={13} aria-hidden className="text-muted-foreground" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div key="panel" initial={{ opacity: 0.6, scale: 0.92, borderRadius: 999, height: 32 }} animate={{ opacity: 1, scale: 1, borderRadius: 14, height: "auto" }} exit={{ opacity: 0, scale: 0.96, borderRadius: 999, height: 32 }}
            transition={spring} style={{ transformOrigin: "top left" }}
            className="absolute left-0 top-0 z-50 w-max min-w-[240px] overflow-hidden border border-border bg-popover shadow-xl">
            <p className="flex h-8 items-center px-3 text-[12px] font-medium text-muted-foreground">{label}</p>
            <div ref={list} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${id}-${lit}`} onKeyDown={keys} className="max-h-72 overflow-y-auto px-1 pb-1 outline-none">
              {groups.map((g, gi) => (
                <div key={gi} role="group" aria-label={g.label}>
                  {g.label && <p className="px-2 pb-1 pt-2 text-[11px] text-muted-foreground">{g.label}</p>}
                  {g.options.map((o) => {
                    n += 1;
                    const i = n;
                    return (
                      <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value} aria-disabled={o.disabled || undefined}
                        onPointerMove={() => !o.disabled && setLit(i)} onClick={() => pick(o)}
                        className={cn("relative flex h-8 cursor-default items-center gap-2.5 rounded-lg px-2", o.disabled && "opacity-40")}>
                        {lit === i && <motion.span layoutId={`${id}-lit`} transition={spring} className="absolute inset-0 rounded-lg bg-muted" />}
                        {o.icon && <span className="relative grid size-4 place-items-center text-muted-foreground [&_svg]:size-4">{o.icon}</span>}
                        <span className="relative flex-1 truncate">{o.label}</span>
                        {o.meta && <span className="relative text-[12px] text-muted-foreground">{o.meta}</span>}
                        <span className="relative grid w-4 place-items-center">{o.value === value && <HugeiconsIcon icon={Tick02Icon} size={14} aria-hidden />}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
