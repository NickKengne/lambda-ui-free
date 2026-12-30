"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { Select } from "@/components/lambda/select";
import { Switch } from "@/components/lambda/switch";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { cn } from "@/lib/utils";

export interface SettingRow { id: string; label: string; description?: string; type: "switch" | "text" | "select"; options?: { value: string; label: string }[] }
export interface SettingSection { id: string; title: string; icon: IconSvgElement; description?: string; rows: SettingRow[] }
export type SettingValues = Record<string, string | boolean>;

export interface SettingsPageProps { sections: SettingSection[]; values: SettingValues; onSave: (values: SettingValues) => Promise<void>; className?: string }

export function SettingsPage({ sections, values, onSave, className }: SettingsPageProps) {
  const id = React.useId();
  const [at, setAt] = React.useState(sections[0].id);
  const [saved, setSaved] = React.useState(values);
  const [draft, setDraft] = React.useState(values);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const section = sections.find((s) => s.id === at)!;
  const changed = Object.keys(draft).filter((k) => draft[k] !== saved[k]);
  const set = (key: string, value: string | boolean) => setDraft((d) => ({ ...d, [key]: value }));

  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      await onSave(draft);
      setSaved(draft);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground relative grid min-h-[400px] md:grid-cols-[188px_1fr]", className)}>
      <nav aria-label="Settings" className="relative flex gap-0.5 overflow-x-auto border-b border-border bg-muted/40 p-2 md:flex-col md:border-b-0 md:border-r">
        <SlidingHighlight className="rounded-lg bg-foreground/[.07]" />
        {sections.map((s) => (
          <button key={s.id} type="button" aria-current={s.id === at ? "page" : undefined} onClick={() => setAt(s.id)} className={cn("relative flex h-8 shrink-0 items-center gap-2.5 rounded-lg px-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40", s.id === at ? "font-medium" : "text-muted-foreground hover:text-foreground")}>
            <HugeiconsIcon icon={s.icon} aria-hidden className="size-4" />{s.title}{s.rows.some((r) => changed.includes(r.id)) && <span className="ml-auto size-1.5 rounded-full bg-sky-500"><span className="sr-only">Not saved</span></span>}
          </button>
        ))}
      </nav>
      <div className="min-w-0 p-5 pb-20">
        <h2 className="text-base font-medium">{section.title}</h2>
        {section.description && <p className="mt-0.5 text-muted-foreground">{section.description}</p>}
        <div className="mt-4 divide-y divide-border border-y border-border">
          {section.rows.map((r) => (
            <div key={r.id} className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-40"><label htmlFor={`${id}-${r.id}`}>{r.label}</label>{r.description && <p id={`${id}-${r.id}-d`} className="mt-0.5 text-xs text-muted-foreground">{r.description}</p>}</div>
              {r.type === "switch" ? <Switch id={`${id}-${r.id}`} aria-describedby={r.description && `${id}-${r.id}-d`} checked={!!draft[r.id]} onCheckedChange={(v) => set(r.id, v)} />
                : r.type === "select" ? <Select aria-label={r.label} options={r.options ?? []} value={String(draft[r.id])} onValueChange={(v) => set(r.id, v)} className="w-full sm:w-52" />
                : <input id={`${id}-${r.id}`} value={String(draft[r.id] ?? "")} onChange={(e) => set(r.id, e.target.value)} className={cn(fieldClass, "h-8 w-full sm:w-52")} />}
            </div>
          ))}
        </div>
      </div>
      <div role="status" className="absolute inset-x-0 bottom-0">
        {(changed.length > 0 || busy) && (
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-1.5 rounded-xl border border-border bg-popover p-1.5 pl-3.5 shadow-lg animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none md:left-[200px]">
            <span className="flex-1">{failed ? "Not saved. Try again." : <AnimatedCounter value={`${changed.length} unsaved ${changed.length > 1 ? "changes" : "change"}`} />}</span>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => setDraft(saved)}>Discard</Button><Button size="sm" loading={busy} onClick={save}>Save</Button>
          </div>
        )}
      </div>
    </div>
  );
}
