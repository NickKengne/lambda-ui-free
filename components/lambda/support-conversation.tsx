"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AiMagicIcon, AlertCircleIcon, ArrowDown01Icon, ArrowLeft01Icon, CheckmarkCircle02Icon, CustomerSupportIcon, InboxIcon, Search01Icon, Tick02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { AppShell, Segmented, ShellMenuButton, SoftBadge, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { Switch } from "@/components/lambda/switch";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface SupportNote { id: string; /** A note is only for the team. */ kind: "customer" | "team" | "note"; name: string; text: string; time: string }
export interface SupportCase {
  id: string;
  customer: string;
  company: { name: string; logo?: React.ReactNode };
  subject: string;
  channel: { name: string; logo: React.ReactNode };
  /** How long the customer has been waiting. */
  waiting: string;
  urgent?: boolean;
  solved?: boolean;
  /** Who on the team has it. */
  assignee?: string;
  messages: SupportNote[];
  facts: { label: string; value: React.ReactNode }[];
  history?: { title: string; date: string }[];
}

export interface SupportConversationProps {
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** People on the team who can take a case. */
  team?: string[];
  cases: SupportCase[];
  me: string;
  /** Texts the team uses often. {name} becomes the first name. */
  macros?: { label: string; text: string }[];
  /** Writes a first answer. Leave it out to hide the button. */
  onSuggest?: (id: string) => Promise<string>;
  onSend: (id: string, text: string, kind: "team" | "note") => Promise<void>;
  onSolve?: (id: string, solved: boolean) => void;
  className?: string;
}

