"use client";

import * as React from "react";
import { Kbd } from "@/components/lambda/kbd";
import { cn } from "@/lib/utils";

const NAMES: Record<string, string> = { " ": "Space", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };

export interface ShortcutRecorderProps {
  label: string;
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  className?: string;
}

export function ShortcutRecorder({ label, defaultValue = [], onValueChange, className }: ShortcutRecorderProps) {
  const [keys, setKeys] = React.useState(defaultValue);
  const [recording, setRecording] = React.useState(false);

  function record(e: React.KeyboardEvent) {
    if (!recording || e.key === "Tab") return;
    e.preventDefault();
    if (e.key === "Escape") return setRecording(false);
    if (["Meta", "Control", "Alt", "Shift"].includes(e.key)) return;
    const next = [
      e.ctrlKey && "⌃",
      e.altKey && "⌥",
      e.shiftKey && "⇧",
      e.metaKey && "⌘",
      NAMES[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key),
    ].filter((key): key is string => !!key);
    setKeys(next);
    setRecording(false);
    onValueChange?.(next);
  }

  return (
    <div className={cn("flex w-full items-center justify-between gap-4", className)}>
      <span className="text-[13px] font-medium text-foreground">{label}</span>
      <button
        type="button"
        aria-label={`${label}: ${recording ? "press a shortcut" : keys.join(" ") || "none"}`}
        onClick={() => setRecording(true)}
        onBlur={() => setRecording(false)}
        onKeyDown={record}
        className={cn(
          "inline-flex h-8 min-w-28 items-center justify-center rounded-lg border border-border bg-background px-2 text-xs text-muted-foreground outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring/40",
          recording && "border-foreground/40"
        )}
      >
        {recording ? "Press keys" : keys.length ? <Kbd keys={keys} /> : "Record"}
      </button>
    </div>
  );
}
