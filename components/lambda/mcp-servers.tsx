"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Mark } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { Switch } from "@/components/lambda/switch";
import { cn } from "@/lib/utils";

export interface McpServer { id: string; name: string; url: string; logo?: React.ReactNode; state: "connected" | "connecting" | "error" | "off"; error?: string; tools: { name: string; description: string; on: boolean }[] }

export interface McpServersProps { servers: McpServer[]; onAdd: (url: string) => void; onReconnect: (id: string) => void; onToolChange: (server: string, tool: string, on: boolean) => void; onRemove: (id: string) => void; className?: string }

const DOT = { connected: "bg-emerald-500", connecting: "bg-sky-500 animate-pulse motion-reduce:animate-none", error: "bg-red-500", off: "bg-foreground/25" };

export function McpServers({ servers, onAdd, onReconnect, onToolChange, onRemove, className }: McpServersProps) {
  const [open, setOpen] = React.useState<string | null>(servers.find((s) => s.state === "connected")?.id ?? null);
  const [url, setUrl] = React.useState("");
  const [error, setError] = React.useState("");
  function add(e: React.FormEvent) {
    e.preventDefault();
    // Only a real https address, or your own machine
    if (!/^(https:\/\/[^\s/]+\.[^\s/]+|http:\/\/localhost)(:\d+)?(\/\S*)?$/.test(url.trim())) return setError("Use an address that starts with https://");
    onAdd(url.trim());
    setUrl("");
  }
  return (
    <section aria-label="MCP servers" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <ul className="divide-y divide-border">
        {servers.map((s) => {
          const on = open === s.id;
          const active = s.tools.filter((t) => t.on).length;
          return (
            <li key={s.id}>
              <div className="flex min-h-14 items-center gap-1 pr-2">
                <button type="button" aria-expanded={on} disabled={!s.tools.length} onClick={() => setOpen(on ? null : s.id)} className="flex min-w-0 flex-1 items-center gap-3 self-stretch py-2 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset">
                  <Mark logo={s.logo} className="size-5" />
                  <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="truncate font-medium">{s.name}</span><span aria-hidden className={cn("size-1.5 rounded-full", DOT[s.state])} /><span className="sr-only">{s.state}</span></span><span className={cn("block truncate text-xs", s.state === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{s.state === "error" ? s.error : s.state === "connecting" ? "Connecting" : s.url}</span></span>
                  {s.tools.length > 0 && <span className="flex shrink-0 items-center gap-1.5 tabular-nums text-xs text-muted-foreground"><AnimatedCounter value={`${active} of ${s.tools.length} tools`} /><HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("size-3.5 transition-transform motion-reduce:transition-none", on && "rotate-180")} /></span>}
                </button>
                {(s.state === "error" || s.state === "off") && <Button variant="secondary" size="sm" onClick={() => onReconnect(s.id)}>{s.state === "off" ? "Connect" : "Retry"}</Button>}
                <button type="button" aria-label={`Remove ${s.name}`} onClick={() => onRemove(s.id)} className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Delete02Icon} aria-hidden className="size-3.5" /></button>
              </div>
              {on && s.tools.length > 0 && <ul className="mx-4 mb-3 divide-y divide-border rounded-lg border border-border">{s.tools.map((t) => <li key={t.name} className="flex items-center gap-3 px-3 py-2"><span className="min-w-0 flex-1"><code className="text-xs">{t.name}</code><span className="block truncate text-xs text-muted-foreground">{t.description}</span></span><Switch aria-label={t.name} checked={t.on} onCheckedChange={(v) => onToolChange(s.id, t.name, v)} /></li>)}</ul>}
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} className="border-t border-border p-2.5"><div className="flex gap-2"><input aria-label="Address of a server" aria-invalid={!!error} placeholder="https://mcp.example.com" value={url} onChange={(e) => { setUrl(e.target.value); setError(""); }} className={cn(fieldClass, "h-8 md:text-xs")} /><Button type="submit" disabled={!url.trim()}>Add server</Button></div>{error && <p role="alert" className="px-1 pt-1.5 text-xs text-red-600 dark:text-red-400">{error}</p>}</form>
    </section>
  );
}
