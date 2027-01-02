"use client";

import { useRef, useState, type ComponentType, type ReactNode } from "react";
import { chartColor } from "@/components/lambda/chart-kit";
import { cn } from "@/lib/utils";
import { AssistantBar, BankBar, CalendarBar, CourseBar, DeliveryBar, EditorBar, MarketBar, NewsBar, PlayerBar, SocialBar, StreamingBar, TravelBar } from "./navbar-bars";

/** The drawn picture that stands for each subject. */
const SCENES: Record<string, string> = { avenue: "dusk-2", barrel: "sea-2", beach: "sea-1", crowd: "night-2", dusk: "dusk-1", forest: "forest-1", island: "sea-2", kitchen: "noon-1", lake: "snow-1", peaks: "snow-2", river: "forest-2", room: "noon-2", shore: "dawn-1", stage: "night-2", stars: "night-1", van: "desert-2", hills: "noon-1", valley: "forest-2", latte: "desert-2", grill: "dusk-1", trail: "forest-1", friends: "dawn-2", skyline: "night-2" };
const scene = (name: string) => `/assets/photos/${SCENES[name] ?? "noon-1"}.svg`;

/** Navbars by kind of app, each one over the outline of the page it belongs to. */
const Frame = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("relative flex h-[600px] w-full flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground", className)}>{children}</div>;
const Line = ({ w, className }: { w: string; className?: string }) => <span className={cn("block h-2.5 rounded-full bg-muted", className)} style={{ width: w }} />;
const Photo = ({ src, className }: { src: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" className={cn("w-full rounded-xl object-cover", className)} />
);

function StreamingDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div ref={scroller} className="relative h-[600px] w-full overflow-y-auto rounded-2xl bg-[#0a0a0a] text-white">
      <StreamingBar scrollRef={scroller} />
      <div className="relative h-[460px]">
        <Photo src="/assets/photos/snow-2.svg" className="absolute inset-0 h-full rounded-none" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />
        <div className="absolute bottom-10 left-4 max-w-md sm:left-8"><p className="font-display text-4xl tracking-tight">Above the Ridge</p><p className="mt-2 text-sm text-white/75">Two climbers, one winter, and a hut that should have been empty.</p></div>
      </div>
      <div className="grid grid-cols-2 gap-4 px-4 pb-16 sm:grid-cols-4 sm:px-8">{["dusk", "van", "stage", "forest", "room", "barrel", "avenue", "stars"].map((name) => <Photo key={name} src={scene(name)} className="aspect-video" />)}</div>
    </div>
  );
}

const STORIES = [["island", "The island that runs on its own wind"], ["kitchen", "A chef leaves the city, and the city follows"], ["skyline", "Who owns the last empty lot downtown"], ["lake", "Scientists return to a lake that came back"]];

function NewsDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div ref={scroller} className="relative h-[600px] w-full overflow-y-auto rounded-2xl border border-border bg-background text-foreground">
      <NewsBar scrollRef={scroller} live={[{ text: "Ferry service resumes on the north coast after two days of storms", href: "#" }, { text: "Central bank holds its rate for a third month", href: "#" }, { text: "The museum of light opens its doors tonight", href: "#" }]} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:grid-cols-[1.6fr_1fr] sm:px-6">
        <div><Photo src="/assets/photos/dawn-1.svg" className="aspect-[16/10] rounded-none" /><p className="mt-4 font-display text-3xl tracking-tight">The coast prepares for a quieter winter</p><p className="mt-2 max-w-prose text-sm text-muted-foreground">Harbour towns are rebuilding their sea walls with sand, grass and patience.</p></div>
        <div className="grid content-start gap-6">{STORIES.map(([image, title]) => <div key={title} className="flex gap-4 border-b border-border pb-6 last:border-0"><p className="flex-1 font-display text-lg leading-snug tracking-tight">{title}</p><Photo src={scene(image)} className="size-20 rounded-none" /></div>)}</div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 border-t border-border px-4 py-8 sm:grid-cols-3 sm:px-6">{["trail", "latte", "crowd"].map((name) => <div key={name} className="grid gap-3"><Photo src={scene(name)} className="aspect-[4/3] rounded-none" /><Line w="90%" /><Line w="60%" /></div>)}</div>
    </div>
  );
}

function DeliveryDemo() {
  const [count, setCount] = useState(3);
  return (
    <Frame>
      <DeliveryBar count={count} />
      <div className="grid flex-1 content-start gap-5 overflow-hidden p-6 sm:grid-cols-3">
        {[["kitchen", "Saffron Kitchen", "25 to 35 min"], ["grill", "Ember and Oak", "20 to 30 min"], ["latte", "Morning Press", "10 to 15 min"]].map(([image, name, time]) => (
          <div key={name}><Photo src={scene(image)} className="aspect-[4/3]" /><p className="mt-3 text-sm font-medium">{name}</p><p className="text-[13px] text-muted-foreground">{time}</p></div>
        ))}
        <div className="flex gap-2 sm:col-span-3">
          <button type="button" onClick={() => setCount(count + 1)} className="h-9 rounded-full border border-border px-4 text-[13px] font-medium hover:bg-muted">Add a dish</button>
          <button type="button" disabled={!count} onClick={() => setCount(0)} className="h-9 rounded-full px-4 text-[13px] text-muted-foreground hover:text-foreground disabled:opacity-40">Empty the basket</button>
        </div>
      </div>
    </Frame>
  );
}

