"use client";

import * as React from "react";
import * as Menubar from "@radix-ui/react-menubar";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowDown01Icon, CloudIcon, CloudOffIcon, Loading03Icon, Menu01Icon, PlayIcon, Redo03Icon, Undo03Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { InlineEdit } from "@/components/lambda/inline-edit";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { Tooltip } from "@/components/lambda/tooltip";
import { cn } from "@/lib/utils";

export interface EditorMenuItem { label: string; shortcut?: string; onSelect?: () => void; disabled?: boolean; /** Draws a line above it. */ separated?: boolean }
export interface EditorMenu { label: string; items: EditorMenuItem[] }
export interface EditorTool { id: string; label: string; icon: IconSvgElement; /** One letter that picks it. */ shortcut: string }
export interface EditorPerson { name: string; /** The color of their cursor. */ color: string }

export interface EditorNavbarProps {
  logo: React.ReactNode;
  menus: EditorMenu[];
  file: string;
  onFileChange: (name: string) => void;
  saved: "saved" | "saving" | "offline";
  tools: EditorTool[];
  tool: string;
  onToolChange: (id: string) => void;
  /** In percent. */
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onZoomFit?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** Who else is in the file. Click a face to follow that person. */
  people: EditorPerson[];
  following?: string | null;
  onFollow: (name: string | null) => void;
  onPresent: () => void;
  onShare: () => void;
  className?: string;
}

const iconBtn = "grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-35";
const SAVED = { saved: ["Saved", CloudIcon], saving: ["Saving", Loading03Icon], offline: ["Offline, saved on this device", CloudOffIcon] } as const;
const ZOOMS = [25, 50, 100, 200, 400];

