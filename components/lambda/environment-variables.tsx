"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { Checkbox } from "@/components/lambda/checkbox";
import { CopyButton } from "@/components/lambda/copy-button";
import { fieldClass } from "@/components/lambda/input";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface EnvVariable { id: string; name: string; value: string; targets: string[] }

export interface EnvironmentVariablesProps { variables: EnvVariable[]; targets: string[]; onChange: (variables: EnvVariable[]) => void; className?: string }

/** Reads the content of a .env file. */
export function parseEnv(text: string) {
  return text.split("\n").flatMap((line) => {
    const m = /^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m) return [];
    const quoted = /^(["'])([\s\S]*)\1$/.exec(m[2]);
    return [{ name: m[1], value: quoted ? quoted[2] : m[2].replace(/\s+#.*$/, "") }];
  });
}

export function EnvironmentVariables({ variables, targets, onChange, className }: EnvironmentVariablesProps) {
  const [filter, setFilter] = React.useState("All");
  const [shown, setShown] = React.useState<string[]>([]);
  const [draft, setDraft] = React.useState({ name: "", value: "" });
  const [on, setOn] = React.useState(targets);
  const [said, setSaid] = React.useState("");
  const count = React.useRef(0);
  const list = variables.filter((v) => filter === "All" || v.targets.includes(filter));
  const taken = variables.some((v) => v.name === draft.name && v.targets.some((t) => on.includes(t)));

  function add(items: { name: string; value: string }[]) {
    const names = items.map((i) => i.name);
    onChange([...variables.map((v) => (names.includes(v.name) ? { ...v, targets: v.targets.filter((t) => !on.includes(t)) } : v)).filter((v) => v.targets.length), ...items.map((i) => ({ ...i, id: `new-${++count.current}`, targets: on }))]);
    setSaid(`${items.length} ${items.length > 1 ? "variables" : "variable"} saved`);
    setDraft({ name: "", value: "" });
  }

  return (
    <section aria-label="Environment variables" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <form onSubmit={(e) => { e.preventDefault(); if (/^[A-Za-z_]\w*$/.test(draft.name) && on.length) add([draft]); }} onPaste={(e) => { const found = parseEnv(e.clipboardData.getData("text")); if (found.length > 1 && on.length) { e.preventDefault(); add(found); } }} className="border-b border-border p-3">
        <div className="flex flex-wrap gap-2"><input aria-label="Name" placeholder="API_URL" spellCheck={false} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value.replace(/[\s-]/g, "_") })} className={cn(fieldClass, "h-8 min-w-32 flex-1 md:text-xs")} /><input aria-label="Value" placeholder="Value" spellCheck={false} autoComplete="off" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} className={cn(fieldClass, "h-8 min-w-32 flex-1 md:text-xs")} /><Button type="submit" disabled={!/^[A-Za-z_]\w*$/.test(draft.name) || !on.length}>{taken ? "Replace" : "Add"}</Button></div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">{targets.map((t) => <Checkbox key={t} label={t} checked={on.includes(t)} onCheckedChange={(v) => setOn(v === true ? [...on, t] : on.filter((x) => x !== t))} />)}<span role="status" className="ml-auto text-xs text-muted-foreground">{said || "Paste a .env file to add them all"}</span></div>
      </form>
      <div className="px-2.5 py-2"><SegmentedControl aria-label="Environment" value={filter} onValueChange={setFilter} options={["All", ...targets].map((t) => ({ value: t, label: t }))} /></div>
      <ul className="divide-y divide-border border-t border-border">
        {list.map((v) => (
          <li key={v.id} className="flex min-h-12 items-center gap-2 py-1.5 pl-4 pr-2">
            <div className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-2"><code className="truncate text-xs">{v.name}</code><code className="truncate text-xs text-muted-foreground">{shown.includes(v.id) ? v.value : <><span aria-hidden>••••••••••</span><span className="sr-only">Hidden</span></>}</code></div>
            <span className="hidden w-32 truncate text-right text-xs text-muted-foreground md:block">{v.targets.length === targets.length ? "All" : v.targets.join(", ")}</span>
            <button type="button" aria-label={`${shown.includes(v.id) ? "Hide" : "Show"} ${v.name}`} onClick={() => setShown(shown.includes(v.id) ? shown.filter((s) => s !== v.id) : [...shown, v.id])} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={shown.includes(v.id) ? ViewOffIcon : ViewIcon} aria-hidden className="size-3.5" /></button>
            <CopyButton value={v.value} aria-label={`Copy ${v.name}`} className="size-7 rounded-md" />
            <button type="button" aria-label={`Delete ${v.name}`} onClick={() => { onChange(variables.filter((x) => x.id !== v.id)); }} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Delete02Icon} aria-hidden className="size-3.5" /></button>
          </li>
        ))}
        {!list.length && <li className="py-10 text-center text-muted-foreground">Nothing for {filter === "All" ? "now" : filter}.</li>}
      </ul>
    </section>
  );
}
