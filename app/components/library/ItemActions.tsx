"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Bookmark02Icon, CommandLineIcon, Copy01Icon, File02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { CopyButton } from "@/components/lambda/copy-button";
import { SplitButton } from "@/components/lambda/split-button";
import { useSaved } from "./saved";

export function ItemActions({ slug, command, markdown }: { slug: string; command: string; markdown: string }) {
  const { saved, toggle } = useSaved();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isSaved = saved.includes(slug);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex h-9 min-w-0 max-w-full items-center rounded-lg border border-neutral-200 bg-neutral-50 pl-3">
        <span aria-hidden className="mr-2 text-xs text-neutral-400">$</span>
        <code className="min-w-0 truncate text-xs text-ink">{command}</code>
        <CopyButton value={command} aria-label="Copy the install command" className="ml-1 shrink-0" />
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" aria-pressed={isSaved} onClick={() => toggle(slug)}>
          <HugeiconsIcon icon={Bookmark02Icon} aria-hidden className={isSaved ? "fill-current" : ""} /> {isSaved ? "Saved" : "Save"}
        </Button>
        <SplitButton
          onClick={() => copy(markdown)}
          menuLabel="More copy options"
          actions={[
            { label: "Copy install command", icon: <HugeiconsIcon icon={CommandLineIcon} />, onSelect: () => copy(command) },
            { label: "View as Markdown", icon: <HugeiconsIcon icon={File02Icon} />, onSelect: () => window.open(`/r/${slug}.md`, "_blank", "noopener") },
          ]}
        >
          {copied ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />} {copied ? "Copied" : "Copy page"}
        </SplitButton>
      </div>
    </div>
  );
}