const DEMOS: Record<string, ComponentType> = {
  "assistant-navbar": () => (
    <Frame><AssistantBar /><div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-7 px-6 pt-12"><div className="ml-auto grid w-3/5 gap-2.5 rounded-2xl bg-muted/60 p-4"><Line w="100%" /><Line w="55%" /></div><div className="grid gap-3"><Line w="96%" /><Line w="88%" /><Line w="92%" /><Line w="40%" /></div><div className="ml-auto w-2/5 rounded-2xl bg-muted/60 p-4"><Line w="80%" /></div><div className="grid gap-3"><Line w="90%" /><Line w="72%" /></div></div></Frame>
  ),
  "editor-navbar": () => (
    <Frame><EditorBar /><div className="relative flex-1 bg-muted/50"><div className="absolute left-1/2 top-1/2 grid w-[min(520px,80%)] -translate-x-1/2 -translate-y-1/2 grid-cols-2 gap-6">{[0, 1].map((i) => <div key={i} className="grid h-72 content-start gap-3 rounded-lg border border-border bg-background p-5 shadow-sm"><Line w="60%" /><Line w="90%" /><span className="h-24 rounded-md bg-muted" /><Line w="75%" /><span className="mt-2 h-8 rounded-md bg-foreground/80" /></div>)}</div></div></Frame>
  ),
  "player-navbar": () => (
    <Frame><PlayerBar /><div className="flex-1 overflow-hidden p-6 pt-8"><p className="font-display text-2xl tracking-tight">Made for this evening</p><div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">{["dusk", "beach", "avenue", "peaks", "river", "stage", "hills", "latte"].map((name) => <div key={name} className="grid gap-3"><Photo src={scene(name)} className="aspect-square rounded-lg" /><Line w="70%" /></div>)}</div></div></Frame>
  ),
  "streaming-navbar": StreamingDemo,
  "travel-navbar": () => (
    <Frame className="h-[640px]"><TravelBar /><div className="grid flex-1 grid-cols-2 content-start gap-5 overflow-hidden p-6 sm:grid-cols-4">{["lake", "van", "hills", "island", "valley", "shore", "room", "forest"].map((name) => <div key={name} className="grid gap-3"><Photo src={scene(name)} className="aspect-square" /><Line w="75%" /><Line w="45%" /></div>)}</div></Frame>
  ),
  "bank-navbar": () => (
    <Frame><BankBar /><div className="mx-auto grid w-full max-w-4xl flex-1 content-start gap-6 p-8"><div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="grid h-28 content-between rounded-xl border border-border p-4"><Line w="45%" /><Line w="70%" className="h-4" /></div>)}</div><div className="rounded-xl border border-border">{[62, 48, 70, 54].map((w) => <div key={w} className="flex items-center justify-between border-b border-border px-4 py-4 last:border-0"><Line w={`${w / 2}%`} /><Line w="10%" /></div>)}</div></div></Frame>
  ),
  "market-navbar": () => (
    <Frame><MarketBar /><div className="grid flex-1 overflow-hidden sm:grid-cols-[1fr_240px]"><div className="flex items-end gap-1.5 p-8 max-sm:gap-0.5">{Array.from({ length: 44 }, (_, i) => { const up = Math.sin(i * 1.9) > -0.2; return <span key={i} className={cn("flex-1 rounded-sm", up ? "bg-emerald-500/60" : "bg-red-500/60")} style={{ height: Math.round(24 + Math.abs(Math.sin(i * 2.3)) * 46), marginBottom: Math.round(70 + Math.sin(i / 6) * 70 + i * 2.6) }} />; })}</div><div className="grid content-start gap-3.5 border-l border-border p-5 max-sm:hidden">{Array.from({ length: 14 }, (_, i) => <span key={i} className="flex justify-between"><Line w="30%" /><Line w={`${Math.round(20 + Math.abs(Math.sin(i * 3)) * 35)}%`} /></span>)}</div></div></Frame>
  ),
  "social-navbar": () => (
    <Frame><SocialBar /><div className="mx-auto grid w-full max-w-lg flex-1 content-start gap-5 overflow-hidden px-4 pt-16">{["trail", "friends"].map((name) => <div key={name} className="rounded-2xl border border-border p-4"><div className="mb-4 flex items-center gap-3"><span className="size-9 rounded-full bg-muted" /><span className="grid flex-1 gap-2"><Line w="35%" /><Line w="20%" className="h-2" /></span></div><Photo src={scene(name)} className="aspect-[16/9]" /></div>)}</div></Frame>
  ),
  "delivery-navbar": DeliveryDemo,
  "course-navbar": () => (
    <Frame><CourseBar /><div className="mx-auto w-full max-w-2xl flex-1 overflow-hidden px-6 pt-10"><div className="grid aspect-video grid-cols-5 items-end gap-3 rounded-xl border border-border bg-muted/40 p-8">{[12, 25, 42, 65, 92].map((o) => <span key={o} className="h-full rounded-md bg-foreground" style={{ opacity: o / 100 }} />)}</div><div className="mt-8 grid gap-3"><Line w="96%" /><Line w="90%" /><Line w="62%" /></div></div></Frame>
  ),
  "news-navbar": NewsDemo,
  "calendar-navbar": () => (
    <Frame><CalendarBar /><div className="grid flex-1 grid-cols-7 divide-x divide-border">{Array.from({ length: 7 }, (_, d) => <div key={d} className="relative">{Array.from({ length: 9 }, (_, h) => <span key={h} className="block h-16 border-b border-border/60" />)}{[[1, 2], [3, 1.4], [5.2, 1]].filter((_, i) => (d + i) % 3 !== 1 && d < 5).map(([top, size], i) => <span key={i} className="absolute inset-x-1 rounded-md opacity-25" style={{ top: (top + (d % 2) * 0.5) * 64, height: size * 60, background: chartColor((d + i) % 3) }} />)}</div>)}</div></Frame>
  ),
};

export default function NavbarDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