/** A support desk on the app shell: views and channels in the menu, the queue with search, the thread with notes and saved answers, assignment, and the customer on the right. */
export function SupportConversation({ brand = { name: "Fieldnote support", logo: <span className="grid size-7 place-items-center rounded-lg bg-[#111] text-white ring-1 ring-inset ring-white/15"><HugeiconsIcon icon={CustomerSupportIcon} aria-hidden className="size-4" /></span> }, team = ["Ana Silva", "Leo Park", "Maya Cole"], cases: initial, me, macros = [], onSuggest, onSend, onSolve, className }: SupportConversationProps) {
  const [cases, setCases] = React.useState(initial);
  const [view, setView] = React.useState("open");
  const [at, setAt] = React.useState(initial[0]?.id);
  const [reading, setReading] = React.useState(false);
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const [kind, setKind] = React.useState<"team" | "note">("team");
  const [busy, setBusy] = React.useState<"send" | "suggest" | null>(null);
  const field = React.useRef<HTMLTextAreaElement>(null);
  const end = React.useRef<HTMLDivElement>(null);
  const count = React.useRef(0);
  const [query, setQuery] = React.useState("");
  const [available, setAvailable] = React.useState(true);
  const words = query.trim().toLowerCase();
  const channels = initial.map((c) => c.channel.name).filter((n, i, a) => a.indexOf(n) === i);
  const list = cases.filter((c) => (view === "solved" ? c.solved : !c.solved) && (view !== "urgent" || c.urgent) && (view !== "mine" || c.assignee === me) && (!view.startsWith("ch:") || c.channel.name === view.slice(3)) && (!words || `${c.customer} ${c.subject} ${c.company.name}`.toLowerCase().includes(words)));
  const one = cases.find((c) => c.id === at);
  const draft = drafts[at] ?? "";
  const write = (text: string) => setDrafts((d) => ({ ...d, [at]: text }));

  React.useEffect(() => { const box = end.current; if (box) box.scrollTop = box.scrollHeight; }, [at, one?.messages.length]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!one || !text || busy) return;
    setBusy("send");
    try {
      await onSend(one.id, text, kind);
      setCases((all) => all.map((c) => (c.id === one.id ? { ...c, messages: [...c.messages, { id: `sent-${++count.current}`, kind, name: me, text, time: "now" }] } : c)));
      setDrafts((d) => ({ ...d, [one.id]: "" }));
    } catch {
      toast({ title: "Not sent", description: "Your text is still here. Try again.", tone: "error" });
    }
    setBusy(null);
  }
  async function suggest() {
    if (!one || !onSuggest) return;
    setBusy("suggest");
    try {
      const text = await onSuggest(one.id);
      setKind("team");
      setDrafts((d) => ({ ...d, [one.id]: text }));
      field.current?.focus();
    } catch {
      toast({ title: "No suggestion this time", tone: "error" });
    }
    setBusy(null);
  }
  function solve(solved: boolean) {
    if (!one) return;
    const id = one.id;
    setCases((all) => all.map((c) => (c.id === id ? { ...c, solved } : c)));
    onSolve?.(id, solved);
    if (solved) {
      const next = list[list.indexOf(one) + 1] ?? list[list.indexOf(one) - 1];
      if (next) setAt(next.id);
      setReading(false);
      toast({ title: "Marked as solved", tone: "success", action: { label: "Reopen", onClick: () => { setCases((all) => all.map((c) => (c.id === id ? { ...c, solved: false } : c))); setAt(id); onSolve?.(id, false); } } });
    }
  }

  return (
    <AppShell brand={brand} value={view} onValueChange={(v) => { setView(v); const first = cases.find((c) => (v === "solved" ? c.solved : !c.solved)); if (first) setAt(first.id); setReading(false); }} user={{ name: me, detail: "Support lead" }} className={className}
      groups={[
        { items: [{ id: "open", label: "Open", icon: InboxIcon, count: cases.filter((c) => !c.solved).length }, { id: "mine", label: "Assigned to me", icon: UserIcon, count: cases.filter((c) => !c.solved && c.assignee === me).length }, { id: "urgent", label: "Urgent", icon: AlertCircleIcon, count: cases.filter((c) => !c.solved && c.urgent).length }, { id: "solved", label: "Solved", icon: CheckmarkCircle02Icon, count: cases.filter((c) => c.solved).length }] },
        { label: "Channels", items: channels.map((ch) => { const c = initial.find((x) => x.channel.name === ch)!; return { id: `ch:${ch}`, label: ch, logo: c.channel.logo, count: cases.filter((x) => !x.solved && x.channel.name === ch).length }; }) },
      ]}
      widget={<label className="flex items-center justify-between px-2 py-1.5"><span className="leading-tight"><span className="block font-medium">{available ? "Available" : "Away"}</span><span className="block text-xs text-muted-foreground">{available ? "New cases come to you" : "Cases skip you for now"}</span></span><Switch className="data-[state=checked]:bg-foreground" checked={available} onCheckedChange={setAvailable} aria-label="Available" /></label>}>
      <div className="flex min-h-0 flex-1">
        <section aria-label="Conversations" className={cn("flex w-full shrink-0 flex-col border-border md:w-[320px] md:border-r", reading && "max-md:hidden")}>
          <div className="flex items-center gap-2 p-3"><ShellMenuButton /><h1 className="sr-only">{view === "mine" ? "Assigned to me" : view === "urgent" ? "Urgent" : view === "solved" ? "Solved" : view.startsWith("ch:") ? view.slice(3) : "Open"}</h1><label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cases" aria-label="Search cases" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></label></div>
          <ul className="flex-1 overflow-y-auto px-2 pb-2">
            {list.map((c) => (
              <li key={c.id}>
                <button type="button" aria-current={c.id === at || undefined} onClick={() => { setAt(c.id); setReading(true); }} className={cn("block w-full rounded-xl px-2.5 py-2.5 text-left transition-colors", c.id === at ? "md:bg-foreground/[0.08]" : "hover:bg-muted/60", ring)}>
                  <span className="flex items-center gap-2"><Avatar name={c.customer} size="sm" /><span className={cn("truncate font-medium", c.id === at && "md:text-foreground")}>{c.customer}</span><span className={cn("ml-auto shrink-0 text-xs tabular-nums", c.urgent && !c.solved ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{c.waiting}</span></span>
                  <span className="mt-1 block truncate">{c.subject}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><span aria-hidden className="grid size-3 place-items-center [&>*]:size-full">{c.channel.logo}</span><span className="truncate">{c.channel.name}, {c.company.name}</span></span>
                </button>
              </li>
            ))}
          </ul>
          {!list.length && <p className="py-16 text-center text-muted-foreground">{view === "solved" ? "Nothing solved yet." : words ? "No case matches." : "Everybody has an answer."}</p>}
        </section>
        {one && (
          <section aria-label={one.subject} className={cn("min-w-0 flex-1 flex-col", reading ? "flex" : "hidden md:flex")}>
            <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2">
              <button type="button" aria-label="Back to the list" onClick={() => setReading(false)} className={cn("-ml-2 grid size-8 place-items-center rounded-full text-muted-foreground md:hidden", ring)}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-4" /></button>
              <div className="min-w-0 flex-1"><h2 className="truncate font-display text-base font-semibold">{one.subject}</h2><p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground"><span aria-hidden className="grid size-3 place-items-center [&>*]:size-full">{one.channel.logo}</span>{one.channel.name}{one.urgent && !one.solved && <SoftBadge tone="red">Urgent</SoftBadge>}<SoftBadge tone="amber">Waiting {one.waiting}</SoftBadge></p></div>
              <DropdownMenu>
                <DropdownMenuTrigger className={pill}>{one.assignee ? <Avatar name={one.assignee} size="xs" /> : <HugeiconsIcon icon={UserIcon} aria-hidden />}{one.assignee === me ? "You" : one.assignee?.split(" ")[0] ?? "Assign"}<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">{team.map((t) => <DropdownMenuItem key={t} onSelect={() => { setCases((all) => all.map((c) => (c.id === one.id ? { ...c, assignee: t, messages: [...c.messages, { id: `as-${++count.current}`, kind: "note", name: me, text: `Assigned to ${t === me ? "myself" : t}`, time: "now" }] } : c))); toast({ title: `Assigned to ${t === me ? "you" : t}` }); }}><Avatar name={t} size="xs" />{t}{one.assignee === t && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="ml-auto size-4" />}</DropdownMenuItem>)}</DropdownMenuContent>
              </DropdownMenu>
              <button type="button" onClick={() => solve(!one.solved)} className={one.solved ? pill : pillPrimary}>{one.solved ? "Reopen" : <><HugeiconsIcon icon={Tick02Icon} aria-hidden />Resolve</>}</button>
            </header>
            <div ref={end} className="flex-1 overflow-y-auto p-4">
              <ol className="mx-auto grid max-w-2xl gap-4">
                {one.messages.map((m) => (
                  <li key={m.id} className={cn("flex max-w-[88%] gap-2.5", m.kind !== "customer" && "ml-auto flex-row-reverse")}>
                    <Avatar name={m.name} size="sm" className="mt-0.5" />
                    <div className={cn("min-w-0", m.kind !== "customer" && "text-right")}>
                      <p className="text-xs text-muted-foreground">{m.name}{m.kind === "note" && ", note for the team"} <time className="opacity-70">{m.time}</time></p>
                      <p className={cn("mt-1 inline-block whitespace-pre-line rounded-xl px-3 py-2 text-left leading-relaxed", m.kind === "customer" ? "bg-muted" : m.kind === "note" ? "border border-amber-500/40 bg-amber-500/[.08]" : "bg-foreground text-background")}>{m.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <form onSubmit={send} className="shrink-0 p-3 pt-0">
              <div className={cn("mx-auto max-w-2xl rounded-2xl border p-1 transition-colors", kind === "note" ? "border-amber-500/50 bg-amber-500/[.05]" : "border-border focus-within:ring-2 focus-within:ring-ring/40")}>
                <div className="px-1 pt-1"><Segmented aria-label="Kind of message" value={kind} onValueChange={(v) => setKind(v as "team" | "note")} options={[{ value: "team", label: "Reply" }, { value: "note", label: "Internal note" }]} /></div>
                <textarea ref={field} rows={3} aria-label={kind === "note" ? "Note for the team" : `Answer to ${one.customer}`} placeholder={kind === "note" ? "Only the team will see this" : `Answer ${one.customer.split(" ")[0]}`} value={draft} onChange={(e) => write(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} className="block w-full resize-none bg-transparent px-3.5 pt-3 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
                <div className="flex flex-wrap items-center gap-1.5 p-2">
                  {macros.length > 0 && <DropdownMenu><DropdownMenuTrigger className={pill}>Saved reply<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden /></DropdownMenuTrigger><DropdownMenuContent align="start">{macros.map((m) => <DropdownMenuItem key={m.label} onSelect={() => write((draft ? `${draft}\n` : "") + m.text.replace("{name}", one.customer.split(" ")[0]))}>{m.label}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>}
                  {onSuggest && <button type="button" disabled={busy === "suggest"} onClick={suggest} className={pill}><HugeiconsIcon icon={AiMagicIcon} aria-hidden />{busy === "suggest" ? "Writing…" : "Suggest"}</button>}
                  <button type="submit" className={cn(pillPrimary, "ml-auto")} disabled={!draft.trim() || busy === "send"}>{busy === "send" ? "Sending…" : kind === "note" ? "Add note" : "Send"}</button>
                </div>
              </div>
            </form>
          </section>
        )}
        {one && (
          <aside aria-label="Customer" className="hidden w-60 shrink-0 overflow-y-auto border-l border-border p-4 xl:block">
            <div className="flex items-center gap-3"><Avatar name={one.customer} size="lg" /><div className="min-w-0"><p className="truncate font-medium">{one.customer}</p><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><span aria-hidden className="grid size-3 place-items-center [&>*]:size-full">{one.company.logo}</span>{one.company.name}</p></div></div>
            <dl className="mt-5 grid gap-2.5 border-t border-border pt-4">{one.facts.map((f) => <div key={f.label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{f.label}</dt><dd className="text-right">{f.value}</dd></div>)}</dl>
            {one.history && <><h3 className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">Before</h3><ul className="mt-2 grid gap-2.5">{one.history.map((h) => <li key={h.title}><p>{h.title}</p><p className="text-xs text-muted-foreground">{h.date}</p></li>)}</ul></>}
          </aside>
        )}
      </div>
    </AppShell>
  );
}
