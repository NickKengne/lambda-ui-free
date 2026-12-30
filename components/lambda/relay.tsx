"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AtIcon, Bookmark02Icon, Bookmark03Icon, Comment01Icon, HeadphonesIcon, Mic01Icon, MicOff01Icon, Search01Icon, SmileIcon, SentIcon, CallEnd01Icon, HashtagIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { AppShell, SidePanel, Toolbar, pill, ring } from "@/components/lambda/page-kit";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface RelayReaction { emoji: string; by: string[] }
export interface RelayMessage { id: string; author: string; /** "Today", "Yesterday" or a date. */ day: string; time: string; text: string; reactions?: RelayReaction[]; replies?: RelayMessage[] }
export interface RelayConversation { id: string; /** Channel name, or the person for a direct message. */ name: string; kind: "channel" | "dm"; topic?: string; members: string[]; messages: RelayMessage[]; unread?: number }

export interface RelayProps {
  workspace: { name: string; logo: React.ReactNode };
  me: string;
  /** Presence of each person. */
  presence: Record<string, "online" | "away" | "offline">;
  conversations: RelayConversation[];
  /** Lines teammates answer with, picked in turn. */
  answers?: string[];
  className?: string;
}

const QUICK = ["👍", "🎉", "👀", "🙏"];
type View = "activity" | "saved" | string;

