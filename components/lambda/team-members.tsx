"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

export interface Member { id: string; name: string; email: string; role: string; seen?: string; /** Invited, not joined yet. */ pending?: boolean }

export interface TeamMembersProps { members: Member[]; roles: string[]; /** Cannot be changed or removed. */ ownerRole?: string; me?: string; onRoleChange: (id: string, role: string) => void; onRemove: (id: string) => void; onInvite: () => void; className?: string }

export function TeamMembers({ members, roles, ownerRole = "Owner", me, onRoleChange, onRemove, onInvite, className }: TeamMembersProps) {
  const [query, setQuery] = React.useState("");
  const [asking, setAsking] = React.useState<string | null>(null);
  const shown = members.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section aria-label="Members" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex items-center gap-2 border-b border-border p-2 pl-4">
        <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" />
        <input type="search" aria-label="Find a member" placeholder={`Find among ${members.length} members`} value={query} onChange={(e) => setQuery(e.target.value)} className="h-8 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
        <Button size="sm" className="h-8" onClick={onInvite}>Invite</Button>
      </header>
      <ul className="divide-y divide-border">
        {shown.map((m) => (
          <li key={m.id} className="flex min-h-14 items-center gap-3 py-2 pl-4 pr-2">
            <Avatar name={m.name} className={cn(m.pending && "opacity-50")} />
            {asking === m.id ? (
              <div role="alertdialog" aria-label={`Remove ${m.name}?`} onKeyDown={(e) => e.key === "Escape" && setAsking(null)} className="flex min-w-0 flex-1 items-center gap-2"><p className="min-w-0 flex-1 truncate">Remove {m.name}?</p><Button autoFocus variant="ghost" size="sm" onClick={() => setAsking(null)}>Keep</Button><Button variant="danger" size="sm" onClick={() => { onRemove(m.id); setAsking(null); }}>Remove</Button></div>
            ) : (
              <>
                <div className="min-w-0 flex-1"><p className="truncate">{m.name}{m.id === me && <span className="text-muted-foreground"> (you)</span>}</p><p className="truncate text-xs text-muted-foreground">{m.email}</p></div>
                <span className="hidden whitespace-nowrap text-xs text-muted-foreground sm:block">{m.pending ? "Invited" : m.seen}</span>
                {m.role === ownerRole ? <span className="px-2.5 text-muted-foreground">{m.role}</span> : (
                  <DropdownMenu>
                    <DropdownMenuTrigger aria-label={`Role of ${m.name}: ${m.role}`} className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 hover:bg-muted data-[state=open]:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{m.role}<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3.5 text-muted-foreground" /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-40">
                      {roles.map((r) => <DropdownMenuItem key={r} onSelect={() => onRoleChange(m.id, r)}><span className="flex items-center justify-between">{r}{r === m.role && <HugeiconsIcon icon={Tick02Icon} aria-label="current" />}</span></DropdownMenuItem>)}
                      <DropdownMenuSeparator /><DropdownMenuItem danger onSelect={() => setAsking(m.id)}>{m.pending ? "Cancel the invite" : m.id === me ? "Leave the team" : "Remove from team"}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </>
            )}
          </li>
        ))}
        {!shown.length && <li className="py-10 text-center text-muted-foreground">Nobody has this name.</li>}
      </ul>
    </section>
  );
}
