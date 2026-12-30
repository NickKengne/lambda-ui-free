"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Archive02Icon, ArrowDown01Icon, ArrowLeft01Icon, ArrowUp01Icon, Attachment01Icon, Clock01Icon, InboxIcon, MailOpenIcon, MailReply01Icon, Search01Icon, SentIcon, Tag01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { Kbd } from "@/components/lambda/kbd";
import { AppShell, Segmented, ShellMenuButton, SoftBadge, pill, pillPrimary, ring, useKeys } from "@/components/lambda/page-kit";
import { Switch } from "@/components/lambda/switch";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface Mail { id: string; from: string; address: string; /** For apps: shown instead of a portrait. */ logo?: React.ReactNode; subject: string; body: string[]; time: string; split: string; unread?: boolean; starred?: boolean; attachments?: string[] }

export interface InboxTriageProps {
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in, at the bottom of the menu. */
  user?: { name: string; email: string };
  mails: Mail[];
  /** Splits in the menu, in order. Each mail belongs to one. */
  splits: string[];
  onAction?: (id: string, action: "archive" | "snooze" | "read" | "unread" | "restore", until?: string) => void;
  /** Rejects when the reply could not be sent. */
  onReply: (id: string, text: string) => Promise<void>;
  className?: string;
}

const LATER = ["This evening", "Tomorrow morning", "Next Monday"];
type Box = "inbox" | "starred" | "snoozed" | "archive" | "sent" | `split:${string}`;

