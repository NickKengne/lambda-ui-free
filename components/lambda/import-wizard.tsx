"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Tick02Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

export interface ImportField { id: string; label: string; required?: boolean; /** Other names a column may have. */ aliases?: string[]; /** Return a message when a value is wrong. */ check?: (value: string) => string | undefined }

export interface ImportWizardProps { noun: [one: string, many: string]; fields: ImportField[]; onImport: (rows: Record<string, string>[]) => Promise<void>; /** Offers a file to try with. */ sample?: string; className?: string }

/** Commas, semicolons or tabs, with quoted values. */
export function parseCsv(text: string) {
  const first = text.slice(0, text.indexOf("\n") < 0 ? undefined : text.indexOf("\n"));
  const sep = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const row = rows[rows.length - 1];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += c; i++; } else if (c === '"') quoted = false; else row[row.length - 1] += c; }
    else if (c === '"') quoted = true;
    else if (c === sep) row.push("");
    else if (c === "\n") rows.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return rows.map((r) => r.map((v) => v.trim())).filter((r) => r.some(Boolean));
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function ImportWizard({ noun, fields, onImport, sample, className }: ImportWizardProps) {
  const [table, setTable] = React.useState<string[][] | null>(null);
  const [map, setMap] = React.useState<Record<string, string>>({});
  const [step, setStep] = React.useState<"file" | "match" | "review" | "done">("file");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [over, setOver] = React.useState(false);
  const [count, setCount] = React.useState(0);

  function open(text: string) {
    const rows = parseCsv(text);
    if (rows.length < 2) return setError("This file has no rows under its header.");
    setError("");
    setTable(rows);
    setMap(Object.fromEntries(fields.map((f) => [f.id, String(rows[0].findIndex((h) => [f.id, f.label, ...(f.aliases ?? [])].some((n) => plain(n) === plain(h))))])));
    setStep("match");
  }
  const read = async (file?: File) => file && open(await file.text());
  const rows = (table?.slice(1) ?? []).map((r, i) => {
    const values = Object.fromEntries(fields.map((f) => [f.id, r[Number(map[f.id])] ?? ""]));
    const problems = fields.flatMap((f) => { const p = !values[f.id] ? (f.required ? "Missing" : undefined) : f.check?.(values[f.id]); return p ? [`${f.label}: ${p.toLowerCase()}`] : []; });
    return { line: i + 2, values, problems };
  });
  const good = rows.filter((r) => !r.problems.length);
  const bad = rows.filter((r) => r.problems.length);
  const missing = fields.filter((f) => f.required && Number(map[f.id]) < 0);
  const say = (n: number) => `${n.toLocaleString("en-US")} ${noun[n === 1 ? 0 : 1]}`;

  return (
    <section aria-label={`Import ${noun[1]}`} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      {step === "file" && (
        <div className="p-4">
          <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]); }} className={cn("flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors focus-within:ring-2 focus-within:ring-ring/40", over ? "border-foreground/60 bg-muted" : "border-border hover:bg-muted/40")}>
            <input type="file" accept=".csv,.tsv,text/csv" className="sr-only" onChange={(e) => { read(e.target.files?.[0]); e.target.value = ""; }} />
            <HugeiconsIcon icon={Upload04Icon} aria-hidden className="size-5 text-muted-foreground" /><span className="mt-3 font-medium">Drop a CSV file</span><span className="mt-0.5 text-muted-foreground">or click to choose one</span>
          </label>
          {error && <p role="alert" className="mt-3 text-red-600 dark:text-red-400">{error}</p>}
          {sample && <Button variant="ghost" size="sm" className="mt-2" onClick={() => open(sample)}>Try with a sample file</Button>}
        </div>
      )}
      {step === "match" && table && (
        <>
          <div className="p-4"><h3 className="font-medium">Match your columns</h3><p className="text-muted-foreground">{say(rows.length)} found. We matched what we could.</p>
            <ul className="mt-4 grid gap-2">{fields.map((f) => <li key={f.id} className="grid grid-cols-[1fr_16px_1fr] items-center gap-3"><Select aria-label={`Column for ${f.label}`} value={map[f.id]} onValueChange={(v) => setMap({ ...map, [f.id]: v })} options={[{ value: "-1", label: "Not in this file" }, ...table[0].map((h, i) => ({ value: String(i), label: h || `Column ${i + 1}` }))]} className="w-full" /><HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-4 text-muted-foreground" /><span className="min-w-0"><span className="block truncate">{f.label}{f.required && <span className="text-muted-foreground"> (required)</span>}</span><span className="block truncate text-xs text-muted-foreground">{Number(map[f.id]) >= 0 ? table[1][Number(map[f.id])] || "Empty in the first row" : ""}</span></span></li>)}</ul>
          </div>
          <footer className="flex items-center gap-2 border-t border-border p-2.5"><Button variant="ghost" onClick={() => setStep("file")}>Back</Button><p className="flex-1 text-right text-xs text-muted-foreground">{missing.length ? `Still needs ${missing.map((m) => m.label).join(", ")}` : ""}</p><Button disabled={missing.length > 0} onClick={() => setStep("review")}>Review</Button></footer>
        </>
      )}
      {step === "review" && (
        <>
          <div className="p-4 pb-3"><h3 className="font-medium"><AnimatedCounter value={`${say(good.length)} ready`} rollIn /></h3><p className="text-muted-foreground">{bad.length ? `${say(bad.length)} with a problem will be skipped.` : "No problem found."}</p></div>
          <div tabIndex={0} aria-label="Rows" className="max-h-60 overflow-auto border-y border-border outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">
            <table className="w-full text-xs"><thead className="sticky top-0 bg-background"><tr className="text-muted-foreground"><th scope="col" className="py-2 pl-4 text-left font-normal">Line</th>{fields.map((f) => <th key={f.id} scope="col" className="px-3 text-left font-normal">{f.label}</th>)}</tr></thead>
              <tbody>{[...bad, ...good].slice(0, 50).map((r) => <tr key={r.line} className={cn("border-t border-border/60", r.problems.length && "bg-red-500/[.05]")}><td className="py-2 pl-4 tabular-nums text-muted-foreground">{r.line}</td>{fields.map((f) => <td key={f.id} className="max-w-44 truncate px-3">{r.problems.find((p) => p.startsWith(`${f.label}:`)) ? <span className="text-red-600 dark:text-red-400">{r.values[f.id] || "Missing"}</span> : r.values[f.id]}</td>)}</tr>)}</tbody></table>
          </div>
          <footer className="flex items-center gap-2 p-2.5"><Button variant="ghost" disabled={busy} onClick={() => setStep("match")}>Back</Button><p role="alert" className="flex-1 text-right text-xs text-red-600 dark:text-red-400">{error}</p><Button loading={busy} disabled={!good.length} onClick={async () => { setBusy(true); setError(""); try { await onImport(good.map((r) => r.values)); setCount(good.length); setStep("done"); } catch { setError("Nothing was imported. Try again."); } setBusy(false); }}>Import {good.length}</Button></footer>
        </>
      )}
      {step === "done" && <div role="status" className="grid min-h-60 place-content-center justify-items-center gap-1 text-center"><HugeiconsIcon icon={Tick02Icon} aria-hidden className="mb-2 size-5" /><p className="font-medium">{say(count)} imported</p><Button variant="ghost" size="sm" className="mt-2" onClick={() => { setTable(null); setStep("file"); }}>Import another file</Button></div>}
    </section>
  );
}
