"use client";

import * as React from "react";
import { Switch } from "@/components/lambda/switch";
import { cn } from "@/lib/utils";

export interface NotificationPreferencesProps {
  channels: { id: string; label: string; icon?: React.ReactNode }[];
  groups: { label: string; events: { id: string; label: string; description?: string; /** Channels people cannot turn off, for example security emails. */ locked?: string[] }[] }[];
  /** "event:channel" for each one that is on. */
  value: string[];
  onValueChange: (value: string[]) => void;
  className?: string;
}

export function NotificationPreferences({ channels, groups, value, onValueChange, className }: NotificationPreferencesProps) {
  const free = groups.flatMap((g) => g.events);
  const toggle = (key: string) => onValueChange(value.includes(key) ? value.filter((v) => v !== key) : [...value, key]);
  function toggleAll(channel: string) {
    const keys = free.filter((e) => !e.locked?.includes(channel)).map((e) => `${e.id}:${channel}`);
    const all = keys.every((k) => value.includes(k));
    onValueChange(all ? value.filter((v) => !keys.includes(v)) : Array.from(new Set([...value, ...keys])));
  }
  return (
    <div className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground overflow-x-auto", className)}>
      <table className="w-full">
        <caption className="sr-only">Notifications by channel</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="px-4 py-3 text-left font-medium">Notify me about</th>
            {channels.map((c) => {
              const keys = free.filter((e) => !e.locked?.includes(c.id)).map((e) => `${e.id}:${c.id}`);
              const on = keys.filter((k) => value.includes(k)).length;
              return <th key={c.id} scope="col" className="w-20 px-2 py-2 font-normal"><button type="button" title={on === keys.length ? "Turn all off" : "Turn all on"} aria-label={`${c.label}: turn all ${on === keys.length ? "off" : "on"}`} onClick={() => toggleAll(c.id)} className="mx-auto flex flex-col items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40 [&_svg]:size-4">{c.icon}{c.label}</button></th>;
            })}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.label} className="border-b border-border last:border-b-0">
            <tr><th scope="rowgroup" colSpan={channels.length + 1} className="px-4 pb-1 pt-4 text-left font-normal text-xs text-muted-foreground">{g.label}</th></tr>
            {g.events.map((e) => (
              <tr key={e.id} className="hover:bg-muted/40">
                <th scope="row" className="px-4 py-2.5 text-left font-normal">{e.label}{e.description && <span className="block text-xs text-muted-foreground">{e.description}</span>}</th>
                {channels.map((c) => {
                  const key = `${e.id}:${c.id}`;
                  const locked = !!e.locked?.includes(c.id);
                  return <td key={c.id} className="text-center"><Switch aria-label={`${e.label}, ${c.label}`} title={locked ? "Always on" : undefined} disabled={locked} checked={locked || value.includes(key)} onCheckedChange={() => toggle(key)} className="align-middle" /></td>;
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
