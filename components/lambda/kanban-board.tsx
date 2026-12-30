"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Calendar03Icon, Comment01Icon, DashboardSquare01Icon, MoreHorizontalIcon, PlusSignIcon, Search01Icon, TaskDone01Icon, UserIcon, KanbanIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { AppShell, SidePanel, SoftBadge, Toolbar, pill, pillPrimary, ring } from "@/components/lambda/page-kit";
import { Select } from "@/components/lambda/select";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface BoardColumn { id: string; label: string; color: string; /** More cards than this is a warning, not a wall. */ limit?: number }
export interface BoardCard { id: string; column: string; title: string; label?: { name: string; color: string }; person?: string; due?: string; late?: boolean; steps?: [done: number, total: number]; comments?: number; cover?: React.ReactNode }

export interface KanbanBoardProps {
  title: string;
  /** App name and logo at the top of the menu. */
  brand?: { name: string; logo: React.ReactNode };
  /** Who is signed in. Their cards show under My cards. */
  me?: string;
  /** Other boards in the menu. */
  boards?: string[];
  columns: BoardColumn[];
  cards: BoardCard[];
  /** Called with every card, in order, after each change. */
  onCardsChange?: (cards: BoardCard[]) => void;
  onOpen?: (id: string) => void;
  className?: string;
}

