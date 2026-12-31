"use client";

import { useState } from "react";
import { CopyButton } from "@/components/lambda/copy-button";
import { THEME_URL } from "@/lib/site";
import { CodePanel, type CodeFile } from "./CodePanel";

const RUNNERS = { pnpm: "pnpm dlx", npm: "npx", yarn: "yarn dlx", bun: "bunx --bun" };
const ADD = { pnpm: "pnpm add", npm: "npm install", yarn: "yarn add", bun: "bun add" };
type Runner = keyof typeof RUNNERS;

function Command({ value }: { value: string }) {
  return (
    <div className="flex items-center gap-3 py-1 pl-4 pr-1">
      <code className="scrollbar-thin min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1.5 text-[13px] text-ink">{value}</code>
      <CopyButton value={value} className="shrink-0" />
    </div>
  );
}

export function Installation({ command, dependencies, files }: { command: string; dependencies: string[]; files: CodeFile[] }) {
  const [mode, setMode] = useState<"CLI" | "Manual">("CLI");
  const [runner, setRunner] = useState<Runner>("pnpm");
  const tab = (active: boolean) => `text-sm transition-colors ${active ? "text-ink" : "text-neutral-500 hover:text-ink"}`;

  return (
    <div className="grid gap-4">
      <div role="group" aria-label="Method" className="flex gap-5">
        {(["CLI", "Manual"] as const).map((name) => (
          <button key={name} type="button" aria-pressed={mode === name} onClick={() => setMode(name)} className={tab(mode === name)}>{name}</button>
        ))}
      </div>
      {mode === "Manual" && dependencies.length > 0 && <p className="text-sm text-neutral-600">1. Install the packages.</p>}
      {(mode === "CLI" || dependencies.length > 0) && (
        <div className="overflow-hidden rounded-xl border border-neutral-200">
          <div role="group" aria-label="Package manager" className="flex gap-4 border-b border-neutral-200 px-4 py-2">
            {(Object.keys(RUNNERS) as Runner[]).map((name) => (
              <button key={name} type="button" aria-pressed={name === runner} onClick={() => setRunner(name)} className={`!text-xs ${tab(name === runner)}`}>{name}</button>
            ))}
          </div>
          <Command value={mode === "CLI" ? `${RUNNERS[runner]} ${command}` : `${ADD[runner]} ${dependencies.join(" ")}`} />
        </div>
      )}
      {mode === "CLI" ? (
        <>
          <p className="text-sm text-neutral-500">Needs a project set up with shadcn/ui, on Tailwind 3 or 4. It takes your theme colors. For the colors and text sizes of the preview, add our theme once. It replaces the ones you have.</p>
          <div className="overflow-hidden rounded-xl border border-neutral-200"><Command value={`${RUNNERS[runner]} shadcn@latest add ${THEME_URL}`} /></div>
        </>
      ) : (
        <>
          <p className="text-sm text-neutral-600">{dependencies.length > 0 ? "2. " : ""}Copy the source into components/lambda.</p>
          <CodePanel files={files} />
        </>
      )}
    </div>
  );
}
