"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Link01Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { CopyButton } from "@/components/lambda/copy-button";
import { Select } from "@/components/lambda/select";
import { cn } from "@/lib/utils";

export interface InvitePeopleProps { roles: { value: string; label: string; description?: string }[]; seatsLeft: number; /** Already in the team. */ members?: string[]; link?: string; onInvite: (emails: string[], role: string) => Promise<void>; className?: string }

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

export function InvitePeople({ roles, seatsLeft, members = [], link, onInvite, className }: InvitePeopleProps) {
  const id = React.useId();
  const [emails, setEmails] = React.useState<string[]>([]);
  const [text, setText] = React.useState("");
  const [role, setRole] = React.useState(roles[0].value);
  const [phase, setPhase] = React.useState<"idle" | "sending" | "error">("idle");
  const [sent, setSent] = React.useState(0);
  const problem = (e: string) => (!EMAIL.test(e) ? "Not an email" : members.includes(e) ? "Already a member" : "");
  const good = emails.filter((e) => !problem(e));
  const over = good.length > seatsLeft;

  function take(raw: string) {
    // A pasted list can use commas, spaces, lines, or names around the address
    const found = raw.split(/[\s,;<>]+/).map((e) => e.trim().toLowerCase()).filter((e) => (/[\s,;]/.test(raw.trim()) ? e.includes("@") : e));
    setEmails((all) => Array.from(new Set([...all, ...found])));
    setText("");
    setSent(0);
  }

  return (
    <form aria-label="Invite people" onSubmit={async (e) => { e.preventDefault(); if (text.trim()) return take(text); if (!good.length || over) return; setPhase("sending"); try { await onInvite(good, role); setSent(good.length); setEmails(emails.filter((x) => problem(x))); setPhase("idle"); } catch { setPhase("error"); } }} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="grid gap-4 p-4">
        <div className="grid gap-1.5">
          <label htmlFor={id} className="font-medium">Emails</label>
          <div onClick={(e) => e.target === e.currentTarget && document.getElementById(id)?.focus()} className="flex min-h-20 flex-wrap content-start gap-1.5 rounded-lg border border-border p-2 focus-within:border-foreground/40">
            {emails.map((e) => <span key={e} title={problem(e) || undefined} className={cn("flex h-6 max-w-full items-center rounded-md border pl-2 text-xs", problem(e) ? "border-red-500/40 text-red-600 dark:text-red-400" : "border-border bg-muted/50")}><span className="truncate">{e}</span>{problem(e) && <span className="sr-only">, {problem(e)}</span>}<button type="button" aria-label={`Remove ${e}`} onClick={() => { setEmails(emails.filter((x) => x !== e)); document.getElementById(id)?.focus(); }} className="grid size-6 shrink-0 place-items-center rounded-md opacity-60 hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" /></button></span>)}
            <input id={id} type="text" inputMode="email" autoComplete="off" placeholder={emails.length ? "" : "ana@company.com, leo@company.com"} value={text} onChange={(e) => (/[,;\s]$/.test(e.target.value) ? take(e.target.value) : setText(e.target.value))} onPaste={(e) => { const raw = e.clipboardData.getData("text"); if (/[\s,;]/.test(raw.trim())) { e.preventDefault(); take(raw); } }} onBlur={() => text.trim() && take(text)} onKeyDown={(e) => { if (e.key === "Backspace" && !text) setEmails(emails.slice(0, -1)); }} className="h-6 min-w-32 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
          </div>
          <p role="status" className={cn("min-h-4 text-xs", over || phase === "error" || emails.length > good.length ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{phase === "error" ? "The invites were not sent. Try again." : over ? `${good.length - seatsLeft} more than your free seats` : emails.length > good.length ? `${emails.length - good.length} cannot be invited` : sent ? `${sent} ${sent > 1 ? "invites" : "invite"} sent` : `${seatsLeft} seats left`}</p>
        </div>
        <div className="flex items-end gap-2"><div className="grid flex-1 gap-1.5"><span className="font-medium">Role</span><Select aria-label="Role" options={roles} value={role} onValueChange={setRole} className="w-full" /></div><Button type="submit" loading={phase === "sending"} disabled={!good.length || over}>{good.length > 1 ? <span>Invite <AnimatedCounter value={good.length} /></span> : "Invite"}</Button></div>
      </div>
      {link && <div className="flex items-center gap-2 border-t border-border bg-muted/40 py-2 pl-4 pr-2"><HugeiconsIcon icon={Link01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 truncate text-muted-foreground">{link}</span><CopyButton value={link} label="Copy link" className="h-7 text-xs" /></div>}
    </form>
  );
}
