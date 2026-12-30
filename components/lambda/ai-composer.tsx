"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, Cancel01Icon, File01Icon, PlusSignIcon, StopIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export interface ComposerOption { name: string; detail?: string }

export interface AiComposerProps {
  onSend: (text: string, files: File[]) => void;
  /** An answer is being written: the send button becomes a stop button. */
  busy?: boolean;
  onStop?: () => void;
  /** Suggested after a / at the start. */
  commands?: ComposerOption[];
  /** Suggested after an @. */
  mentions?: ComposerOption[];
  /** Turns on the file button, paste and drop. */
  accept?: string;
  placeholder?: string;
  /** Left side of the toolbar, for example a Model picker. */
  tools?: React.ReactNode;
  className?: string;
}

export function AiComposer({ onSend, busy, onStop, commands = [], mentions = [], accept, placeholder = "Ask anything", tools, className }: AiComposerProps) {
  const id = React.useId();
  const field = React.useRef<HTMLTextAreaElement>(null);
  const picker = React.useRef<HTMLInputElement>(null);
  const [text, setText] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [token, setToken] = React.useState<{ sign: string; start: number; query: string } | null>(null);
  const [active, setActive] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const found = token ? (token.sign === "/" ? commands : mentions).filter((o) => o.name.toLowerCase().includes(token.query.toLowerCase())).slice(0, 6) : [];
  const open = found.length > 0;
  const ready = !!text.trim() || files.length > 0;

  React.useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [text]);

  /** Looks for a / at the start, or an @ just before the caret. */
  function read(el: HTMLTextAreaElement) {
    const before = el.value.slice(0, el.selectionStart);
    const match = /^(\/)([^\s]*)$/.exec(before) ?? /(?:^|\s)(@)([^\s@]*)$/.exec(before);
    setToken(match ? { sign: match[1], start: before.length - match[2].length - 1, query: match[2] } : null);
    setActive(0);
  }

  function insert(name: string) {
    if (!token) return;
    const caret = token.start + name.length + 2;
    setText(`${text.slice(0, token.start)}${token.sign}${name} ${text.slice(token.start + 1 + token.query.length).replace(/^ /, "")}`);
    setToken(null);
    requestAnimationFrame(() => {
      field.current?.focus();
      field.current?.setSelectionRange(caret, caret);
    });
  }

  function send() {
    if (!ready || busy) return;
    onSend(text.trim(), files);
    setText("");
    setFiles([]);
    setToken(null);
  }

  function add(list: FileList | null) {
    // Copied now: the browser empties the list when the picker is reset
    const picked = Array.from(list ?? []);
    if (picked.length) setFiles((all) => [...all, ...picked]);
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); send(); }}
      onDragOver={(e) => { if (accept) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { if (accept) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); } }}
      className={cn("relative w-full rounded-xl border border-border bg-background text-[13px] text-foreground transition-colors focus-within:border-foreground/30", over && "border-dashed border-foreground/50", className)}
    >
      {files.length > 0 && (
        <ul aria-label="Files" className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
          {files.map((file, i) => (
            <li key={`${file.name}${i}`} className="flex h-7 max-w-48 items-center gap-1.5 rounded-md border border-border pl-2 text-xs">
              <HugeiconsIcon icon={File01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{file.name}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => { setFiles(files.filter((_, n) => n !== i)); field.current?.focus(); }} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <textarea
        ref={field}
        rows={1}
        role="combobox"
        aria-label="Message"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        placeholder={placeholder}
        value={text}
        onChange={(e) => { setText(e.target.value); read(e.target); }}
        onClick={(e) => read(e.currentTarget)}
        onBlur={() => setToken(null)}
        onPaste={(e) => { if (accept && e.clipboardData.files.length) { e.preventDefault(); add(e.clipboardData.files); } }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (open && e.key === "ArrowDown") setActive((active + 1) % found.length);
          else if (open && e.key === "ArrowUp") setActive((active - 1 + found.length) % found.length);
          else if (open && (e.key === "Enter" || e.key === "Tab")) insert(found[active].name);
          else if (open && e.key === "Escape") setToken(null);
          else if (e.key === "Enter" && !e.shiftKey) send();
          else return;
          e.preventDefault();
        }}
        className="block w-full resize-none bg-transparent px-3 pb-1 pt-3 text-base leading-5 outline-none placeholder:text-muted-foreground/70 md:text-[13px] md:leading-5"
      />
      <div className="flex items-center gap-1 p-1.5">
        {accept && (
          <>
            <input ref={picker} type="file" multiple accept={accept} hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
            <button type="button" aria-label="Add files" onClick={() => picker.current?.click()} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
              <HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-4" />
            </button>
          </>
        )}
        <div className="flex min-w-0 flex-1 items-center gap-1">{tools}</div>
        <button
          type={busy ? "button" : "submit"}
          aria-label={busy ? "Stop" : "Send"}
          disabled={!busy && !ready}
          onClick={busy ? onStop : undefined}
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-background outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-20"
        >
          <HugeiconsIcon icon={busy ? StopIcon : ArrowUp02Icon} aria-hidden className="size-4" />
        </button>
      </div>
      <ul id={`${id}-list`} role="listbox" aria-label={token?.sign === "/" ? "Commands" : "Mentions"} hidden={!open} className="absolute inset-x-0 bottom-full z-20 mb-1 rounded-[10px] border border-border bg-popover p-1 text-popover-foreground shadow-lg">
        {found.map((option, i) => (
          <li
            key={option.name}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === active}
            // Keeps the caret in the field
            onPointerDown={(e) => e.preventDefault()}
            onPointerEnter={() => setActive(i)}
            onClick={() => insert(option.name)}
            className={cn("flex cursor-default select-none items-center gap-3 rounded-md px-2 py-1.5", i === active && "bg-muted")}
          >
            <span className="shrink-0">{token?.sign}{option.name}</span>
            <span className="truncate text-xs text-muted-foreground">{option.detail}</span>
          </li>
        ))}
      </ul>
    </form>
  );
}