/** Team messaging: channels and direct messages, threads, reactions, saved messages, mentions, someone typing, and a huddle with live voices. */
export function Relay({ workspace, me, presence, conversations, answers = ["Makes sense, I will look after lunch.", "Nice, thanks for the heads up.", "Can you share the link?", "On it."], className }: RelayProps) {
  const [convos, setConvos] = React.useState(conversations);
  const [view, setView] = React.useState<View>(conversations[0].id);
  const [draft, setDraft] = React.useState<Record<string, string>>({});
  const [threadOf, setThreadOf] = React.useState<string | null>(null);
  const [threadDraft, setThreadDraft] = React.useState("");
  const [typing, setTyping] = React.useState<{ convo: string; who: string } | null>(null);
  const [saved, setSaved] = React.useState<string[]>([]);
  const [query, setQuery] = React.useState("");
  const [huddle, setHuddle] = React.useState<null | { convo: string; muted: boolean }>(null);
  const [speaking, setSpeaking] = React.useState<string | null>(null);
  const [lastSeen, setLastSeen] = React.useState<Record<string, number>>({});
  const reduce = useReducedMotion();
  const list = React.useRef<HTMLDivElement>(null);
  const turn = React.useRef(0);

  const convo = convos.find((c) => c.id === view);
  const all = convos.flatMap((c) => c.messages.flatMap((m) => [{ c, m }, ...(m.replies ?? []).map((r) => ({ c, m: r }))]));
  const mentions = all.filter(({ m }) => m.author !== me && m.text.includes(`@${me.split(" ")[0]}`));
  const thread = convo?.messages.find((m) => m.id === threadOf) ?? null;

  const go = (id: View) => {
    setView(id);
    setThreadOf(null);
    setQuery("");
    setConvos((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    const c = convos.find((x) => x.id === id);
    if (c) setLastSeen((s) => ({ ...s, [id]: c.unread ? c.messages.length - c.unread : c.messages.length }));
  };

  React.useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [view]);
  React.useEffect(() => { const el = list.current; if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 200) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }, [convo?.messages.length, typing, reduce]);

  // A message lands in another conversation a little after opening, so unread counts move
  React.useEffect(() => {
    const other = conversations.find((c) => c.id !== conversations[0].id && c.kind === "channel");
    if (!other) return;
    const t = setTimeout(() => {
      setConvos((cs) => cs.map((c) => (c.id !== other.id ? c : { ...c, unread: (c.unread ?? 0) + 1, messages: [...c.messages, { id: `in${Date.now()}`, author: other.members.find((p) => p !== me) ?? me, day: "Today", time: "Now", text: `Quick one @${me.split(" ")[0]}: can you check the numbers before the review?` }] })));
    }, 9000);
    return () => clearTimeout(t);
  }, [conversations, me]);

  // People in a huddle take turns speaking
  React.useEffect(() => {
    if (!huddle) return;
    const people = convos.find((c) => c.id === huddle.convo)!.members.slice(0, 4);
    const t = setInterval(() => setSpeaking(people[Math.floor(Math.random() * people.length)]), 1300);
    return () => clearInterval(t);
  }, [huddle, convos]);

  const post = (convoId: string, text: string, parent?: string) => {
    const msg: RelayMessage = { id: `m${Date.now()}`, author: me, day: "Today", time: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }), text };
    setConvos((cs) => cs.map((c) => (c.id !== convoId ? c : { ...c, messages: parent ? c.messages.map((m) => (m.id === parent ? { ...m, replies: [...(m.replies ?? []), msg] } : m)) : [...c.messages, msg] })));
    const c = convos.find((x) => x.id === convoId)!;
    const who = c.kind === "dm" ? c.name : c.members.filter((p) => p !== me && presence[p] === "online")[turn.current % 3] ?? c.members.find((p) => p !== me);
    if (!who || parent) return;
    setTimeout(() => setTyping({ convo: convoId, who }), 700);
    setTimeout(() => {
      setTyping(null);
      const answer: RelayMessage = { id: `a${Date.now()}`, author: who, day: "Today", time: "Now", text: answers[turn.current++ % answers.length] };
      setConvos((cs) => cs.map((x) => (x.id !== convoId ? x : { ...x, messages: [...x.messages, answer] })));
    }, 2600);
  };

  const react = (messageId: string, emoji: string) => setConvos((cs) => cs.map((c) => ({ ...c, messages: c.messages.map((m) => {
    if (m.id !== messageId) return m;
    const rs = m.reactions ?? [];
    const r = rs.find((x) => x.emoji === emoji);
    const next = !r ? [...rs, { emoji, by: [me] }] : rs.map((x) => (x.emoji !== emoji ? x : { ...x, by: x.by.includes(me) ? x.by.filter((p) => p !== me) : [...x.by, me] })).filter((x) => x.by.length);
    return { ...m, reactions: next };
  }) })));

  const unread = (c: RelayConversation) => c.unread || undefined;
  const q = query.trim().toLowerCase();

  const message = (m: RelayMessage, prev?: RelayMessage, inThread?: boolean) => {
    const grouped = prev && prev.author === m.author && prev.day === m.day && !inThread;
    return (
      <motion.li key={m.id} layout={!reduce ? "position" : false} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 500, damping: 38 }} className={cn("group relative flex gap-3 rounded-lg px-3 hover:bg-foreground/[0.025]", grouped ? "py-0.5" : "mt-2 py-1.5")}>
        <span className="w-8 shrink-0">{!grouped ? <Avatar name={m.author} presence={presence[m.author]} /> : <span className="block pt-0.5 text-[10px] tabular-nums text-muted-foreground opacity-0 group-hover:opacity-100">{m.time}</span>}</span>
        <div className="min-w-0 flex-1">
          {!grouped && <p className="text-[13px]"><span className="font-semibold">{m.author}</span> <span className="text-xs text-muted-foreground">{m.time}</span></p>}
          <p className="whitespace-pre-line text-[14px] leading-relaxed text-foreground/90">{highlight(m.text, me, q)}</p>
          {!!m.reactions?.length && (
            <div className="mt-1 flex flex-wrap gap-1">
              <AnimatePresence initial={false}>
                {m.reactions.map((r) => (
                  <motion.button key={r.emoji} type="button" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} whileTap={{ scale: 0.9 }} onClick={() => react(m.id, r.emoji)} aria-pressed={r.by.includes(me)} title={r.by.join(", ")}
                    className={cn("inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs transition-colors", r.by.includes(me) ? "border-foreground/40 bg-foreground/[0.06]" : "border-border hover:border-foreground/20", ring)}>
                    {r.emoji}<AnimatedCounter value={r.by.length} />
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}
          {!inThread && !!m.replies?.length && (
            <button type="button" onClick={() => setThreadOf(m.id)} className={cn("mt-1 flex items-center gap-2 rounded-md px-1 py-0.5 text-xs font-medium text-foreground underline-offset-2 hover:underline", ring)}>
              <span className="flex -space-x-1.5">{Array.from(new Set(m.replies.map((r) => r.author))).slice(0, 3).map((a) => <Avatar key={a} name={a} size="xs" className="ring-2 ring-background" />)}</span>
              <AnimatedCounter value={`${m.replies.length} ${m.replies.length === 1 ? "reply" : "replies"}`} />
            </button>
          )}
        </div>
        {!inThread && (
          <div className="absolute -top-3 right-3 hidden items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 shadow-sm group-focus-within:flex group-hover:flex">
            {QUICK.map((e) => <button key={e} type="button" onClick={() => react(m.id, e)} aria-label={`React ${e}`} className={cn("grid size-7 place-items-center rounded-md text-sm hover:bg-foreground/[0.06]", ring)}>{e}</button>)}
            <button type="button" onClick={() => setThreadOf(m.id)} aria-label="Reply in thread" className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-foreground/[0.06]", ring)}><HugeiconsIcon icon={Comment01Icon} aria-hidden className="size-4" /></button>
            <button type="button" onClick={() => setSaved((s) => (s.includes(m.id) ? s.filter((x) => x !== m.id) : [...s, m.id]))} aria-label={saved.includes(m.id) ? "Remove from saved" : "Save"} className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-foreground/[0.06]", ring)}><HugeiconsIcon icon={saved.includes(m.id) ? Bookmark03Icon : Bookmark02Icon} aria-hidden className={cn("size-4", saved.includes(m.id) && "text-foreground")} /></button>
          </div>
        )}
      </motion.li>
    );
  };

  const composer = (value: string, onChange: (v: string) => void, onSend: () => void, placeholder: string) => (
    <form onSubmit={(e) => { e.preventDefault(); if (value.trim()) onSend(); }} className="m-3 mt-1 rounded-xl border border-border focus-within:border-foreground/25">
      <textarea value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (value.trim()) onSend(); } }} rows={2} placeholder={placeholder} aria-label={placeholder} className="block w-full resize-none bg-transparent px-3.5 pt-3 text-[14px] outline-none placeholder:text-muted-foreground" />
      <div className="flex items-center gap-1 px-2 pb-2">
        <button type="button" aria-label="Mention someone" onClick={() => onChange(`${value}@`)} className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-foreground/[0.05]", ring)}><HugeiconsIcon icon={AtIcon} aria-hidden className="size-4" /></button>
        <button type="button" aria-label="Add an emoji" onClick={() => onChange(`${value}🙂`)} className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-foreground/[0.05]", ring)}><HugeiconsIcon icon={SmileIcon} aria-hidden className="size-4" /></button>
        <span className="ml-auto text-[11px] text-muted-foreground max-sm:hidden">Shift Enter for a new line</span>
        <button type="submit" aria-label="Send" disabled={!value.trim()} className={cn("grid size-7 place-items-center rounded-md bg-foreground text-background transition-opacity disabled:opacity-30", ring)}><HugeiconsIcon icon={SentIcon} aria-hidden className="size-3.5" /></button>
      </div>
    </form>
  );

  const shown = convo ? convo.messages.filter((m) => !q || m.text.toLowerCase().includes(q) || m.author.toLowerCase().includes(q)) : [];
  const huddleConvo = huddle ? convos.find((c) => c.id === huddle.convo) : null;

  return (
    <AppShell brand={workspace} user={{ name: me, detail: presence[me] === "away" ? "Away" : "Active" }} value={view} onValueChange={go} className={className}
      groups={[
        { items: [{ id: "activity", label: "Mentions", icon: AtIcon, count: mentions.length || undefined }, { id: "saved", label: "Saved", icon: Bookmark02Icon, count: saved.length || undefined }] },
        { label: "Channels", onAdd: () => toast({ title: "New channel", description: "Name it and choose who joins." }), items: convos.filter((c) => c.kind === "channel").map((c) => ({ id: c.id, label: c.name, icon: HashtagIcon, count: unread(c) })) },
        { label: "Direct messages", items: convos.filter((c) => c.kind === "dm").map((c) => ({ id: c.id, label: c.name, logo: <Avatar name={c.name} size="xs" presence={presence[c.name]} />, count: unread(c) })) },
      ]}
      widget={huddleConvo && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-border bg-background p-2.5 text-xs">
          <p className="mb-2 flex items-center gap-1.5 font-medium"><span className="size-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />Huddle in {huddleConvo.kind === "channel" ? `#${huddleConvo.name}` : huddleConvo.name}</p>
          <div className="mb-2 flex -space-x-1">{huddleConvo.members.slice(0, 4).map((p) => <span key={p} className={cn("rounded-full ring-2 transition-shadow duration-300", speaking === p ? "ring-emerald-500" : "ring-background")}><Avatar name={p} size="sm" /></span>)}</div>
          <div className="flex gap-1">
            <button type="button" onClick={() => setHuddle({ ...huddle!, muted: !huddle!.muted })} aria-pressed={huddle!.muted} className={cn(pill, "h-7 flex-1 justify-center")}><HugeiconsIcon icon={huddle!.muted ? MicOff01Icon : Mic01Icon} aria-hidden />{huddle!.muted ? "Muted" : "Mute"}</button>
            <button type="button" onClick={() => setHuddle(null)} aria-label="Leave the huddle" className={cn("grid size-7 place-items-center rounded-full bg-red-500 text-white", ring)}><HugeiconsIcon icon={CallEnd01Icon} aria-hidden className="size-3.5" /></button>
          </div>
        </motion.div>
      )}>
      {convo ? (
        <>
          <Toolbar className="pb-3">
            <h1 className="flex min-w-0 items-center gap-1.5 text-lg font-semibold tracking-tight">{convo.kind === "channel" ? <HugeiconsIcon icon={HashtagIcon} aria-hidden className="size-4 text-muted-foreground" /> : <Avatar name={convo.name} size="sm" presence={presence[convo.name]} />}<span className="truncate">{convo.name}</span></h1>
            {convo.topic && <span className="truncate text-muted-foreground max-md:hidden">{convo.topic}</span>}
            <div className="ml-auto flex items-center gap-2">
              <label className="flex h-8 w-40 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40 max-sm:hidden"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search here" aria-label="Search this conversation" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" /></label>
              <span className="flex -space-x-1.5 max-sm:hidden">{convo.members.slice(0, 4).map((p) => <Avatar key={p} name={p} size="sm" className="ring-2 ring-background" />)}</span>
              <button type="button" onClick={() => huddle?.convo === convo.id ? setHuddle(null) : setHuddle({ convo: convo.id, muted: false })} aria-pressed={huddle?.convo === convo.id} className={cn(pill, huddle?.convo === convo.id && "border-emerald-500/40 bg-emerald-500/10")}>
                <HugeiconsIcon icon={HeadphonesIcon} aria-hidden />{huddle?.convo === convo.id ? <span className="flex h-3 items-end gap-[2px]" aria-label="In the huddle">{[0, 1, 2].map((i) => <span key={i} className="w-[2px] rounded-full bg-emerald-500 motion-safe:animate-[relay-bar_0.9s_ease-in-out_infinite]" style={{ height: "100%", animationDelay: `${i * 0.15}s` }} />)}</span> : "Huddle"}
              </button>
            </div>
          </Toolbar>
          <style>{"@keyframes relay-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}@keyframes relay-dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}"}</style>
          <div ref={list} className="min-h-0 flex-1 overflow-y-auto border-t border-border px-2 pb-2 pt-2 sm:px-3">
            <ul aria-live="polite">
              {shown.map((m, i) => (
                <React.Fragment key={m.id}>
                  {(i === 0 || shown[i - 1].day !== m.day) && <li className="sticky top-0 z-10 my-3 flex justify-center"><span className="rounded-full border border-border bg-background px-3 py-0.5 text-xs font-medium">{m.day}</span></li>}
                  {!q && lastSeen[convo.id] !== undefined && i === lastSeen[convo.id] && i < shown.length && shown[i].author !== me && <li className="my-2 flex items-center gap-2 text-[11px] font-medium text-red-500"><span className="h-px flex-1 bg-red-500/40" />New</li>}
                  {message(m, shown[i - 1])}
                </React.Fragment>
              ))}
            </ul>
            {q && !shown.length && <p className="p-8 text-center text-muted-foreground">No message matches.</p>}
          </div>
          <div className="h-5 px-6 text-xs text-muted-foreground" aria-live="polite">
            <AnimatePresence>{typing?.convo === convo.id && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1.5">{typing.who} is typing<span className="inline-flex gap-0.5">{[0, 1, 2].map((i) => <span key={i} className="size-1 rounded-full bg-muted-foreground motion-safe:animate-[relay-dot_1.2s_infinite]" style={{ animationDelay: `${i * 0.15}s` }} />)}</span></motion.span>}</AnimatePresence>
          </div>
          {composer(draft[convo.id] ?? "", (v) => setDraft((d) => ({ ...d, [convo.id]: v })), () => { post(convo.id, (draft[convo.id] ?? "").trim()); setDraft((d) => ({ ...d, [convo.id]: "" })); }, convo.kind === "channel" ? `Message #${convo.name}` : `Message ${convo.name}`)}
          <SidePanel open={!!thread} onClose={() => setThreadOf(null)} title="Thread" width={380}>
            {thread && (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="border-b border-border px-4 py-3.5 text-sm font-medium">Thread <span className="font-normal text-muted-foreground">in #{convo.name}</span></p>
                <ul className="min-h-0 flex-1 overflow-y-auto p-2">
                  {message(thread, undefined, true)}
                  <li className="my-2 flex items-center gap-2 px-3 text-xs text-muted-foreground"><AnimatedCounter value={thread.replies?.length ?? 0} /> replies<span className="h-px flex-1 bg-border" /></li>
                  {(thread.replies ?? []).map((r) => message(r, undefined, true))}
                </ul>
                {composer(threadDraft, setThreadDraft, () => { post(convo.id, threadDraft.trim(), thread.id); setThreadDraft(""); }, "Reply in the thread")}
              </div>
            )}
          </SidePanel>
        </>
      ) : (
        <>
          <Toolbar className="pb-3"><h1 className="font-display text-xl font-semibold tracking-tight">{view === "activity" ? "Mentions" : "Saved"}</h1></Toolbar>
          <ul className="min-h-0 flex-1 overflow-y-auto border-t border-border p-3">
            {(view === "activity" ? mentions : all.filter(({ m }) => saved.includes(m.id))).map(({ c, m }, i) => (
              <motion.li key={m.id} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : i * 0.04 }}>
                <button type="button" onClick={() => go(c.id)} className={cn("flex w-full gap-3 rounded-lg p-3 text-left hover:bg-foreground/[0.03]", ring)}>
                  <Avatar name={m.author} />
                  <span className="min-w-0"><span className="block text-[13px]"><span className="font-semibold">{m.author}</span> <span className="text-muted-foreground">in {c.kind === "channel" ? `#${c.name}` : c.name}, {m.day.toLowerCase()} at {m.time}</span></span><span className="block text-[14px] text-foreground/90">{highlight(m.text, me, "")}</span></span>
                </button>
              </motion.li>
            ))}
            {(view === "activity" ? mentions : saved).length === 0 && <li className="p-10 text-center text-muted-foreground">{view === "activity" ? "Nobody mentioned you yet." : "Save a message from its menu to find it here."}</li>}
          </ul>
        </>
      )}
    </AppShell>
  );
}

/** Mentions of you stand out, and search matches are marked. */
function highlight(text: string, me: string, q: string) {
  const tag = `@${me.split(" ")[0]}`;
  return text.split(/(@\w+)/g).map((part, i) => {
    if (part.startsWith("@")) return <span key={i} className={cn("rounded px-0.5 font-medium", part === tag ? "bg-amber-400/25 text-foreground" : "bg-[hsl(var(--chart-1)/0.12)] text-[hsl(var(--chart-1))]")}>{part}</span>;
    if (!q) return part;
    return part.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")).map((s, j) => (s.toLowerCase() === q ? <mark key={`${i}-${j}`} className="rounded bg-amber-300/50 text-foreground">{s}</mark> : s));
  });
}
