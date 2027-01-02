"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, IncognitoIcon, PencilEdit02Icon, Share03Icon, SidebarLeftIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { InlineEdit } from "@/components/lambda/inline-edit";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { Tooltip } from "@/components/lambda/tooltip";
import { cn } from "@/lib/utils";

export interface AssistantModel { id: string; name: string; detail: string; logo?: React.ReactNode }
export interface ContextPart { label: string; tokens: number }

export interface AssistantNavbarProps {
  models: AssistantModel[];
  model: string;
  onModelChange: (id: string) => void;
  /** The name of the conversation. Click it to rename. */
  title: string;
  onTitleChange: (title: string) => void;
  /** What fills the context window. */
  context: ContextPart[];
  contextLimit: number;
  /** A temporary chat is not saved: the bar says so, and sharing is off. */
  temporary: boolean;
  onTemporaryChange: (temporary: boolean) => void;
  onNewChat: () => void;
  onShare: () => void;
  /** Shows a button that opens your sidebar. */
  onSidebar?: () => void;
  className?: string;
}

const iconBtn = "grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40";
const short = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
const SHADES = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

/** The bar over a conversation with an assistant: the model, a title you rename in place, a ring that fills with the context window, a temporary mode and sharing. */
export function AssistantNavbar({ models, model, onModelChange, title, onTitleChange, context, contextLimit, temporary, onTemporaryChange, onNewChat, onShare, onSidebar, className }: AssistantNavbarProps) {
  const reduced = useReducedMotion();
  const current = models.find((m) => m.id === model) ?? models[0];
  const used = context.reduce((n, part) => n + part.tokens, 0);
  const share = Math.min(1, used / contextLimit);
  const tone = share > 0.9 ? "text-red-500" : share > 0.75 ? "text-amber-500" : "text-foreground";

  return (
    <header className={cn("relative w-full border-b bg-background text-[13px] text-foreground transition-colors", temporary ? "border-dashed border-foreground/40" : "border-border", className)}>
      <div className="flex h-12 items-center gap-1 px-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-3">
        <div className="flex min-w-0 items-center gap-0.5">
          {onSidebar && <button type="button" aria-label="Conversations" onClick={onSidebar} className={iconBtn}><HugeiconsIcon icon={SidebarLeftIcon} size={17} aria-hidden /></button>}
          <Tooltip content="New chat" side="bottom"><button type="button" aria-label="New chat" onClick={onNewChat} className={iconBtn}><HugeiconsIcon icon={PencilEdit02Icon} size={17} aria-hidden /></button></Tooltip>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Model: ${current.name}`} className="group ml-1 flex h-8 min-w-0 items-center gap-2 rounded-lg px-2 font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted">
              {current.logo && <span className="grid size-4 shrink-0 place-items-center [&>*]:size-full">{current.logo}</span>}
              <span className="truncate">{current.name}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={13} aria-hidden className="shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Model</DropdownMenuLabel>
              {models.map((m) => (
                <DropdownMenuItem key={m.id} onSelect={() => onModelChange(m.id)}>
                  {m.logo && <span className="grid size-4 shrink-0 place-items-center [&>*]:size-full">{m.logo}</span>}
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{m.name}</span><span className="block truncate text-xs text-muted-foreground">{m.detail}</span></span>
                  {m.id === model && <HugeiconsIcon icon={Tick02Icon} aria-label="In use" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="min-w-0 max-sm:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={temporary ? "temporary" : "saved"} initial={reduced ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -5 }} transition={{ duration: 0.14 }}>
              {temporary
                ? <p className="flex h-8 items-center gap-2 text-muted-foreground"><HugeiconsIcon icon={IncognitoIcon} size={15} aria-hidden /><span className="font-medium text-foreground">Temporary chat</span><span className="max-lg:hidden">It will not be saved</span></p>
                : <InlineEdit key={title} aria-label="Conversation name" defaultValue={title} onSave={onTitleChange} className="h-8 w-auto min-w-24 max-w-64 text-center text-[13px] [field-sizing:content]" />}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="ml-auto flex items-center justify-end gap-0.5">
          <Popover>
            <PopoverTrigger aria-label={`Context window, ${Math.round(share * 100)}% full`} className="flex h-8 items-center gap-2 rounded-lg px-2 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted">
              <svg viewBox="0 0 20 20" aria-hidden className={cn("size-4 -rotate-90", tone)}>
                <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".18" />
                <motion.circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" initial={false} animate={{ pathLength: share }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 22 }} />
              </svg>
              <AnimatedCounter value={`${Math.round(share * 100)}%`} className="max-sm:hidden" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64">
              <p className="flex items-baseline justify-between"><span className="font-medium">Context window</span><span className="text-xs tabular-nums text-muted-foreground">{short(used)} of {short(contextLimit)}</span></p>
              <div aria-hidden className="mt-3 flex h-1.5 gap-px overflow-hidden rounded-full bg-muted">{context.map((part, i) => <span key={part.label} className={cn("h-full", SHADES[i % SHADES.length])} style={{ width: `${(part.tokens / contextLimit) * 100}%` }} />)}</div>
              <ul className="mt-3 grid gap-1.5">
                {context.map((part, i) => <li key={part.label} className="flex items-center gap-2"><span aria-hidden className={cn("size-1.5 rounded-full", SHADES[i % SHADES.length])} /><span className="flex-1">{part.label}</span><span className="tabular-nums text-muted-foreground">{short(part.tokens)}</span></li>)}
              </ul>
            </PopoverContent>
          </Popover>
          <Tooltip content={temporary ? "Save chats again" : "Temporary chat"} side="bottom">
            <button type="button" aria-label="Temporary chat" aria-pressed={temporary} onClick={() => onTemporaryChange(!temporary)} className={cn(iconBtn, temporary && "bg-foreground text-background hover:bg-foreground hover:text-background")}><HugeiconsIcon icon={IncognitoIcon} size={17} aria-hidden /></button>
          </Tooltip>
          <button type="button" onClick={onShare} disabled={temporary} className="ml-1 flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-40">
            <HugeiconsIcon icon={Share03Icon} size={14} aria-hidden /><span className="max-sm:sr-only">Share</span>
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{temporary ? "This chat is temporary and will not be saved." : ""}</p>
    </header>
  );
}
