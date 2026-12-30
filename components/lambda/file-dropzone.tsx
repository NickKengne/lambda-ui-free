"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, File02Icon, Tick02Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface Entry { id: number; name: string; size: number; progress: number; error?: string }

export interface FileDropzoneProps {
  label: string;
  /** Same syntax as the native attribute, for example "image/*,.pdf". */
  accept?: string;
  /** Largest file, in bytes. */
  maxSize?: number;
  /** Sends one file. Call onProgress with 0 to 100, and stop when the signal aborts. */
  upload: (file: File, onProgress: (percent: number) => void, signal: AbortSignal) => Promise<unknown>;
  onRemove?: (name: string) => void;
  className?: string;
}

const size = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);

/** Dropped files skip the browser's own filter, so check them here. */
function accepted(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) =>
    rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule
  );
}

export function FileDropzone({ label, accept, maxSize, upload, onRemove, className }: FileDropzoneProps) {
  const [entries, setEntries] = React.useState<Entry[]>([]);
  const [over, setOver] = React.useState(false);
  const next = React.useRef(0);
  const running = React.useRef(new Map<number, AbortController>());
  React.useEffect(() => {
    const all = running.current;
    return () => all.forEach((controller) => controller.abort());
  }, []);

  const patch = (id: number, change: Partial<Entry>) => setEntries((all) => all.map((e) => (e.id === id ? { ...e, ...change } : e)));

  function add(files: File[]) {
    for (const file of files) {
      const id = next.current++;
      const error = !accepted(file, accept) ? "This type is not accepted" : maxSize && file.size > maxSize ? `Larger than ${size(maxSize)}` : undefined;
      setEntries((all) => [...all, { id, name: file.name, size: file.size, progress: 0, error }]);
      if (error) continue;
      const controller = new AbortController();
      running.current.set(id, controller);
      upload(file, (progress) => patch(id, { progress: Math.min(99, progress) }), controller.signal)
        .then(() => patch(id, { progress: 100 }), () => patch(id, { error: "Upload failed" }))
        .finally(() => running.current.delete(id));
    }
  }

  return (
    <div className={cn("w-full text-[13px] text-foreground", className)}>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "grid cursor-pointer justify-items-center rounded-[10px] border border-dashed px-4 py-7 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/40",
          over ? "border-foreground/50 bg-muted" : "border-foreground/20 hover:border-foreground/40 hover:bg-muted/50"
        )}
      >
        <input
          type="file"
          multiple
          accept={accept}
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            // Lets people pick the same file again
            e.target.value = "";
          }}
          className="sr-only"
        />
        <HugeiconsIcon icon={Upload04Icon} aria-hidden className="mb-2 size-5 text-muted-foreground" />
        <span className="font-medium">{over ? "Drop to upload" : label}</span>
        <span className="mt-0.5 text-xs text-muted-foreground">Drop files here, or browse{maxSize ? `. Up to ${size(maxSize)} each` : ""}</span>
      </label>
      {entries.length > 0 && (
        <ul aria-live="polite" className="mt-2 divide-y divide-border rounded-[10px] border border-border bg-background">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center gap-2.5 px-3 py-2">
              <HugeiconsIcon icon={File02Icon} aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate">{entry.name}</p>
                {entry.error ? (
                  <p className="text-xs text-red-600 dark:text-red-400">{entry.error}</p>
                ) : entry.progress < 100 ? (
                  <div role="progressbar" aria-label={`Uploading ${entry.name}`} aria-valuenow={Math.round(entry.progress)} className="my-1.5 h-1 overflow-hidden rounded-full bg-foreground/10">
                    <div className="h-full rounded-full bg-foreground transition-[width] duration-200" style={{ width: `${entry.progress}%` }} />
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{size(entry.size)}</p>
                )}
              </div>
              {entry.progress === 100 && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4 text-emerald-600 dark:text-emerald-400" />}
              <button
                type="button"
                aria-label={`${entry.progress < 100 && !entry.error ? "Cancel" : "Remove"} ${entry.name}`}
                onClick={() => {
                  running.current.get(entry.id)?.abort();
                  setEntries((all) => all.filter((e) => e.id !== entry.id));
                  onRemove?.(entry.name);
                }}
                className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
