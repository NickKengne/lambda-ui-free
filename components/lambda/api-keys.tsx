"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Key01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { CopyButton } from "@/components/lambda/copy-button";
import { fieldClass } from "@/components/lambda/input";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

export interface ApiKey { id: string; name: string; /** Only the start and the end, never the whole key. */ hint: string; access: string; created: string; used: string }

export interface ApiKeysProps { keys: ApiKey[]; access: { value: string; label: string; description?: string }[]; /** Resolve with the full key. It is shown once. */ onCreate: (name: string, access: string) => Promise<string>; onRevoke: (id: string) => Promise<void>; className?: string }

export function ApiKeys({ keys, access, onCreate, onRevoke, className }: ApiKeysProps) {
  const [mode, setMode] = React.useState<"list" | "new">("list");
  const [name, setName] = React.useState("");
  const [level, setLevel] = React.useState(access[0].value);
  const [secret, setSecret] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [asking, setAsking] = React.useState<string | null>(null);
  const [error, setError] = React.useState("");
  const attempt = async (work: () => Promise<void>, message: string) => { setBusy(true); setError(""); try { await work(); } catch { setError(message); } setBusy(false); };
  return (
    <section aria-label="API keys" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border py-2.5 pl-4 pr-2.5"><h3 className="font-medium">API keys</h3>{mode === "list" && !secret && <Button size="sm" onClick={() => setMode("new")}>New key</Button>}</header>
      {mode === "new" && (
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) attempt(async () => { setSecret(await onCreate(name.trim(), level)); setMode("list"); setName(""); }, "The key was not created. Try again."); }} className="flex flex-wrap items-end gap-2 border-b border-border bg-muted/30 p-4">
          <label className="grid min-w-40 flex-1 gap-1.5"><span>Name</span><input autoFocus value={name} placeholder="Production server" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setMode("list")} className={cn(fieldClass, "h-8")} /></label>
          <div className="grid gap-1.5"><span>Access</span><Select aria-label="Access" options={access} value={level} onValueChange={setLevel} className="w-36" /></div>
          <Button variant="ghost" onClick={() => setMode("list")}>Cancel</Button><Button type="submit" loading={busy} disabled={!name.trim()}>Create</Button>
        </form>
      )}
      {secret && <div role="status" className="border-b border-border bg-muted/30 p-4"><p className="font-medium">Copy your key now</p><p className="text-muted-foreground">You will not see it again.</p><div className="mt-3 flex items-center gap-2"><code className="flex h-8 min-w-0 flex-1 items-center overflow-x-auto rounded-lg border border-border bg-background px-2.5 text-xs">{secret}</code><CopyButton value={secret} label="Copy" /><Button size="sm" className="h-8" onClick={() => setSecret("")}>Done</Button></div></div>}
      {error && <p role="alert" className="border-b border-border px-4 py-2.5 text-red-600 dark:text-red-400">{error}</p>}
      <ul className="divide-y divide-border">
        {keys.map((k) => (
          <li key={k.id} className="flex min-h-14 items-center gap-3 py-2 pl-4 pr-2">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground"><HugeiconsIcon icon={Key01Icon} className="size-4" /></span>
            {asking === k.id ? (
              <div role="alertdialog" aria-label={`Revoke ${k.name}?`} onKeyDown={(e) => e.key === "Escape" && setAsking(null)} className="flex min-w-0 flex-1 items-center gap-2"><p className="min-w-0 flex-1">Apps that use {k.name} stop working.</p><Button autoFocus variant="ghost" size="sm" onClick={() => setAsking(null)}>Keep</Button><Button variant="danger" size="sm" loading={busy} onClick={() => attempt(async () => { await onRevoke(k.id); setAsking(null); }, "The key still works. Try again.")}>Revoke</Button></div>
            ) : (
              <><div className="min-w-0 flex-1"><p className="truncate">{k.name}</p><p className="truncate text-xs text-muted-foreground">{k.hint}</p></div><div className="hidden text-right text-xs text-muted-foreground sm:block"><p>{access.find((a) => a.value === k.access)?.label}</p><p>{k.used}</p></div><Button variant="ghost" size="sm" aria-label={`Revoke ${k.name}`} onClick={() => setAsking(k.id)}>Revoke</Button></>
            )}
          </li>
        ))}
        {!keys.length && <li className="py-12 text-center text-muted-foreground">No key yet.</li>}
      </ul>
    </section>
  );
}
