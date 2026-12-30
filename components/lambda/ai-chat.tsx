"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { AiAnswer } from "@/components/lambda/ai-answer";
import { AiComposer, type AiComposerProps } from "@/components/lambda/ai-composer";
import { isBusy, useReply, type Answer, type ReplyStatus, type Source } from "@/components/lambda/ai-kit";
import { Button } from "@/components/lambda/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

export interface AiMessage { from: "me" | "ai"; text: string; sources?: Source[]; thought?: string; status?: ReplyStatus }
export interface AiConversation { id: string; title: string; messages: AiMessage[] }

export interface AiChatProps {
  defaultChats: AiConversation[];
  /** Gets the whole conversation, the new question last. Pass the signal to fetch, so Stop works. */
  onAsk: (messages: AiMessage[], signal: AbortSignal) => Answer;
  /** Shown while the conversation is empty. */
  suggestions?: string[];
  /** Right side of the header, for example a Model picker. */
  actions?: React.ReactNode;
  composer?: Pick<AiComposerProps, "commands" | "mentions" | "accept" | "placeholder" | "tools">;
  className?: string;
}

export function AiChat({ defaultChats, onAsk, suggestions = [], actions, composer, className }: AiChatProps) {
  const [chats, setChats] = React.useState(defaultChats);
  const [current, setCurrent] = React.useState(defaultChats[0]?.id);
  const [live, setLive] = React.useState<{ chat: string; sources?: Source[]; thought?: string } | null>(null);
  const [editing, setEditing] = React.useState<{ index: number; text: string } | null>(null);
  const reply = useReply();
  const count = React.useRef(0);
  const scroller = React.useRef<HTMLDivElement>(null);
  const pinned = React.useRef(true);
  const chat = chats.find((c) => c.id === current);
  const messages = chat?.messages ?? [];
  const busy = isBusy(reply.status);
  const showLive = live?.chat === current;

  // Follow the answer, unless people scrolled up to read
  React.useEffect(() => {
    if (pinned.current && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages.length, reply.text, current]);

  async function ask(history: AiMessage[], to = current) {
    pinned.current = true;
    const title = history[0].text.slice(0, 40);
    setChats((all) => all.map((c) => (c.id === to ? { ...c, title: c.messages.length ? c.title : title, messages: history } : c)));
    let answer: Answer | undefined;
    const run = { chat: to } as { chat: string; sources?: Source[]; thought?: string };
    const end = await reply.start((signal) => {
      answer = onAsk(history, signal);
      Object.assign(run, { sources: answer.sources, thought: answer.thought });
      setLive(run);
      return answer.stream;
    });
    setLive((l) => (l === run ? null : l));
    setChats((all) => all.map((c) => (c.id === to && c.messages === history ? { ...c, messages: [...history, { from: "ai", text: end.text, status: end.status, sources: run.sources, thought: run.thought }] } : c)));
  }

  function open(id: string) {
    reply.stop();
    pinned.current = true;
    setEditing(null);
    setCurrent(id);
  }

  function create() {
    const empty = chats.find((c) => !c.messages.length);
    if (empty) return open(empty.id);
    const id = `new-${++count.current}`;
    setChats([{ id, title: "New chat", messages: [] }, ...chats]);
    open(id);
  }

  return (
    <section aria-label="Chat" className={cn("flex h-[560px] w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <header className="flex h-12 shrink-0 items-center gap-1 border-b border-border px-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-8 min-w-0 items-center gap-1.5 rounded-lg px-2 font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted">
            <span className="truncate">{chat?.title ?? "Chats"}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-w-72">
            {chats.map((c) => <DropdownMenuItem key={c.id} onSelect={() => open(c.id)} className={c.id === current ? "font-medium" : undefined}>{c.title}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="ml-auto flex min-w-0 items-center">{actions}</div>
        <Button variant="ghost" size="icon" aria-label="New chat" onClick={create}><HugeiconsIcon icon={PencilEdit02Icon} aria-hidden /></Button>
      </header>

      <div
        ref={scroller}
        tabIndex={0}
        role="log"
        aria-label="Messages"
        aria-live="off"
        onScroll={(e) => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}
        className="flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40"
      >
        <div className="mx-auto grid min-h-full w-full max-w-2xl content-start gap-5 p-4">
          {!messages.length && (
            <div className="grid min-h-72 content-center justify-items-center gap-3">
              <p className="text-base font-medium">What are you working on?</p>
              <div className="flex max-w-sm flex-wrap justify-center gap-1.5">
                {suggestions.map((s) => <Button key={s} variant="secondary" size="sm" onClick={() => ask([{ from: "me", text: s }])}>{s}</Button>)}
              </div>
            </div>
          )}
          {messages.map((message, i) => {
            if (message.from === "ai")
              return <AiAnswer key={i} text={message.text} status={message.status} sources={message.sources} thought={message.thought} onFeedback={() => {}} onRetry={i === messages.length - 1 && !busy ? () => ask(messages.slice(0, i)) : undefined} />;
            if (editing?.index === i)
              return (
                <form key={i} onSubmit={(e) => { e.preventDefault(); const text = editing.text.trim(); if (!text) return; setEditing(null); ask([...messages.slice(0, i), { from: "me", text }]); }} className="grid gap-2 rounded-xl border border-border p-2.5">
                  <textarea autoFocus aria-label="Edit the question" rows={2} value={editing.text} onChange={(e) => setEditing({ index: i, text: e.target.value })} onKeyDown={(e) => e.key === "Escape" && setEditing(null)} className="resize-none bg-transparent text-base outline-none md:text-[13px]" />
                  <div className="flex justify-end gap-1.5"><Button variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button><Button size="sm" type="submit">Ask again</Button></div>
                </form>
              );
            return (
              <div key={i} className="group flex items-center justify-end gap-1">
                <button type="button" disabled={busy} aria-label="Edit the question" onClick={() => setEditing({ index: i, text: message.text })} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/40 group-hover:opacity-100 disabled:hidden [@media(hover:none)]:opacity-100">
                  <HugeiconsIcon icon={PencilEdit02Icon} aria-hidden className="size-3.5" />
                </button>
                <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-xl bg-muted px-3 py-2 leading-relaxed"><span className="sr-only">You: </span>{message.text}</p>
              </div>
            );
          })}
          {showLive && <AiAnswer text={reply.text} status={reply.status} sources={live?.sources} thought={live?.thought} />}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl shrink-0 px-3 pb-3">
        <AiComposer {...composer} busy={busy} onStop={reply.stop} onSend={(text, files) => ask([...messages, { from: "me", text: [text, ...files.map((f) => `Attached: ${f.name}`)].filter(Boolean).join("\n") }])} />
      </div>
    </section>
  );
}