/** The top bar of a canvas editor: File, Edit and View menus you glide between, a file name to rename in place, tools picked by letter, undo and redo, the people in the file, zoom, and sharing. */
export function EditorNavbar({ logo, menus, file, onFileChange, saved, tools, tool, onToolChange, zoom, onZoomChange, onZoomFit, canUndo = true, canRedo = true, onUndo, onRedo, people, following = null, onFollow, onPresent, onShare, className }: EditorNavbarProps) {
  const latest = React.useRef({ tools, onToolChange });
  React.useEffect(() => { latest.current = { tools, onToolChange }; });
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || at.closest?.("input,textarea,[contenteditable=true],[role=menu]")) return;
      const found = latest.current.tools.find((t) => t.shortcut.toLowerCase() === e.key.toLowerCase());
      if (found) latest.current.onToolChange(found.id);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const [savedLabel, savedIcon] = SAVED[saved];
  const followed = people.find((p) => p.name === following);

  const toolbar = (where: string) => (
    <div role="toolbar" aria-label="Tools" className={cn("relative flex items-center gap-0.5", where)}>
      <SlidingHighlight target="[aria-pressed=true]" className="rounded-md bg-foreground" />
      {tools.map((t) => (
        <Tooltip key={t.id} content={t.label} shortcut={t.shortcut.toUpperCase()} side="bottom">
          <button type="button" aria-label={t.label} aria-pressed={t.id === tool} aria-keyshortcuts={t.shortcut} onClick={() => onToolChange(t.id)}
            className={cn("relative grid size-8 place-items-center rounded-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", t.id === tool ? "text-background" : "text-muted-foreground hover:text-foreground")}>
            <HugeiconsIcon icon={t.icon} size={16} aria-hidden />
          </button>
        </Tooltip>
      ))}
    </div>
  );

  return (
    <header className={cn("relative w-full border-b border-border bg-background text-[13px] text-foreground", className)}>
      {followed && <span aria-hidden className="absolute inset-x-0 -bottom-px z-10 h-0.5" style={{ background: followed.color }} />}
      <div className="flex h-12 items-center gap-2 px-2 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex min-w-0 items-center gap-1">
          <a href="/" aria-label="All files" className="grid size-8 shrink-0 place-items-center rounded-md outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40">{logo}</a>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Menu" className={cn(iconBtn, "md:hidden")}><HugeiconsIcon icon={Menu01Icon} size={16} aria-hidden /></DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[70vh] overflow-y-auto">
              {menus.map((menu, i) => (
                <React.Fragment key={menu.label}>
                  {i > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuLabel>{menu.label}</DropdownMenuLabel>
                  {menu.items.map((item) => <DropdownMenuItem key={item.label} disabled={item.disabled} onSelect={item.onSelect}>{item.label}</DropdownMenuItem>)}
                </React.Fragment>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Menubar.Root aria-label="File menus" className="flex max-md:hidden">
            {menus.map((menu) => (
              <Menubar.Menu key={menu.label}>
                <Menubar.Trigger className="h-7 rounded-md px-2 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted data-[state=open]:text-foreground">{menu.label}</Menubar.Trigger>
                <Menubar.Portal>
                  <Menubar.Content align="start" sideOffset={6} className="z-50 min-w-56 rounded-[10px] border border-border bg-popover p-1 text-[13px] text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0">
                    {menu.items.map((item) => (
                      <React.Fragment key={item.label}>
                        {item.separated && <Menubar.Separator className="-mx-1 my-1 h-px bg-border" />}
                        <Menubar.Item disabled={item.disabled} onSelect={item.onSelect} className="flex cursor-default select-none items-center justify-between gap-8 rounded-md px-2 py-1.5 outline-none data-[disabled]:opacity-40 data-[highlighted]:bg-muted">{item.label}{item.shortcut && <span className="text-xs tracking-widest text-muted-foreground">{item.shortcut}</span>}</Menubar.Item>
                      </React.Fragment>
                    ))}
                  </Menubar.Content>
                </Menubar.Portal>
              </Menubar.Menu>
            ))}
          </Menubar.Root>
          <span aria-hidden className="mx-1 h-4 w-px bg-border max-md:hidden" />
          <InlineEdit key={file} aria-label="File name" defaultValue={file} onSave={onFileChange} className="h-7 w-auto min-w-16 max-w-44 truncate px-1.5 text-[13px] [field-sizing:content]" />
          <Tooltip content={savedLabel} side="bottom"><span role="status" aria-label={savedLabel} tabIndex={0} className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={savedIcon} size={14} aria-hidden className={cn(saved === "saving" && "animate-spin motion-reduce:animate-none")} /></span></Tooltip>
        </div>

        {toolbar("max-lg:hidden")}

        <div className="ml-auto flex items-center justify-end gap-1">
          <div className="flex max-sm:hidden">
            <button type="button" aria-label="Undo" disabled={!canUndo} onClick={onUndo} className={iconBtn}><HugeiconsIcon icon={Undo03Icon} size={16} aria-hidden /></button>
            <button type="button" aria-label="Redo" disabled={!canRedo} onClick={onRedo} className={iconBtn}><HugeiconsIcon icon={Redo03Icon} size={16} aria-hidden /></button>
          </div>
          <ul aria-label="In this file" className="mx-1 flex -space-x-1.5 max-sm:hidden">
            {people.map((p) => (
              <li key={p.name} className="transition-transform hover:z-10 hover:-translate-y-0.5">
                <button type="button" aria-label={following === p.name ? `Stop following ${p.name}` : `Follow ${p.name}`} title={p.name} aria-pressed={following === p.name} onClick={() => onFollow(following === p.name ? null : p.name)}
                  className="flex rounded-full bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring/40" style={{ boxShadow: `0 0 0 ${following === p.name ? 2.5 : 1.5}px ${p.color}` }}>
                  <Avatar name={p.name} size="sm" />
                </button>
              </li>
            ))}
          </ul>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Zoom, ${zoom}%`} className="flex h-8 items-center gap-1 rounded-md px-2 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 max-sm:hidden"><AnimatedCounter value={`${zoom}%`} /><HugeiconsIcon icon={ArrowDown01Icon} size={12} aria-hidden /></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              {ZOOMS.map((z) => <DropdownMenuItem key={z} onSelect={() => onZoomChange(z)}><span className={cn("tabular-nums", z === zoom && "font-medium")}>{z}%</span></DropdownMenuItem>)}
              {onZoomFit && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={onZoomFit}>Fit to screen</DropdownMenuItem></>}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" aria-label="Present" onClick={onPresent} className={iconBtn}><HugeiconsIcon icon={PlayIcon} size={16} aria-hidden /></button>
          <button type="button" onClick={onShare} className="h-8 rounded-md bg-foreground px-3 font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background">Share</button>
        </div>
      </div>
      <div className="flex justify-center overflow-x-auto border-t border-border px-2 py-1 [scrollbar-width:none] lg:hidden">{toolbar("")}</div>
      {followed && (
        <p role="status" className="absolute left-1/2 top-full z-10 -translate-x-1/2 rounded-b-lg px-3 py-1 text-xs font-medium text-white" style={{ background: followed.color }}>Following {followed.name.split(" ")[0]}</p>
      )}
    </header>
  );
}
