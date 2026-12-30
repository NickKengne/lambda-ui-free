"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, ArrowUp02Icon, BubbleChatIcon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { cn } from "@/lib/utils";

export interface SupportMessage { id: string; from: "me" | string; text: string; time: string }

export interface SupportWidgetProps { team: string[]; replyTime: string; articles: { id: string; title: string; text: string }[]; messages: SupportMessage[]; /** Name of the person who is writing back. */ typing?: string; onSend: (text: string) => void; defaultOpen?: boolean; className?: string }

/** Place it in a relative parent, or fixed in the corner of the page. */
export function SupportWidget({ team, replyTime, articles, messages, typing, onSend, defaultOpen = false, className }: SupportWidgetProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(defaultOpen);
  const [view, setView] = React.useState<"home" | "chat" | string>(messages.length ? "chat" : "home");
  const [query, setQuery] = React.useState("");
  const [text, setText] = React.useState("");
  const end = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const found = articles.filter((a) => `${a.title} ${a.text}`.toLowerCase().includes(query.trim().toLowerCase()));
  const article = articles.find((a) => a.id === view);
  React.useEffect(() => { const box = end.current?.parentElement; if (box) box.scrollTop = box.scrollHeight; }, [messages.length, typing, view, open]);
  const close = () => { setOpen(false); button.current?.focus(); };
  return (
    <div className={cn("absolute bottom-4 right-4 z-30 flex flex-col items-end gap-3 text-[13px] text-foreground", className)}>
      <AnimatePresence>
        {open && (
          <motion.section id={id} role="dialog" aria-label="Help" onKeyDown={(e) => e.key === "Escape" && close()} initial={{ opacity: 0, y: reduced ? 0 : 10, scale: reduced ? 1 : 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduced ? 0 : 6 }} transition={{ duration: 0.18, ease: "easeOut" }} style={{ transformOrigin: "bottom right" }} className="flex h-[420px] max-h-[calc(100vh-6rem)] w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
            <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-3">
              {view !== "home" && <button type="button" aria-label="Back" onClick={() => setView("home")} className="-ml-1 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-4" /></button>}
              <span className="flex -space-x-1.5">{team.slice(0, 3).map((p) => <Avatar key={p} name={p} size="sm" className="rounded-full ring-2 ring-popover" />)}</span>
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{article ? "Help" : "We can help"}</p><p className="truncate text-xs text-muted-foreground">{replyTime}</p></div>
            </header>
            {view === "home" ? (
              <div className="flex min-h-0 flex-1 flex-col p-3">
                <input autoFocus type="search" aria-label="Search the help" placeholder="Search the help" value={query} onChange={(e) => setQuery(e.target.value)} className="h-8 rounded-lg border border-border bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground/70 focus:border-foreground/40 md:text-[13px]" />
                <ul className="-mx-1 mt-2 min-h-0 flex-1 overflow-y-auto">{found.map((a) => <li key={a.id}><button type="button" onClick={() => setView(a.id)} className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring/40">{a.title}<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" /></button></li>)}{!found.length && <li className="px-2 py-6 text-center text-muted-foreground">No article about that. Ask us.</li>}</ul>
                <Button size="lg" className="w-full shrink-0" onClick={() => setView("chat")}>{messages.length ? "Back to your conversation" : "Write to us"}</Button>
              </div>
            ) : article ? (
              <article className="flex-1 overflow-y-auto p-4"><h3 className="text-sm font-medium">{article.title}</h3><p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">{article.text}</p><Button variant="secondary" size="sm" className="mt-5" onClick={() => setView("chat")}>Still stuck</Button></article>
            ) : (
              <>
                <div role="log" aria-label="Conversation" className="flex-1 space-y-2.5 overflow-y-auto p-3">
                  {!messages.length && <p className="py-8 text-center text-muted-foreground">Tell us what happens. A person reads it.</p>}
                  {messages.map((m) => m.from === "me" ? <p key={m.id} title={m.time} className="ml-auto w-fit max-w-[80%] whitespace-pre-wrap break-words rounded-xl rounded-br-sm bg-foreground px-3 py-2 text-background">{m.text}</p> : <div key={m.id} className="flex max-w-[88%] items-end gap-2"><Avatar name={m.from} size="xs" /><p title={m.time} className="whitespace-pre-wrap break-words rounded-xl rounded-bl-sm bg-muted px-3 py-2"><span className="sr-only">{m.from}: </span>{m.text}</p></div>)}
                  {typing && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Avatar name={typing} size="xs" />{typing.split(" ")[0]} is writing</p>}
                  <div ref={end} />
                </div>
                <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSend(text.trim()); setText(""); }} className="flex items-center gap-1 border-t border-border p-1.5"><input autoFocus aria-label="Message" placeholder="Your message" value={text} onChange={(e) => setText(e.target.value)} className="h-9 min-w-0 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" /><button type="submit" aria-label="Send" disabled={!text.trim()} className="grid size-8 place-items-center rounded-lg bg-foreground text-background disabled:opacity-20 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={ArrowUp02Icon} aria-hidden className="size-4" /></button></form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
      <button ref={button} type="button" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={open ? "Close the help" : "Open the help"} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full bg-foreground text-background shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"><HugeiconsIcon icon={open ? ArrowDown01Icon : BubbleChatIcon} aria-hidden className="size-5" /></button>
    </div>
  );
}