/** A board on the app shell: views, labels and people in the menu, drag and drop with a drop line, limits per column, and a card panel with its details. */
export function KanbanBoard({ title, brand = { name: "Northwind", logo: <span className="grid size-7 place-items-center rounded-lg bg-violet-600 text-white"><HugeiconsIcon icon={KanbanIcon} aria-hidden className="size-4" /></span> }, me = "Ana Silva", boards = ["Web", "Marketing"], columns, cards: initial, onCardsChange, onOpen, className }: KanbanBoardProps) {
  const [cards, setCards] = React.useState(initial);
  const [query, setQuery] = React.useState("");
  const [person, setPerson] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<{ column: string; before: string | null } | null>(null);
  const [adding, setAdding] = React.useState<{ column: string; text: string } | null>(null);
  const [said, setSaid] = React.useState("");
  const [view, setView] = React.useState("board");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const focus = React.useRef<string | null>(null);
  const count = React.useRef(0);
  const root = React.useRef<HTMLDivElement>(null);
  const people = Array.from(new Set(cards.flatMap((c) => c.person ?? [])));
  const labels = cards.flatMap((c) => (c.label ? [c.label] : [])).filter((l, i, a) => a.findIndex((x) => x.name === l.name) === i);
  const inView = (c: BoardCard) => view === "mine" ? c.person === me : view === "late" ? !!c.late : view.startsWith("label:") ? c.label?.name === view.slice(6) : view.startsWith("person:") ? c.person === view.slice(7) : true;
  const shown = cards.filter((c) => inView(c) && (!person || c.person === person) && c.title.toLowerCase().includes(query.trim().toLowerCase()));
  const card = cards.find((c) => c.id === openId);
  const inside = (column: string) => shown.filter((c) => c.column === column);

  // A card moved with the keyboard keeps the focus in its new column
  React.useEffect(() => {
    if (!focus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-card="${focus.current}"]`)?.focus();
    focus.current = null;
  }, [cards]);

  const change = (next: BoardCard[]) => {
    setCards(next);
    onCardsChange?.(next);
  };
  function move(id: string, column: string, before: string | null) {
    const card = cards.find((c) => c.id === id);
    if (!card || before === id) return;
    const rest = cards.filter((c) => c.id !== id);
    const at = before ? rest.findIndex((c) => c.id === before) : rest.length;
    change([...rest.slice(0, at), { ...card, column }, ...rest.slice(at)]);
    const place = rest.slice(0, at).filter((c) => c.column === column).length + 1;
    setSaid(`${card.title}, ${columns.find((c) => c.id === column)?.label}, position ${place}`);
  }
  function press(e: React.KeyboardEvent, card: BoardCard) {
    if (!e.altKey || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const list = inside(card.column);
    const i = list.indexOf(card);
    const at = columns.findIndex((c) => c.id === card.column);
    focus.current = card.id;
    if (e.key === "ArrowUp" && i > 0) move(card.id, card.column, list[i - 1].id);
    if (e.key === "ArrowDown" && i < list.length - 1) move(card.id, card.column, list[i + 2]?.id ?? null);
    const to = columns[at + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0)];
    if (to && to.id !== card.column) move(card.id, to.id, inside(to.id)[i]?.id ?? null);
  }
  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!adding?.text.trim()) return setAdding(null);
    change([...cards, { id: `new-${++count.current}`, column: adding.column, title: adding.text.trim() }]);
    setAdding({ ...adding, text: "" });
  }
  function remove(card: BoardCard) {
    const before = cards;
    change(cards.filter((c) => c.id !== card.id));
    undoToast({ title: "Card deleted", onUndo: () => change(before) });
  }

  return (
    <AppShell brand={brand} value={view} onValueChange={(v) => { if (v.startsWith("board:")) { toast({ title: `${v.slice(6)} board`, description: "Each board keeps its own columns and cards." }); return; } setView(v); setPerson(null); }} user={{ name: me, detail: "Product designer" }} className={className}
      groups={[
        { items: [{ id: "board", label: title, icon: DashboardSquare01Icon, count: cards.length }, { id: "mine", label: "My cards", icon: UserIcon, count: cards.filter((c) => c.person === me).length }, { id: "late", label: "Late", icon: Alert02Icon, count: cards.filter((c) => c.late).length }] },
        { label: "Labels", items: labels.map((l) => ({ id: `label:${l.name}`, label: l.name, logo: <span className="size-2.5 rounded-full" style={{ background: l.color }} />, count: cards.filter((c) => c.label?.name === l.name).length })) },
        { label: "Other boards", onAdd: () => toast({ title: "New board", description: "Start empty or from a template." }), items: boards.map((b) => ({ id: `board:${b}`, label: b, icon: KanbanIcon })) },
      ]}
      widget={<div className="px-2 py-1.5"><p className="flex justify-between text-xs text-muted-foreground"><span>Done this week</span><span className="tabular-nums text-foreground"><AnimatedCounter value={`${cards.filter((c) => c.column === columns[columns.length - 1].id).length} of ${cards.length}`} /></span></p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${(cards.filter((c) => c.column === columns[columns.length - 1].id).length / Math.max(1, cards.length)) * 100}%` }} /></div></div>}>
      <Toolbar>
        <h1 className="font-display text-xl font-semibold tracking-tight">{view === "board" ? title : view === "mine" ? "My cards" : view === "late" ? "Late" : view.split(":")[1]}</h1>
        <span className="text-muted-foreground"><AnimatedCounter value={`${shown.length} ${shown.length === 1 ? "card" : "cards"}`} /></span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Show one person" className="flex -space-x-1.5">
            {people.map((p) => <button key={p} type="button" title={p} aria-label={p} aria-pressed={person === p} onClick={() => setPerson(person === p ? null : p)} className={cn("relative flex rounded-full ring-2 ring-background transition hover:z-10 aria-pressed:z-10 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background", person && person !== p && "opacity-40", ring)}><Avatar name={p} size="sm" /></button>)}
          </div>
          <label className="flex h-8 w-44 items-center gap-2 rounded-full border border-border px-3 focus-within:ring-2 focus-within:ring-ring/40 max-sm:hidden"><HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a card" aria-label="Find a card" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-[13px]" /></label>
          <button type="button" onClick={() => setAdding({ column: columns[0].id, text: "" })} className={pillPrimary}><HugeiconsIcon icon={PlusSignIcon} aria-hidden />New card</button>
        </div>
      </Toolbar>
      <span role="status" className="sr-only">{said}</span>
      <div ref={root} className="flex min-h-0 flex-1 snap-x scroll-px-4 gap-3 overflow-x-auto p-4 sm:snap-none sm:px-6">
        {columns.map((c) => {
          const list = inside(c.id);
          const full = c.limit !== undefined && cards.filter((x) => x.column === c.id).length > c.limit;
          return (
            <section
              key={c.id} aria-label={c.label}
              onDragOver={(e) => { e.preventDefault(); if (e.target === e.currentTarget || !(e.target as HTMLElement).closest("[data-drop]")) setOver({ column: c.id, before: null }); }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
              onDrop={(e) => { e.preventDefault(); if (drag) move(drag, c.id, over?.before ?? null); setOver(null); setDrag(null); }}
              className={cn("flex w-[280px] shrink-0 snap-start flex-col rounded-2xl p-2 transition-colors max-sm:w-[84vw]", over?.column === c.id ? "bg-foreground/[.06] ring-1 ring-foreground/15" : "bg-muted/60")}
            >
              <header className="flex h-8 shrink-0 items-center gap-2 px-2">
                <span aria-hidden className="size-2 rounded-full" style={{ background: c.color }} />
                <h2 className="font-medium">{c.label}</h2>
                <span className={cn("text-xs", full ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}><AnimatedCounter value={c.limit ? `${list.length} of ${c.limit}` : list.length} /></span>
                <button type="button" aria-label={`Add a card to ${c.label}`} onClick={() => setAdding({ column: c.id, text: "" })} className={cn("ml-auto grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-foreground/[.06] hover:text-foreground", ring)}><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3.5" /></button>
              </header>
              <ul className="min-h-24 flex-1 overflow-y-auto pb-1">
                {list.map((card, i) => {
                  const next = list[i + 1]?.id ?? null;
                  return (
                    <li
                      key={card.id} data-drop draggable
                      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; setDrag(card.id); }}
                      onDragEnd={() => { setDrag(null); setOver(null); }}
                      onDragOver={(e) => { const box = e.currentTarget.getBoundingClientRect(); setOver({ column: c.id, before: e.clientY < box.top + box.height / 2 ? card.id : next }); }}
                      className="relative pt-1.5"
                    >
                      {over?.column === c.id && over.before === card.id && drag !== card.id && <span aria-hidden className="absolute inset-x-1 top-0.5 h-0.5 rounded-full bg-foreground" />}
                      <div className={cn("group relative cursor-grab overflow-hidden rounded-xl border bg-background shadow-sm transition-colors hover:border-foreground/20 active:cursor-grabbing", openId === card.id ? "border-foreground/30 ring-1 ring-foreground/15" : "border-border", drag === card.id && "opacity-40")}>
                        {card.cover && <div aria-hidden className="border-b border-border [&>*]:block [&>*]:h-24 [&>*]:w-full">{card.cover}</div>}
                        <div className="p-3">
                          <button type="button" data-card={card.id} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight" onKeyDown={(e) => press(e, card)} onClick={() => { setOpenId(card.id); onOpen?.(card.id); }} className="block pr-5 text-left leading-snug outline-none after:absolute after:inset-0 after:rounded-[10px] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring/60">{card.title}</button>
                          {(card.label || card.due || card.steps || card.comments || card.person) && (
                            <div className="mt-3 flex min-h-[18px] flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                              {card.label && <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full" style={{ background: card.label.color }} />{card.label.name}</span>}
                              {card.due && <span className={cn("flex items-center gap-1", card.late && "text-red-600 dark:text-red-400")}><HugeiconsIcon icon={Calendar03Icon} aria-hidden className="size-3" />{card.due}{card.late && <span className="sr-only">, late</span>}</span>}
                              {card.steps && <span className="flex items-center gap-1 tabular-nums"><HugeiconsIcon icon={TaskDone01Icon} aria-hidden className="size-3" />{card.steps[0]}/{card.steps[1]}</span>}
                              {!!card.comments && <span className="flex items-center gap-1 tabular-nums"><HugeiconsIcon icon={Comment01Icon} aria-hidden className="size-3" />{card.comments}<span className="sr-only"> comments</span></span>}
                              {card.person && <Avatar name={card.person} size="xs" className="ml-auto" />}
                            </div>
                          )}
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger aria-label={`Actions for ${card.title}`} className={cn("absolute right-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-md bg-background text-muted-foreground opacity-0 hover:bg-muted focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100", ring)}><HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden className="size-3.5" /></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-40">
                            {columns.filter((x) => x.id !== c.id).map((x) => <DropdownMenuItem key={x.id} onSelect={() => move(card.id, x.id, null)}>Move to {x.label}</DropdownMenuItem>)}
                            <DropdownMenuItem danger onSelect={() => remove(card)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </li>
                  );
                })}
                {over?.column === c.id && over.before === null && drag && <li aria-hidden className="mx-1 mt-1.5 h-0.5 rounded-full bg-foreground" />}
                {!list.length && !drag && adding?.column !== c.id && <li className="mt-1.5 rounded-[10px] border border-dashed border-border py-6 text-center text-xs text-muted-foreground">{query || person ? "No match" : "Nothing here"}</li>}
              </ul>
              {adding?.column === c.id && (
                <form onSubmit={add} className="shrink-0 pt-1.5">
                  <textarea autoFocus rows={2} aria-label={`New card in ${c.label}`} placeholder="What needs to be done?" value={adding.text} onChange={(e) => setAdding({ ...adding, text: e.target.value })} onBlur={() => !adding.text.trim() && setAdding(null)} onKeyDown={(e) => { if (e.key === "Escape") setAdding(null); if (e.key === "Enter" && !e.shiftKey) add(e); }} className="block w-full resize-none rounded-[10px] border border-foreground/30 bg-background p-3 text-base leading-snug outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
                  <p className="px-1 pt-1.5 text-xs text-muted-foreground">Enter to add, Escape to close</p>
                </form>
              )}
            </section>
          );
        })}
      </div>
      <SidePanel open={!!card} onClose={() => setOpenId(null)} title="Card">
        {card && (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {card.cover && <div aria-hidden className="border-b border-border [&>*]:block [&>*]:h-36 [&>*]:w-full">{card.cover}</div>}
            <div className="p-5">
              <p className="flex items-center gap-2">{card.label && <SoftBadge tone="gray"><span className="size-1.5 rounded-full" style={{ background: card.label.color }} />{card.label.name}</SoftBadge>}{card.late && <SoftBadge tone="red">Late</SoftBadge>}</p>
              <textarea value={card.title} onChange={(e) => change(cards.map((c) => (c.id === card.id ? { ...c, title: e.target.value } : c)))} aria-label="Title" rows={2} className="mt-3 w-full resize-none bg-transparent pr-8 font-display text-lg font-semibold leading-snug outline-none" />
              <dl className="mt-3 grid grid-cols-[88px_1fr] items-center gap-y-2.5">
                <dt className="text-muted-foreground">Column</dt><dd><Select aria-label="Column" value={card.column} onValueChange={(v) => move(card.id, v, null)} options={columns.map((c) => ({ value: c.id, label: c.label }))} className="h-8 w-44" /></dd>
                <dt className="text-muted-foreground">Owner</dt><dd><Select aria-label="Owner" value={card.person ?? "none"} onValueChange={(v) => change(cards.map((c) => (c.id === card.id ? { ...c, person: v === "none" ? undefined : v } : c)))} options={[{ value: "none", label: "No one" }, ...people.map((p) => ({ value: p, label: p }))]} className="h-8 w-44" /></dd>
                <dt className="text-muted-foreground">Due</dt><dd className={cn(card.late && "text-red-600")}>{card.due ?? "No date"}</dd>
                {card.steps && <><dt className="text-muted-foreground">Steps</dt><dd className="flex items-center gap-2"><span className="h-1.5 w-28 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground transition-[width]" style={{ width: `${(card.steps[0] / card.steps[1]) * 100}%` }} /></span><span className="tabular-nums">{card.steps[0]}/{card.steps[1]}</span><button type="button" disabled={card.steps[0] >= card.steps[1]} onClick={() => change(cards.map((c) => (c.id === card.id && c.steps ? { ...c, steps: [c.steps[0] + 1, c.steps[1]] } : c)))} className={cn(pill, "h-7 px-2.5 text-xs")}>Tick one</button></dd></>}
              </dl>
              <div className="mt-6 flex gap-2"><button type="button" onClick={() => { remove(card); setOpenId(null); }} className={cn(pill, "hover:text-red-600")}>Delete card</button></div>
            </div>
          </div>
        )}
      </SidePanel>
    </AppShell>
  );
}
