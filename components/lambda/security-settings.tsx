"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { LaptopIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/lambda/badge";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface Session { id: string; device: string; browser: string; place: string; seen: string; current?: boolean; phone?: boolean; logo?: React.ReactNode }

export interface SecuritySettingsProps {
  passwordChanged: string;
  onChangePassword: () => void;
  twoFactor: boolean;
  onTwoFactor: () => void;
  sessions: Session[];
  onRevoke: (ids: string[]) => Promise<void>;
  className?: string;
}

export function SecuritySettings({ passwordChanged, onChangePassword, twoFactor, onTwoFactor, sessions, onRevoke, className }: SecuritySettingsProps) {
  const [busy, setBusy] = React.useState<string[]>([]);
  const [failed, setFailed] = React.useState(false);
  const others = sessions.filter((s) => !s.current);
  async function revoke(ids: string[]) {
    setBusy(ids);
    setFailed(false);
    try { await onRevoke(ids); } catch { setFailed(true); }
    setBusy([]);
  }
  const line = "flex items-center justify-between gap-4 p-4";
  return (
    <section aria-label="Security" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground divide-y divide-border", className)}>
      <div className={line}><div><h3 className="font-medium">Password</h3><p className="mt-0.5 text-muted-foreground">Changed {passwordChanged}</p></div><Button variant="secondary" size="sm" onClick={onChangePassword}>Change</Button></div>
      <div className={line}><div><h3 className="font-medium">Two-factor sign in</h3><p className="mt-0.5 flex items-center gap-1.5 text-muted-foreground"><span aria-hidden className={cn("size-1.5 rounded-full", twoFactor ? "bg-emerald-500" : "bg-amber-500")} />{twoFactor ? "On, with an authenticator app" : "Off. A password alone can be stolen."}</p></div><Button variant={twoFactor ? "secondary" : "primary"} size="sm" onClick={onTwoFactor}>{twoFactor ? "Manage" : "Turn on"}</Button></div>
      <div>
        <div className="flex items-center justify-between gap-4 px-4 pb-1 pt-4"><h3 className="font-medium">Where you are signed in</h3>{others.length > 1 && <Button variant="ghost" size="sm" className="-mr-2" loading={busy.length > 1} onClick={() => revoke(others.map((s) => s.id))}>Sign out the others</Button>}</div>
        <ul className="px-4 pb-2">
          {sessions.map((s) => (
            <li key={s.id} className={cn("flex min-h-14 items-center gap-3 border-b border-border py-2 last:border-b-0", busy.includes(s.id) && "opacity-50")}>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg border border-border [&>*]:size-4">{s.logo ?? <HugeiconsIcon icon={s.phone ? SmartPhone01Icon : LaptopIcon} />}</span>
              <div className="min-w-0 flex-1"><p className="truncate">{s.device} <span className="text-muted-foreground">{s.browser}</span></p><p className="truncate text-xs text-muted-foreground">{s.place}, {s.current ? "active now" : s.seen}</p></div>
              {s.current ? <Badge tone="success">This device</Badge> : <Button variant="ghost" size="sm" aria-label={`Sign out ${s.device}`} disabled={busy.length > 0} onClick={() => revoke([s.id])}>Sign out</Button>}
            </li>
          ))}
        </ul>
        {failed && <p role="alert" className="px-4 pb-3 text-red-600 dark:text-red-400">That device is still signed in. Try again.</p>}
      </div>
    </section>
  );
}
