"use client";

import * as React from "react";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { Checkbox } from "@/components/lambda/checkbox";
import { cn } from "@/lib/utils";

export interface RolesAndPermissionsProps {
  roles: { id: string; name: string; people: number; /** Always has everything. */ locked?: boolean }[];
  groups: { label: string; permissions: { id: string; label: string; description?: string }[] }[];
  /** "role:permission" for each one that is granted. */
  value: string[];
  onSave: (value: string[]) => Promise<void>;
  className?: string;
}

export function RolesAndPermissions({ roles, groups, value, onSave, className }: RolesAndPermissionsProps) {
  const [saved, setSaved] = React.useState(value);
  const [draft, setDraft] = React.useState(value);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const changed = [...draft.filter((d) => !saved.includes(d)), ...saved.filter((s) => !draft.includes(s))];
  return (
    <section aria-label="Roles and permissions" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px]">
          <caption className="sr-only">What each role can do</caption>
          <thead><tr className="border-b border-border"><th scope="col" className="px-4 py-3 text-left font-medium">Permission</th>{roles.map((r) => <th key={r.id} scope="col" className="w-24 px-2 py-3 font-medium">{r.name}<span className="block font-normal text-xs text-muted-foreground">{r.people} {r.people === 1 ? "person" : "people"}</span></th>)}</tr></thead>
          {groups.map((g) => (
            <tbody key={g.label}>
              <tr><th scope="rowgroup" colSpan={roles.length + 1} className="bg-muted/50 px-4 py-1.5 text-left font-normal text-xs text-muted-foreground">{g.label}</th></tr>
              {g.permissions.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-b-0">
                  <th scope="row" className="px-4 py-2.5 text-left font-normal">{p.label}{p.description && <span className="block text-xs text-muted-foreground">{p.description}</span>}</th>
                  {roles.map((r) => {
                    const key = `${r.id}:${p.id}`;
                    return <td key={r.id} className={cn("transition-colors", changed.includes(key) && "bg-sky-500/10")}><span className="flex justify-center"><Checkbox aria-label={`${r.name}: ${p.label}`} disabled={r.locked} checked={r.locked || draft.includes(key)} onCheckedChange={(v) => setDraft(v === true ? [...draft, key] : draft.filter((d) => d !== key))} /></span></td>;
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <footer className="flex min-h-12 items-center gap-1.5 border-t border-border px-2 pl-4">
        <p role="status" className="flex-1 text-xs text-muted-foreground">{failed ? "Not saved. Try again." : changed.length ? <AnimatedCounter value={`${changed.length} ${changed.length > 1 ? "changes" : "change"} to save`} /> : "Everything is saved"}</p>
        {changed.length > 0 && <Button variant="ghost" size="sm" onClick={() => setDraft(saved)}>Discard</Button>}
        <Button size="sm" disabled={!changed.length} loading={busy} onClick={async () => { setBusy(true); setFailed(false); try { await onSave(draft); setSaved(draft); } catch { setFailed(true); } setBusy(false); }}>Save</Button>
      </footer>
    </section>
  );
}