/** Mail on the app shell: splits and boxes in the menu, a list with search, the mail with one key per action, snooze, archive with undo, and a reply box. */
export function InboxTriage({ brand = { name: "Lumen Mail", logo: <span className="grid size-7 place-items-center rounded-lg bg-sky-600 text-white"><HugeiconsIcon icon={InboxIcon} aria-hidden className="size-4" /></span> }, user = { name: "Ana Silva", email: "ana@lumen.so" }, mails: initial, splits, onAction, onReply, className }: InboxTriageProps) {
  const [mails, setMails] = React.useState(initial);
  const [gone, setGone] = React.useState<{ mail: Mail; how: "archive" | "snooze"; until?: string }[]>([]);
  const [sent, setSent] = React.useState<{ id: string; to: string; subject: string; text: string }[]>([]);
  const [box, setBox] = React.useState<Box>("inbox");
  const [filter, setFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [at, setAt] = React.useState<string | null>(initial[0]?.id ?? null);
  const [reading, setReading] = React.useState(false);
  const [reply, setReply] = React.useState("");
  const [mode, setMode] = React.useState("reply");
  const [sending, setSending] = React.useState(false);
  const [snooze, setSnooze] = React.useState(false);
  const [focus, setFocus] = React.useState(true);
  const rows = React.useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();

  const words = query.trim().toLowerCase();
  const inBox = box === "inbox" ? mails : box === "starred" ? mails.filter((m) => m.starred) : box.startsWith("split:") ? mails.filter((m) => m.split === box.slice(6)) : [];
  const list = inBox.filter((m) => (filter === "all" || m.unread) && (!words || `${m.from} ${m.subject} ${m.body.join(" ")}`.toLowerCase().includes(words)));
  const mail = list.find((m) => m.id === at) ?? null;
  const i = mail ? list.indexOf(mail) : -1;
  const unread = mails.filter((m) => m.unread).length;

  const mark = (id: string, patch: Partial<Mail>) => setMails((all) => all.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  function open(id: string) {
    setAt(id); setReply("");
    if (mails.find((m) => m.id === id)?.unread) { mark(id, { unread: false }); onAction?.(id, "read"); }
    rows.current?.querySelector(`[data-mail="${id}"]`)?.scrollIntoView({ block: "nearest" });
  }
  function leave(how: "archive" | "snooze", until?: string) {
    if (!mail) return;
    const next = list[i + 1] ?? list[i - 1];
    setMails(mails.filter((m) => m !== mail)); setGone((g) => [{ mail, how, until }, ...g]);
    setAt(next?.id ?? null); setReply(""); setReading(false); onAction?.(mail.id, how, until);
    undoToast({ title: how === "archive" ? "Archived" : `Back ${until!.toLowerCase()}`, onUndo: () => { setMails((all) => [mail, ...all]); setGone((g) => g.filter((x) => x.mail.id !== mail.id)); setAt(mail.id); } });
  }
  const restore = (id: string) => { const g = gone.find((x) => x.mail.id === id); if (!g) return; setGone(gone.filter((x) => x.mail.id !== id)); setMails([g.mail, ...mails]); onAction?.(id, "restore"); toast({ title: "Moved to the inbox", description: g.mail.subject }); };
  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!mail || !reply.trim() || sending) return;
    setSending(true);
    try {
      await onReply(mail.id, reply.trim());
      setSent((s) => [{ id: `s${Date.now()}`, to: mail.from, subject: `Re: ${mail.subject}`, text: reply.trim() }, ...s]);
      setReply(""); toast({ title: mode === "reply" ? "Reply sent" : "Forwarded", description: `To ${mail.from}`, tone: "success" });
    } catch { toast({ title: "Not sent", description: "Your text is still here. Try again.", tone: "error" }); }
    setSending(false);
  }
  useKeys({
    j: () => list[i + 1] && open(list[i + 1].id),
    k: () => list[i - 1] && open(list[i - 1].id),
    e: () => leave("archive"),
    s: () => mail && setSnooze(true),
    u: () => mail && mark(mail.id, { unread: !mail.unread }),
    r: () => mail && document.getElementById("reply-box")?.focus(),
    Escape: () => setReading(false),
  });
  const tool = cn("grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground", ring);
  const face = (m: Mail, size: "sm" | "md") => (m.logo ? <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full border border-border bg-background [&>*]:size-1/2", size === "sm" ? "size-8" : "size-9")}>{m.logo}</span> : <Avatar name={m.from} size={size === "sm" ? "md" : "md"} />);
  const go = (b: string) => { setBox(b as Box); setAt((b === "inbox" ? mails : b.startsWith("split:") ? mails.filter((m) => m.split === b.slice(6)) : mails.filter((m) => m.starred))[0]?.id ?? null); setReading(false); };
  const isList = box !== "snoozed" && box !== "archive" && box !== "sent";

  return (
    <AppShell brand={brand} value={box} onValueChange={go} user={{ name: user.name, detail: user.email }} className={className}
      groups={[
        { items: [{ id: "inbox", label: "Inbox", icon: InboxIcon, count: unread }, { id: "starred", label: "Starred", icon: StarIcon, count: mails.filter((m) => m.starred).length }, { id: "snoozed", label: "Snoozed", icon: Clock01Icon, count: gone.filter((g) => g.how === "snooze").length }, { id: "archive", label: "Archive", icon: Archive02Icon, count: gone.filter((g) => g.how === "archive").length }, { id: "sent", label: "Sent", icon: SentIcon, count: sent.length }] },
        { label: "Splits", onAdd: () => toast({ title: "New split", description: "Pick senders or words, mail lands in its own tab." }), items: splits.map((s) => ({ id: `split:${s}`, label: s, icon: Tag01Icon, count: mails.filter((m) => m.split === s && m.unread).length })) },
      ]}
      widget={<label className="flex items-center justify-between rounded-xl px-2 py-1.5"><span className="leading-tight"><span className="block font-medium">Focus mode</span><span className="block text-xs text-muted-foreground">{focus ? "Only Important notifies" : "Every mail notifies"}</span></span><Switch className="data-[state=checked]:bg-foreground" checked={focus} onCheckedChange={(v) => { setFocus(v); toast({ title: v ? "Focus mode on" : "Focus mode off" }); }} aria-label="Focus mode" /></label>}>
      {isList ? (
        <div className="flex min-h-0 flex-1">
          <section aria-label="Mails" className={cn("flex w-full shrink-0 flex-col border-border md:w-[360px] md:border-r", reading && "max-md:hidden")}>
            <div className="flex items-center gap-2 p-3"><ShellMenuButton /><h1 className="sr-only">{box === "starred" ? "Starred" : box.startsWith("split:") ? box.slice(6) : "Inbox"}</h1>
              <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search mail" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></label>
            </div>
            <div className="px-3 pb-2"><Segmented aria-label="Show" value={filter} onValueChange={setFilter} className="w-full [&>button]:flex-1 [&>button]:justify-center" options={[{ value: "all", label: "All", count: inBox.length }, { value: "unread", label: "Unread", count: inBox.filter((m) => m.unread).length }]} /></div>
            {list.length ? (
              <ul ref={rows} className="flex-1 overflow-y-auto px-2 pb-2">
                <AnimatePresence initial={false}>
                  {list.map((m) => (
                    <motion.li key={m.id} layout={reduced ? false : "position"} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
                      <button type="button" data-mail={m.id} aria-current={m.id === at || undefined} onClick={() => { open(m.id); setReading(true); }} className={cn("flex w-full gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors", m.id === at ? "md:bg-foreground/[0.08]" : "hover:bg-muted/60", ring)}>
                        {face(m, "sm")}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2"><span className={cn("truncate", m.unread && "font-semibold", m.id === at && "md:text-foreground")}>{m.from}</span>{m.unread && <span className="size-1.5 shrink-0 rounded-full bg-foreground"><span className="sr-only">Unread</span></span>}<time className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{m.time}</time></span>
                          <span className={cn("mt-0.5 block truncate", !m.unread && "text-muted-foreground")}>{m.subject}</span>
                          <span className="block truncate text-xs leading-5 text-muted-foreground">{m.body[0]}</span>
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            ) : (
              <div className="grid flex-1 place-content-center justify-items-center p-6 text-center"><span className="grid size-12 place-items-center rounded-full bg-foreground/[.06] text-foreground"><HugeiconsIcon icon={InboxIcon} aria-hidden className="size-5" /></span><p className="mt-3 font-medium">{words ? "No match" : "All clear"}</p><p className="mt-0.5 text-muted-foreground">{words ? "Try other words." : "Nothing left here. Enjoy the quiet."}</p></div>
            )}
            <p className="hidden items-center gap-3 border-t border-border px-4 py-2 text-xs text-muted-foreground md:flex"><span className="flex items-center gap-1.5"><Kbd keys={["J"]} /><Kbd keys={["K"]} /> Move</span><span className="flex items-center gap-1.5"><Kbd keys={["E"]} /> Archive</span><span className="flex items-center gap-1.5"><Kbd keys={["S"]} /> Snooze</span><span className="flex items-center gap-1.5"><Kbd keys={["R"]} /> Reply</span></p>
          </section>
          <section aria-label="Reading" className={cn("min-w-0 flex-1 flex-col", reading ? "flex" : "hidden md:flex")}>
            {mail ? (
              <>
                <div className="flex h-14 shrink-0 items-center gap-1 border-b border-border px-3">
                  <button type="button" aria-label="Back to the list" onClick={() => setReading(false)} className={cn(tool, "md:hidden")}><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-4" /></button>
                  <button type="button" aria-label="Previous mail" disabled={i <= 0} onClick={() => open(list[i - 1].id)} className={cn(tool, "disabled:opacity-30")}><HugeiconsIcon icon={ArrowUp01Icon} aria-hidden className="size-4" /></button>
                  <button type="button" aria-label="Next mail" disabled={i >= list.length - 1} onClick={() => open(list[i + 1].id)} className={cn(tool, "disabled:opacity-30")}><HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-4" /></button>
                  <span className="px-1 text-xs tabular-nums text-muted-foreground"><AnimatedCounter value={`${i + 1} of ${list.length}`} /></span>
                  <span className="ml-auto flex items-center gap-1">
                    <button type="button" aria-label={mail.starred ? "Unstar" : "Star"} aria-pressed={!!mail.starred} onClick={() => mark(mail.id, { starred: !mail.starred })} className={cn(tool, mail.starred && "text-foreground")}><HugeiconsIcon icon={StarIcon} aria-hidden className={cn("size-4", mail.starred && "[&_path]:fill-current")} /></button>
                    <button type="button" aria-label={mail.unread ? "Mark as read" : "Mark as unread"} onClick={() => mark(mail.id, { unread: !mail.unread })} className={tool}><HugeiconsIcon icon={MailOpenIcon} aria-hidden className="size-4" /></button>
                    <DropdownMenu open={snooze} onOpenChange={setSnooze}>
                      <DropdownMenuTrigger className={pill}><HugeiconsIcon icon={Clock01Icon} aria-hidden />Snooze<HugeiconsIcon icon={ArrowDown01Icon} aria-hidden /></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-44">{LATER.map((l) => <DropdownMenuItem key={l} onSelect={() => leave("snooze", l)}>{l}</DropdownMenuItem>)}</DropdownMenuContent>
                    </DropdownMenu>
                    <button type="button" onClick={() => leave("archive")} className={pillPrimary}><HugeiconsIcon icon={Archive02Icon} aria-hidden />Archive</button>
                  </span>
                </div>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.article key={mail.id} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="flex-1 overflow-y-auto px-5 py-6 sm:px-10">
                    <div className="mx-auto max-w-[66ch]">
                      <h2 className="text-balance font-display text-xl font-semibold tracking-tight">{mail.subject}</h2>
                      <p className="mt-2 flex flex-wrap items-center gap-2"><SoftBadge tone="blue">{mail.split}</SoftBadge>{mail.attachments && <SoftBadge><HugeiconsIcon icon={Attachment01Icon} aria-hidden className="size-3" />{mail.attachments.length}</SoftBadge>}</p>
                      <div className="mt-6 flex items-center gap-3">{face(mail, "md")}<div className="min-w-0"><p className="truncate font-medium">{mail.from}</p><p className="truncate text-xs text-muted-foreground">{mail.address}</p></div><time className="ml-auto text-xs text-muted-foreground">{mail.time}</time></div>
                      <div className="mt-6 grid gap-3.5 text-sm leading-relaxed">{mail.body.map((p) => <p key={p}>{p}</p>)}</div>
                      {mail.attachments && <ul className="mt-6 flex flex-wrap gap-2">{mail.attachments.map((a) => <li key={a}><button type="button" onClick={() => toast({ title: `Opening ${a}` })} className={pill}><HugeiconsIcon icon={Attachment01Icon} aria-hidden />{a}</button></li>)}</ul>}
                      <AnimatePresence initial={false}>{sent.filter((s) => s.subject === `Re: ${mail.subject}`).map((s) => <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl bg-foreground/[0.06] p-4"><p className="flex items-center gap-2 text-xs text-muted-foreground"><Avatar name={user.name} size="xs" />You replied · just now</p><p className="mt-2 whitespace-pre-wrap">{s.text}</p></motion.div>)}</AnimatePresence>
                    </div>
                  </motion.article>
                </AnimatePresence>
                <form onSubmit={send} className="mx-3 mb-3 shrink-0 rounded-2xl border border-border p-2 focus-within:ring-2 focus-within:ring-ring/40 sm:mx-6 sm:mb-5">
                  <div className="flex items-center justify-between"><Segmented aria-label="Reply or forward" value={mode} onValueChange={setMode} options={[{ value: "reply", label: "Reply" }, { value: "forward", label: "Forward" }]} /><span className="hidden pr-2 text-xs text-muted-foreground sm:block">To {mail.address}</span></div>
                  <textarea id="reply-box" rows={2} aria-label={`Reply to ${mail.from}`} placeholder={mode === "reply" ? `Write a reply to ${mail.from.split(" ")[0]}` : "Add a note and pick who to forward to"} value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} className="block w-full resize-none bg-transparent px-2 py-2.5 text-base outline-none placeholder:text-muted-foreground md:text-[13px]" />
                  <div className="flex items-center justify-end gap-2"><span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"><Kbd keys={["⌘", "↵"]} /></span><button type="submit" disabled={!reply.trim() || sending} className={pillPrimary}><HugeiconsIcon icon={MailReply01Icon} aria-hidden />{sending ? "Sending…" : "Send"}</button></div>
                </form>
              </>
            ) : (
              <p className="grid flex-1 place-content-center text-muted-foreground">Choose a mail to read it here.</p>
            )}
          </section>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center gap-2 px-4 pt-4 sm:px-6 sm:pt-5"><ShellMenuButton /><h1 className="font-display text-xl font-semibold">{box === "snoozed" ? "Snoozed" : box === "archive" ? "Archive" : "Sent"}</h1></div>
          <ul className="mt-3 flex-1 divide-y divide-border overflow-y-auto border-t border-border">
            <AnimatePresence initial={false}>
              {box === "sent" ? sent.map((s) => <motion.li key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3 px-4 py-3 sm:px-6"><Avatar name={s.to} size="md" /><span className="min-w-0 flex-1"><span className="block truncate font-medium">To {s.to}</span><span className="block truncate text-muted-foreground">{s.subject} · {s.text}</span></span><span className="text-xs text-muted-foreground">Just now</span></motion.li>)
                : gone.filter((g) => g.how === (box === "snoozed" ? "snooze" : "archive")).map((g) => (
                  <motion.li key={g.mail.id} layout exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3 px-4 py-3 sm:px-6">{face(g.mail, "sm")}<span className="min-w-0 flex-1"><span className="block truncate font-medium">{g.mail.from}</span><span className="block truncate text-muted-foreground">{g.mail.subject}</span></span>{g.until && <SoftBadge tone="amber"><HugeiconsIcon icon={Clock01Icon} aria-hidden className="size-3" />{g.until}</SoftBadge>}<button type="button" onClick={() => restore(g.mail.id)} className={pill}>Move to inbox</button></motion.li>
                ))}
            </AnimatePresence>
          </ul>
          {(box === "sent" ? sent.length : gone.filter((g) => g.how === (box === "snoozed" ? "snooze" : "archive")).length) === 0 && <p className="absolute inset-x-0 top-1/2 text-center text-muted-foreground">{box === "sent" ? "Replies you send show up here." : box === "snoozed" ? "Snooze a mail with S and it waits here." : "Archive a mail with E and it lands here."}</p>}
        </div>
      )}
    </AppShell>
  );
}
