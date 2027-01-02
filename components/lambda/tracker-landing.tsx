"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowRight02Icon, Calendar03Icon, GitBranchIcon, GitPullRequestIcon, InboxIcon, Layers01Icon, PlusSignIcon, Search01Icon, SparklesIcon, Target02Icon, Tick02Icon, UserAdd01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { BrandLogo, type Brand } from "@/components/lambda/brand-logo";
import { DepthBand } from "@/components/lambda/depth-kit";
import { Kbd } from "@/components/lambda/kbd";
import { CustomerMark, PlatformButton, PlatformFooter, PlatformFrame, PlatformNav, PlatformPlans } from "@/components/lambda/platform-kit";
import { useStill } from "@/components/lambda/use-still";
import { cn } from "@/lib/utils";

export interface TrackerLandingProps { signupHref: string; salesHref: string; className?: string }

const WRAP = "mx-auto w-full max-w-[1200px] px-6 sm:px-10";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-ring/60";
/** A panel lit from above: a bright hairline on top, and a long shadow. */
const PANEL = "overflow-hidden rounded-xl border border-white/[.08] bg-[hsl(225_8%_8%)] shadow-[inset_0_1px_0_rgba(255,255,255,.07),0_30px_60px_-20px_rgba(0,0,0,.8)]";
const EASE = [0.22, 1, 0.36, 1] as const;

/** Counts up while the scene is on screen, then starts over. With reduced motion it shows the end. */
function useSteps(ref: React.RefObject<HTMLElement | null>, count: number, ms: number, from = 0) {
  const [step, setStep] = React.useState(from);
  const seen = useInView(ref, { amount: 0.3 });
  const still = useStill();
  React.useEffect(() => {
    if (!seen || still) return;
    const timer = setTimeout(() => setStep((s) => (s + 1) % (count + 1)), step === count ? ms * 2.5 : ms);
    return () => clearTimeout(timer);
  }, [seen, still, step, count, ms]);
  return still ? count : step;
}

/* Status: a ring that fills as the work moves */

const STATUS = {
  todo: { label: "Todo", part: 0, tone: "text-muted-foreground" },
  progress: { label: "In progress", part: 0.5, tone: "text-amber-400" },
  review: { label: "In review", part: 0.75, tone: "text-emerald-400" },
  done: { label: "Done", part: 1, tone: "text-indigo-400" },
};
type Status = keyof typeof STATUS;

function StatusRing({ status }: { status: Status }) {
  const { part, tone } = STATUS[status];
  return (
    <svg viewBox="0 0 14 14" aria-hidden className={cn("size-3.5 shrink-0 transition-colors duration-500", tone)}>
      <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="2" fill="none" stroke="currentColor" strokeWidth="4" pathLength={1} strokeDasharray={`${part} 1`} transform="rotate(-90 7 7)" className="transition-[stroke-dasharray] duration-500" />
    </svg>
  );
}

/* Hero: one issue, from assigned to ready */

const SIDE: [IconSvgElement, string, string?][] = [[InboxIcon, "Inbox", "4"], [Target02Icon, "My issues"], [ViewIcon, "Views"], [Layers01Icon, "Projects"], [Calendar03Icon, "Cycles"]];
const LIST: [string, string, Status][] = [["HAL-418", "Faster first load on large workspaces", "progress"], ["HAL-416", "Keep filters when switching teams", "review"], ["HAL-411", "Draft comments survive a reload", "progress"], ["HAL-409", "Group notifications by project", "todo"], ["HAL-402", "Export a cycle as CSV", "todo"], ["HAL-397", "Show time zones on due dates", "done"], ["HAL-395", "Dark theme for shared pages", "done"], ["HAL-391", "Faster search in long threads", "done"], ["HAL-388", "Mention a team in a comment", "done"]];
const EVENTS: { icon: IconSvgElement; who: string; text: string; status: Status }[] = [
  { icon: UserAdd01Icon, who: "Priya Nair", text: "assigned this to Halyard Agent", status: "todo" },
  { icon: GitBranchIcon, who: "Halyard Agent", text: "opened the branch hal-418-first-load", status: "progress" },
  { icon: SparklesIcon, who: "Halyard Agent", text: "found 3 queries that can run together", status: "progress" },
  { icon: GitPullRequestIcon, who: "Halyard Agent", text: "opened a pull request, all 214 tests pass", status: "review" },
];

const FLOAT = "rounded-xl border border-white/[.14] bg-[linear-gradient(hsl(228_12%_19%),hsl(228_11%_12%))] text-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,.2),0_30px_50px_-14px_rgba(0,0,0,.85)]";
/** Above the window: what the agent gains on the issue. */
function AgentCard({ step }: { step: number }) {
  const found = step > 2, ready = step > 3;
  return (
    <div aria-hidden className={cn(FLOAT, "relative z-10 mx-3 -mt-10 p-4 sm:ml-auto sm:mr-6 sm:w-[340px] lg:absolute lg:-right-5 lg:-top-[168px] xl:-top-[122px] lg:m-0")}>
      <p className="flex items-center gap-2 font-medium"><HugeiconsIcon icon={SparklesIcon} size={15} />Halyard Agent<span className="ml-auto text-xs font-normal text-muted-foreground">{ready ? "Ready for review" : step ? "Working" : "Waiting"}</span></p>
      <p className="mt-5 text-xs text-muted-foreground">First load</p>
      {[["Before", "2.4 s", 1, "bg-white/25"], ["After", found ? "0.7 s" : "Measuring", found ? 0.29 : 0.03, "bg-indigo-400 shadow-[0_0_16px_rgba(129,140,248,.6)]"]].map(([label, value, part, tone]) => <div key={label} className="mt-2.5 grid grid-cols-[44px_1fr_64px] items-center gap-3 text-xs"><span>{label}</span><span className="h-2 overflow-hidden rounded-full bg-black/35 shadow-[inset_0_1px_2px_rgba(0,0,0,.5)]"><span className={cn("block h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none", tone as string)} style={{ width: `${(part as number) * 100}%` }} /></span><span className="text-right tabular-nums">{value}</span></div>)}
    </div>
  );
}

function HeroWindow() {
  const ref = React.useRef<HTMLDivElement>(null);
  const step = useSteps(ref, EVENTS.length, 1700, 2);
  const reduced = useReducedMotion();
  const status: Status = step ? EVENTS[step - 1].status : "todo";
  return (
    <div ref={ref} className="relative mt-16 sm:mt-20">
      <div aria-hidden className="absolute -right-[4%] left-[22%] -z-10 -top-56 h-[420px] rounded-[100%] bg-indigo-500/40 blur-[110px] max-sm:left-0" />
      <div role="img" aria-label="Halyard with an issue open: an agent works on it, brings the first load from 2.4 to 0.7 seconds and opens a pull request" className={cn(PANEL, "relative rounded-2xl border-white/[.16] bg-[linear-gradient(hsl(228_11%_13%),hsl(226_9%_8%)_60%)] text-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,.24),0_60px_100px_-30px_#000]")}>
        <div aria-hidden className="grid h-[560px] sm:h-[540px] md:grid-cols-[200px_1fr] lg:grid-cols-[200px_330px_1fr]">
          <div className="border-r border-white/[.06] p-3 max-md:hidden">
            <p className="flex items-center gap-2 px-2 py-1.5 font-medium"><CustomerMark name="Northwind" className="size-4" />Northwind</p>
            <ul className="mt-3 grid gap-px text-muted-foreground">{SIDE.map(([icon, label, n]) => <li key={label} className={cn("flex h-8 items-center gap-2.5 rounded-md px-2", label === "My issues" && "bg-white/[.06] text-foreground")}><HugeiconsIcon icon={icon} size={15} />{label}{n && <span className="ml-auto text-xs">{n}</span>}</li>)}</ul>
            <p className="mt-6 px-2 text-xs text-muted-foreground">Your teams</p>
            <ul className="mt-2 grid gap-px text-muted-foreground">{[["Platform", "bg-chart-1"], ["Mobile", "bg-chart-2"], ["Design", "bg-chart-3"]].map(([t, c]) => <li key={t} className="flex h-8 items-center gap-2.5 px-2"><span className={cn("size-2 rounded-full", c)} />{t}</li>)}</ul>
          </div>
          <div className="border-r border-white/[.06] max-lg:hidden">
            <p className="flex h-12 items-center justify-between border-b border-white/[.06] px-4 font-medium">My issues<span className="text-xs font-normal text-muted-foreground">Cycle 31</span></p>
            <ul className="p-1.5">{LIST.map(([id, title, s], i) => <li key={id} className={cn("flex h-11 items-center gap-2.5 rounded-lg px-2.5", i === 0 && "bg-white/[.06]")}><StatusRing status={i === 0 ? status : s} /><span className="truncate">{title}</span><span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{id.slice(4)}</span></li>)}</ul>
          </div>
          <div className="min-w-0 px-6 py-7 sm:px-9">
            <div className="flex items-center gap-4 text-xs text-muted-foreground"><span>HAL-418</span><span className="flex items-center gap-1.5 text-foreground"><StatusRing status={status} />{STATUS[status].label}</span><span className="max-sm:hidden">High priority</span></div>
            <p className="mt-4 text-balance font-display text-xl font-medium tracking-[-0.02em] sm:text-2xl">Faster first load on large workspaces</p>
            <p className="mt-3 max-w-[52ch] leading-relaxed text-muted-foreground">Workspaces with more than 10,000 issues take 2.4 seconds to open. The target is under 800 milliseconds, without a loading screen.</p>
            <div className="mt-6 flex gap-8 border-y border-white/[.06] py-3 text-xs"><span className="text-muted-foreground">Project <span className="ml-1.5 text-foreground">Instant start</span></span><span className="text-muted-foreground max-sm:hidden">Requests <span className="ml-1.5 text-foreground">12 customers</span></span></div>
            <p className="mt-6 font-medium">Activity</p>
            <ol className="relative mt-4 grid gap-4">
              <AnimatePresence initial={false}>{EVENTS.slice(0, step).map((e) => (
                <motion.li key={e.text} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} className="flex items-start gap-3 leading-5">
                  <HugeiconsIcon icon={e.icon} size={15} className="mt-0.5 shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground"><span className="text-foreground">{e.who}</span> {e.text}</span>
                </motion.li>
              ))}</AnimatePresence>
              {step < EVENTS.length && <li className="flex items-center gap-3 text-muted-foreground"><span className="mx-1 size-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" />{step ? "Working" : "Waiting for someone"}</li>}
            </ol>
          </div>
        </div>
      </div>
      <AgentCard step={step} />
      <div aria-hidden className={cn(FLOAT, "absolute -bottom-9 -left-5 z-10 w-[270px] p-4 max-lg:hidden")}>
        <p className="flex justify-between font-medium">Cycle 31<span className="text-xs font-normal tabular-nums text-muted-foreground">18 of 24 done</span></p>
        <div className="mt-3 flex h-2 gap-[3px]">{[["bg-indigo-400", 18], ["bg-emerald-400", 2], ["bg-amber-400", 2], ["bg-white/20", 2]].map(([tone, n]) => <span key={tone} className={cn("rounded-full", tone as string)} style={{ flexGrow: n as number }} />)}</div>
      </div>
    </div>
  );
}

/* A paragraph that lights up as it is read */

function Word({ children, at, progress }: { children: string; at: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, at, [0.22, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
function Statement({ text }: { text: string }) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return <p ref={ref} className="max-w-[26ch] text-pretty font-display text-[30px] font-medium leading-[1.2] tracking-[-0.03em] sm:text-[46px] sm:leading-[1.14]">{still ? text : words.map((w, i) => <Word key={i} progress={scrollYProgress} at={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</p>;
}

/* Isometric drawings. Each one moves when the pointer is on its cell */

function Prism({ x, y, w, h, on, lit }: { x: number; y: number; w: number; h: number; on?: number; lit?: boolean }) {
  const d = w / 2;
  return (
    <motion.g initial={false} animate={{ y: on ?? 0 }} transition={{ type: "spring", stiffness: 140, damping: 18 }} strokeLinejoin="round" stroke="currentColor" strokeWidth="1">
      <path d={`M${x - w} ${y}v${h}l${w} ${d}l${w} ${-d}v${-h}l${-w} ${d}z`} fill="hsl(225 8% 7%)" strokeOpacity={lit ? 0.9 : 0.3} />
      <path d={`M${x} ${y + d}v${h}`} strokeOpacity={lit ? 0.9 : 0.3} />
      <path d={`M${x} ${y - d}l${w} ${d}l${-w} ${d}l${-w} ${-d}z`} fill={lit ? "hsl(225 10% 24%)" : "hsl(225 8% 11%)"} strokeOpacity={lit ? 1 : 0.42} />
    </motion.g>
  );
}
const GRID = Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5), i % 5] as const);
const DRAWINGS: ((on: boolean) => React.ReactNode)[] = [
  (on) => [3, 2, 1, 0].map((i) => <Prism key={i} x={150} y={92 + i * 30} w={96} h={10} lit={i === 0} on={on ? (i - 1.5) * 13 : 0} />),
  (on) => GRID.map(([r, c]) => <Prism key={`${r}${c}`} x={150 + (c - r) * 22} y={92 + (c + r) * 11} w={19} h={46} lit={r === c} on={Math.round(Math.sin((r + c) * 0.9 + (on ? 2.6 : 0)) * 16)} />),
  (on) => <><Prism x={150} y={150} w={110} h={12} />{[[0, 0], [0, 1], [1, 0], [1, 1]].map(([r, c]) => <Prism key={`${r}${c}`} x={150 + (c - r) * 46} y={110 + (c + r) * 23} w={38} h={14} lit={r === 1 && c === 1} on={r === 1 && c === 1 ? (on ? -34 : -12) : 0} />)}</>,
];
const VALUES = [
  { title: "One source of truth", text: "Requests, specs, issues and releases are layers of the same record, so nothing has to be copied or reconciled." },
  { title: "Instant by design", text: "Every view opens in under 50 milliseconds and works offline. Changes sync to the whole team in real time." },
  { title: "Ready for agents", text: "Assign an issue to an agent as you would to a colleague. It gets the full context and reports in the same place." },
];
function Value({ index }: { index: number }) {
  const [on, setOn] = React.useState(false);
  const { title, text } = VALUES[index];
  return (
    <li onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} className="border-white/[.08] py-10 max-md:border-t md:border-l md:px-8 md:py-4 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
      <svg viewBox="0 0 300 250" aria-hidden className="mx-auto w-full max-w-[300px]">{DRAWINGS[index](on)}</svg>
      <h3 className="mt-8 text-[15px] font-medium">{title}</h3><p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted-foreground">{text}</p>
    </li>
  );
}

/* Section heading: a claim on the left, its explanation on the right */

function Heading({ title, text, link }: { title: string; text: string; link?: { label: string; href: string } }) {
  return (
    <div className="grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
      <h2 className="max-w-[15ch] text-balance font-display text-[36px] font-medium leading-[1.06] tracking-[-0.04em] sm:text-[56px]">{title}</h2>
      <div><p className="max-w-[46ch] text-pretty text-base leading-relaxed text-muted-foreground">{text}</p>{link && <a href={link.href} className={cn("group mt-4 inline-flex items-center gap-1.5 rounded text-sm font-medium", ring)}>{link.label}<HugeiconsIcon icon={ArrowRight02Icon} size={15} aria-hidden className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" /></a>}</div>
    </div>
  );
}
const Section = ({ id, children }: { id?: string; children: React.ReactNode }) => <section id={id} className="border-t border-white/[.08] py-24 sm:py-36"><div className={WRAP}>{children}</div></section>;

/* Triage: requests, one key each */

const REQUESTS: { id: string; brand: Brand; who: string; from: string; title: string; text: string; like: string }[] = [
  { id: "1", brand: "intercom", who: "Nora Blum", from: "Tidewater, 240 seats", title: "Search does not find archived projects", text: "We archive a project once it ships, and our support team still needs to look things up in it every week.", like: "HAL-372" },
  { id: "2", brand: "slack", who: "Jonas Weber", from: "Customer success", title: "Fernhill asks for weekly summaries by email", text: "Their leadership does not open the app. A short digest on Monday morning would cover it.", like: "HAL-340" },
  { id: "3", brand: "zendesk", who: "Amina Diallo", from: "Osprey, 85 seats", title: "Import stops at 5,000 issues", text: "The import reports success, but the last 1,200 issues of our old tracker are missing.", like: "HAL-405" },
  { id: "4", brand: "sentry", who: "Sentry", from: "Production, 38 events", title: "Timeout when opening the largest boards", text: "The request to load a board exceeds ten seconds for three workspaces since release 4.18.", like: "HAL-418" },
];
const CHOICES = [{ key: "1", label: "Accept", x: 260, said: "Accepted" }, { key: "2", label: "Mark as duplicate", x: 0, said: "Merged" }, { key: "3", label: "Decline", x: -260, said: "Declined" }];

function Triage() {
  const [at, setAt] = React.useState(0);
  const [log, setLog] = React.useState<{ id: string; text: string }[]>([]);
  const [way, setWay] = React.useState(0);
  const reduced = useReducedMotion();
  const request = REQUESTS[at];
  const choose = (i: number) => {
    if (!request) return;
    setWay(CHOICES[i].x);
    setLog([{ id: request.id, text: i === 1 ? `Merged into ${request.like}` : `${CHOICES[i].said}: ${request.title}` }, ...log]);
    setAt(at + 1);
  };
  return (
    <div tabIndex={-1} onPointerEnter={(e) => { if (document.activeElement === document.body) e.currentTarget.focus({ preventScroll: true }); }} onKeyDown={(e) => { const i = CHOICES.findIndex((c) => c.key === e.key); if (i >= 0) choose(i); }} className={cn(PANEL, "grid outline-none lg:grid-cols-[1fr_300px]")}>
      <div className="relative flex min-h-[440px] flex-col px-5 py-8 sm:px-12 sm:py-12">
        <div className="relative mx-auto w-full max-w-xl flex-1">
          {[2, 1].map((n) => at + n < REQUESTS.length && <div key={n} aria-hidden className="absolute inset-x-0 top-0 h-full max-h-60 origin-bottom rounded-xl border border-white/[.12] bg-[hsl(225_8%_9%)] transition-transform duration-300" style={{ transform: `translateY(${n * 12}px) scale(${1 - n * 0.04})` }} />)}
          <AnimatePresence initial={false} custom={way} mode="popLayout">
            {request ? (
              <motion.article key={request.id} custom={way} variants={{ from: { opacity: 0, scale: 0.96, y: 12 }, on: { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 }, out: (x: number) => ({ opacity: 0, x: reduced ? 0 : x, y: reduced || x ? 0 : 60, rotate: reduced ? 0 : x / 40 }) }} initial={reduced ? false : "from"} animate="on" exit="out" transition={{ duration: 0.28, ease: EASE }}
                className="relative flex min-h-60 w-full flex-col rounded-xl border border-white/[.1] bg-[hsl(225_8%_11%)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_24px_40px_-20px_rgba(0,0,0,.8)]">
                <p className="flex items-center gap-2.5 text-[13px] text-muted-foreground"><BrandLogo brand={request.brand} mono className="size-4" /><span className="text-foreground">{request.who}</span>{request.from}</p>
                <h3 className="mt-5 text-pretty font-display text-xl font-medium tracking-[-0.02em]">{request.title}</h3>
                <p className="mt-2.5 text-pretty text-sm leading-relaxed text-muted-foreground">{request.text}</p>
                <p className="mt-auto flex items-center gap-2 pt-6 text-[13px] text-muted-foreground"><HugeiconsIcon icon={SparklesIcon} size={14} aria-hidden />Looks similar to {request.like}</p>
              </motion.article>
            ) : (
              <motion.div key="clear" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="grid h-60 place-content-center justify-items-center gap-3 text-center">
                <HugeiconsIcon icon={Tick02Icon} size={24} aria-hidden /><p className="font-medium">Triage is clear</p>
                <button type="button" onClick={() => { setAt(0); setLog([]); }} className={cn("rounded text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground", ring)}>Start over</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div role="group" aria-label="Decide" className="mt-12 flex flex-wrap justify-center gap-2">
          {CHOICES.map((c, i) => <button key={c.key} type="button" disabled={!request} aria-keyshortcuts={c.key} onClick={() => choose(i)} className={cn("flex h-10 items-center gap-2.5 rounded-lg border border-white/[.1] bg-white/[.04] pl-3.5 pr-2.5 text-[13px] font-medium transition-colors hover:bg-white/[.09] disabled:opacity-40", ring)}>{c.label}<Kbd keys={[c.key]} /></button>)}
        </div>
      </div>
      <div className="border-white/[.08] p-6 text-[13px] max-lg:border-t lg:border-l">
        <p className="flex justify-between font-medium">To review<span className="text-muted-foreground"><AnimatedCounter value={REQUESTS.length - at} /></span></p>
        <ul aria-live="polite" className="mt-4 grid min-h-20 gap-3 text-muted-foreground">{log.map((l) => <motion.li key={l.id} layout={!reduced} initial={reduced ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="truncate">{l.text}</motion.li>)}{!log.length && <li className="leading-relaxed">Decide on a request. What you choose is listed here, and the person who asked is told.</li>}</ul>
      </div>
    </div>
  );
}

/* Roadmap: move across it to see any day */

const MONTHS = ["January", "February", "March", "April", "May", "June"];
const PROJECTS: { name: string; lead: string; from: number; to: number; tone: string }[] = [
  { name: "Instant start", lead: "Priya Nair", from: 4, to: 38, tone: "bg-chart-1" }, { name: "Email digests", lead: "Jonas Weber", from: 20, to: 47, tone: "bg-chart-2" },
  { name: "Search everywhere", lead: "Kenji Mori", from: 31, to: 66, tone: "bg-chart-3" }, { name: "Large imports", lead: "Amina Diallo", from: 44, to: 72, tone: "bg-chart-4" }, { name: "Halyard for iPad", lead: "Eva Lindqvist", from: 58, to: 96, tone: "bg-chart-5" },
];
const dayAt = (x: number) => { const n = Math.min(180, Math.round((x / 100) * 181)); return new Date(Date.UTC(2027, 0, 1 + n)).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }); };

function Roadmap() {
  const [x, setX] = React.useState(42);
  const active = PROJECTS.filter((p) => x >= p.from && x < p.to).length;
  const shipped = PROJECTS.filter((p) => x >= p.to).length;
  const move = (e: React.PointerEvent<HTMLDivElement>) => { const box = e.currentTarget.getBoundingClientRect(); setX(Math.round(Math.max(0, Math.min(100, ((e.clientX - box.left) / box.width) * 100)) * 10) / 10); };
  return (
    <div className={PANEL}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-white/[.08] px-6 py-4 text-[13px]"><p className="w-28 font-medium">{dayAt(x)}</p><p className="text-muted-foreground"><AnimatedCounter value={active} className="text-foreground" /> in progress</p><p className="text-muted-foreground"><AnimatedCounter value={shipped} className="text-foreground" /> shipped</p></div>
      <div role="slider" tabIndex={0} aria-label="Day on the roadmap" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(x)} aria-valuetext={`${dayAt(x)}: ${active} projects in progress, ${shipped} shipped`} onPointerMove={move} onPointerDown={move}
        onKeyDown={(e) => { const by = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2 }[e.key]; if (by) { e.preventDefault(); setX(Math.max(0, Math.min(100, x + by))); } }} className={cn("relative cursor-ew-resize touch-pan-y select-none pb-8", ring, "focus-visible:ring-inset")}>
        <div aria-hidden className="grid grid-cols-6 text-xs text-muted-foreground">{MONTHS.map((m) => <span key={m} className="border-l border-white/[.05] px-3 py-3 first:border-l-0"><span className="max-sm:hidden">{m}</span><span className="sm:hidden">{m.slice(0, 3)}</span></span>)}</div>
        <div aria-hidden className="absolute inset-0 grid grid-cols-6">{MONTHS.map((m) => <span key={m} className="border-l border-white/[.05] first:border-l-0" />)}</div>
        <ul aria-hidden className="relative grid gap-3 pt-4">
          {PROJECTS.map((p) => {
            const part = Math.round(Math.max(0, Math.min(1, (x - p.from) / (p.to - p.from))) * 100);
            return (
              <li key={p.name} className="relative h-[52px]">
                <div className={cn("absolute inset-y-0 overflow-hidden rounded-lg border border-white/[.09] bg-white/[.05] shadow-[inset_0_1px_0_rgba(255,255,255,.06)] transition-opacity", part === 0 && "opacity-60")} style={{ left: `${p.from}%`, width: `${p.to - p.from}%` }}>
                  <span className={cn("absolute inset-y-0 left-0 opacity-30", p.tone)} style={{ width: `${part}%` }} />
                  <span className="relative flex h-full items-center gap-2.5 px-3 text-[13px]"><Avatar name={p.lead} size="sm" className="max-sm:hidden" /><span className="truncate font-medium">{p.name}</span><span className="ml-auto text-xs tabular-nums text-muted-foreground max-sm:hidden">{part === 100 ? "Shipped" : `${part}%`}</span></span>
                </div>
              </li>
            );
          })}
        </ul>
        <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-foreground" style={{ left: `${x}%` }}><span className="absolute -left-[3px] top-0 size-[7px] rounded-full bg-foreground" /></span>
      </div>
    </div>
  );
}

/* Agents: what it does, beside what it changed */

const LOG = ["Read HAL-418 and 12 customer requests", "Traced the first load in production", "Grouped 3 queries into one", "Ran 214 tests, all pass", "Opened pull request #2291"];
const DIFF: [string, string][] = [[" ", "export async function openWorkspace(id: string) {"], ["-", "  const teams = await db.teams(id);"], ["-", "  const views = await db.views(id);"], ["-", "  const issues = await db.issues(id);"], ["+", "  const [teams, views, issues] = await db.batch(["], ["+", "    teamsOf(id),"], ["+", "    viewsOf(id),"], ["+", "    issuesOf(id, { first: 200 }),"], ["+", "  ]);"], [" ", "  return { teams, views, issues };"], [" ", "}"]];

function AgentScene() {
  const ref = React.useRef<HTMLDivElement>(null);
  const step = useSteps(ref, LOG.length, 1300, 1);
  const [merged, setMerged] = React.useState(false);
  return (
    <div ref={ref} className="relative lg:pb-16">
      <div className={cn(PANEL, "lg:mr-[220px]")}>
        <div className="flex h-14 items-center gap-3 border-b border-white/[.08] px-5 text-[13px]"><HugeiconsIcon icon={GitPullRequestIcon} size={16} aria-hidden className={merged ? "text-indigo-400" : "text-emerald-400"} /><span className="truncate font-medium">Load a workspace in one request</span><span className="tabular-nums text-muted-foreground max-sm:hidden">#2291</span>
          <button type="button" onClick={() => setMerged(!merged)} className={cn("ml-auto flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 font-medium transition-colors", ring, merged ? "bg-white/[.08]" : "bg-foreground text-[hsl(225_8%_6%)]")}>{merged ? <><HugeiconsIcon icon={Tick02Icon} size={14} aria-hidden />Merged</> : "Approve and merge"}</button></div>
        <pre className="overflow-x-auto py-4 font-mono text-[12.5px] leading-7">{DIFF.map(([sign, line], i) => <span key={i} className={cn("flex min-w-max px-5", sign === "+" && "bg-emerald-400/[.09]", sign === "-" && "bg-red-400/[.09]")}><span aria-hidden className={cn("w-6 shrink-0", sign === "+" ? "text-emerald-400" : sign === "-" ? "text-red-400" : "text-muted-foreground")}>{sign}</span><span className={cn(sign === "-" && "text-muted-foreground")}>{line}</span></span>)}</pre>
        <p className="border-t border-white/[.08] px-5 py-4 text-[13px] text-muted-foreground">First load, largest workspaces: <span className="text-foreground">2.4 s to 0.7 s</span></p>
      </div>
      <div className={cn(PANEL, "relative z-10 bg-[hsl(225_8%_11%)] max-lg:mt-4 lg:absolute lg:bottom-0 lg:right-0 lg:w-[380px]")}>
        <p className="flex items-center gap-2.5 border-b border-white/[.08] px-5 py-4 text-[13px] font-medium"><HugeiconsIcon icon={SparklesIcon} size={15} aria-hidden />Halyard Agent<span className="ml-auto font-normal text-muted-foreground">{step === LOG.length ? "Ready for review" : "Working"}</span></p>
        <ol className="grid gap-3.5 p-5 text-[13px]">{LOG.map((line, i) => <li key={line} className={cn("flex items-center gap-3 transition-opacity duration-500", i > step && "opacity-35")}><span className="grid size-4 shrink-0 place-items-center">{i < step ? <HugeiconsIcon icon={Tick02Icon} size={15} aria-hidden /> : <span className={cn("size-1.5 rounded-full bg-current", i === step && "animate-pulse motion-reduce:animate-none")} />}</span>{line}</li>)}</ol>
      </div>
    </div>
  );
}

/* Smaller things, side by side */

const DOTS = Array.from({ length: 64 }, (_, i) => { const r = (n: number) => { const v = Math.sin(i * 91.7 + n * 47.3) * 9301; return v - Math.floor(v); }; return { x: Math.round(4 + (i / 63) * 84), days: Math.round((0.6 + r(1) * (6.4 - i * 0.055) + (r(2) > 0.93 ? 3 : 0)) * 10) / 10 }; });

function CycleTime() {
  const [on, setOn] = React.useState<number | null>(null);
  const dot = on === null ? null : DOTS[on];
  return (
    <div>
      <div className="relative h-60" onPointerLeave={() => setOn(null)} onPointerMove={(e) => { const box = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - box.left) / box.width) * 100, py = (1 - (e.clientY - box.top) / box.height) * 10; let best = 0, near = Infinity; DOTS.forEach((d, i) => { const far = Math.hypot((d.x - px) * (box.width / 100), (d.days - py) * (box.height / 10)); if (far < near) { near = far; best = i; } }); setOn(near < 40 ? best : null); }}>
        {[2, 4, 6, 8].map((d) => <span key={d} aria-hidden className="absolute inset-x-0 border-t border-white/[.05] text-[11px] text-muted-foreground" style={{ bottom: `${d * 10}%` }}><span className="absolute -top-2 right-0 bg-[hsl(225_8%_8%)] pl-2">{d} d</span></span>)}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d="M4 60 C 28 64 56 74 88 82" fill="none" stroke="currentColor" strokeOpacity=".55" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /></svg>
        {DOTS.map((d, i) => <span key={i} aria-hidden className={cn("absolute size-[7px] -translate-x-1/2 translate-y-1/2 rounded-full bg-chart-1 transition-[transform,opacity]", on === null ? "opacity-80" : on === i ? "scale-[1.7]" : "opacity-35")} style={{ left: `${d.x}%`, bottom: `${d.days * 10}%` }} />)}
        {dot && <span className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[.1] bg-[hsl(225_8%_15%)] px-2 py-1 text-xs" style={{ left: `${Math.max(12, Math.min(88, dot.x))}%`, bottom: `calc(${dot.days * 10}% + 14px)` }}>HAL-{330 + on!}, {dot.days} days</span>}
      </div>
    </div>
  );
}

const COMMANDS: [IconSvgElement, string, string[]][] = [[PlusSignIcon, "Create an issue", ["C"]], [UserAdd01Icon, "Assign to", ["A"]], [Layers01Icon, "Add to a project", ["P"]], [SparklesIcon, "Hand to an agent", ["G"]], [Calendar03Icon, "Set a due date", ["D"]], [ViewIcon, "Open a view", ["V"]]];
function Commands() {
  const [q, setQ] = React.useState("");
  const found = COMMANDS.filter(([, label]) => label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5);
  return (
    <div className="h-60 rounded-xl border border-white/[.1] bg-[hsl(225_8%_11%)] text-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,.06)]">
      <label className="flex h-11 items-center gap-2.5 border-b border-white/[.08] px-4 text-muted-foreground"><HugeiconsIcon icon={Search01Icon} size={14} aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Try the command menu" placeholder="Type a command" className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground max-sm:text-base" /></label>
      <ul aria-live="polite" className="p-1.5">{found.map(([icon, label, keys], i) => <li key={label} className={cn("flex h-9 items-center gap-3 rounded-lg px-2.5", i === 0 && "bg-white/[.07]")}><HugeiconsIcon icon={icon} size={15} aria-hidden className="text-muted-foreground" />{label}<Kbd keys={keys} className="ml-auto" /></li>)}{!found.length && <li className="px-2.5 py-3 text-muted-foreground">No command matches.</li>}</ul>
    </div>
  );
}
const TOOLS: Brand[] = ["github", "slack", "figma", "sentry", "zendesk", "intercom", "notion", "cursor", "claude", "openai", "hubspot", "vercel"];

const NEWS = [{ date: "December 30", title: "Agents can ask questions", text: "An agent that is unsure now asks in the issue, and waits." }, { date: "December 18", title: "Triage rules", text: "Route requests to the right team by source, label or customer." }, { date: "December 4", title: "Time in status", text: "See where issues wait, for every team and every cycle." }, { date: "November 20", title: "Shared views", text: "Send a live view to a customer, without an account." }];

/** A dark landing page for an issue tracker: an issue that an agent takes to review in the hero, isometric drawings, triage with one key, a roadmap read by moving across it, a pull request, cycle times, plans. */
export function TrackerLanding({ signupHref, salesHref, className }: TrackerLandingProps) {
  const logo = <><svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="currentColor"><path d="M11 2v15H3C6 13 9.500 8 11 2zM13 5c4 3 7 7 8 12h-8zM3 19h18l-2.500 3h-13z" /></svg>Halyard</>;
  return (
    <DepthBand>
      <PlatformFrame className={cn("bg-transparent", className)}>
        <div className="[&_header]:border-white/[.08] [&_header]:bg-[hsl(225_8%_6%/.8)]">
          <PlatformNav logo={logo} signin="#" cta={{ label: "Start for free", href: signupHref }} items={[
            { label: "Product", links: [{ label: "Triage", href: "#triage", description: "Turn requests into decisions." }, { label: "Roadmap", href: "#roadmap", description: "Projects and dates in one view." }, { label: "Agents", href: "#agents", description: "Hand issues to AI." }, { label: "Insights", href: "#insights", description: "See how work moves." }] },
            { label: "Customers", href: "#customers" }, { label: "Changelog", href: "#changelog" }, { label: "Pricing", href: "#pricing" },
          ]} />
        </div>
        <section className="relative overflow-x-clip">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_100%_at_30%_0%,rgba(255,255,255,.09),transparent_70%)]" />
          <div className={cn(WRAP, "relative isolate pt-20 sm:pt-32")}>
            <h1 className="max-w-[15ch] text-balance font-display text-[44px] font-medium leading-[1.02] tracking-[-0.045em] sm:text-[76px]">Where product teams plan, build and ship</h1>
            <p className="mt-7 max-w-[50ch] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">Halyard brings issues, projects and AI agents into one fast workspace, so work keeps moving from the first request to the release.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3"><PlatformButton href={signupHref}>Start for free</PlatformButton><PlatformButton href={salesHref} className="border border-white/15 bg-white/[.06] text-foreground hover:bg-white/[.12]">Contact sales</PlatformButton></div>
            <HeroWindow />
          </div>
        </section>
        <section aria-label="Customers" className={cn(WRAP, "pb-28 pt-20 lg:pt-24")}><ul className="grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">{["Northwind", "Fernhill", "Halcyon", "Osprey", "Tidewater", "Meridian"].map((n) => <li key={n} className="flex items-center justify-center gap-2 font-display text-base font-medium tracking-[-0.02em] text-foreground/60"><CustomerMark name={n} />{n}</li>)}</ul></section>

        <Section><Statement text="Most trackers were built to report on work. Halyard is built for the people who do it: quick enough to keep open all day, and clear enough to run a company on." /><ul className="mt-20 grid md:grid-cols-3">{VALUES.map((v, i) => <Value key={v.title} index={i} />)}</ul></Section>
        <Section id="triage"><Heading title="Every request gets an answer" text="Messages from support, sales and monitoring arrive in one queue, with similar issues already found. Decide with a single key." link={{ label: "Explore Triage", href: "#" }} /><div className="mt-16"><Triage /></div></Section>
        <Section id="roadmap"><Heading title="A plan that stays true" text="Projects update from the issues inside them, so the roadmap always shows where things stand. Move across it to see any day." link={{ label: "Explore Roadmap", href: "#" }} /><div className="mt-16"><Roadmap /></div></Section>
        <Section id="agents"><Heading title="Delegate the work, keep the decision" text="Agents read the issue, write the change and run the tests. You review the result beside the reason for it." link={{ label: "Explore Agents", href: "#" }} /><div className="mt-16"><AgentScene /></div></Section>

        <Section id="insights">
          <Heading title="Know how your team works" text="Insights, shortcuts and integrations come with every workspace. There is nothing to set up." />
          <ul className="mt-16 grid gap-4 lg:grid-cols-5">
            {[{ title: "Cycle time", text: "From started to shipped, for every issue. Median down 41% since September.", wide: "lg:col-span-3", media: <CycleTime /> }, { title: "Command menu", text: "Every action is two keys away.", wide: "lg:col-span-2", media: <Commands /> }].map((c) => <li key={c.title} className={cn(PANEL, "min-w-0 p-6 sm:p-8", c.wide)}>{c.media}<h3 className="mt-8 text-[15px] font-medium">{c.title}</h3><p className="mt-1.5 text-sm text-muted-foreground">{c.text}</p></li>)}
            <li className={cn(PANEL, "grid items-center gap-8 p-6 sm:p-8 lg:col-span-5 lg:grid-cols-[1fr_2fr]")}><div><h3 className="text-[15px] font-medium">Integrations</h3><p className="mt-1.5 text-sm text-muted-foreground">Two-way sync with the tools you already use.</p></div><ul className="grid grid-cols-6 gap-y-6 lg:grid-cols-12">{TOOLS.map((b) => <li key={b} className="grid place-items-center text-foreground/75"><BrandLogo brand={b} mono className="size-5" /></li>)}</ul></li>
          </ul>
        </Section>

        <Section id="customers">
          <figure><blockquote className="max-w-[28ch] text-pretty font-display text-[28px] font-medium leading-[1.2] tracking-[-0.03em] sm:text-[44px]">&ldquo;We replaced three tools and a weekly status meeting. Everyone can see what is next, and why.&rdquo;</blockquote><figcaption className="mt-10 flex items-center gap-3 text-sm"><Avatar name="Chloe Martin" size="lg" /><span><span className="block font-medium">Chloe Martin</span><span className="block text-muted-foreground">Head of Product, Tidewater</span></span></figcaption></figure>
          <dl className="mt-20 grid gap-y-10 border-t border-white/[.08] pt-10 sm:grid-cols-3">{[["41%", "shorter cycle time in six months"], ["2.3x", "more requests answered each week"], ["99.99%", "uptime over the last year"]].map(([v, l]) => <div key={l} className="flex flex-col"><dt className="order-2 mt-2 text-sm text-muted-foreground">{l}</dt><dd className="font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl"><AnimatedCounter value={v} rollIn /></dd></div>)}</dl>
        </Section>
        <Section id="changelog"><h2 className="font-display text-2xl font-medium tracking-[-0.03em]">Changelog</h2><ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{NEWS.map((n, i) => <li key={n.title} className="border-t border-white/[.14] pt-5"><p className="flex items-center gap-2 text-[13px] text-muted-foreground"><span aria-hidden className={cn("size-1.5 rounded-full", i ? "bg-white/25" : "bg-foreground")} />{n.date}</p><h3 className="mt-4 text-[15px] font-medium">{n.title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.text}</p></li>)}</ol></Section>
        <Section id="pricing"><Heading title="Simple plans that grow with you" text="Start free with your whole team. Pay when you need more, and change plan at any time." />
          <div className={cn(PANEL, "mt-16 [&>ul]:border-t-0 [&_li.bg-muted]:bg-[hsl(225_8%_11%)]")}><PlatformPlans plans={[
            { id: "free", name: "Free", text: "For small teams and side projects.", price: "$0", per: "Unlimited members", features: ["2 teams", "250 active issues", "GitHub and Slack"], action: { label: "Start for free", href: signupHref } },
            { id: "business", name: "Business", text: "For companies that ship every week.", price: "$14", per: "per member, per month", best: true, features: ["Unlimited teams and issues", "Triage and insights", "Agents, billed by use"], action: { label: "Try it for 14 days", href: signupHref } },
            { id: "enterprise", name: "Enterprise", text: "For organizations with strict requirements.", price: "Custom", per: "Billed yearly", features: ["Everything in Business", "SAML and SCIM", "Audit log and data residency"], action: { label: "Contact sales", href: salesHref } },
          ]} /></div>
        </Section>
        <section className="relative overflow-hidden border-t border-white/[.08]"><div aria-hidden className="absolute inset-x-[15%] -bottom-40 h-72 rounded-[100%] bg-indigo-400/[.16] blur-[100px]" /><div className={cn(WRAP, "relative flex flex-col items-center py-32 text-center sm:py-44")}><h2 className="max-w-[14ch] text-balance font-display text-[42px] font-medium leading-[1.03] tracking-[-0.045em] sm:text-[72px]">Ship your next release with Halyard</h2><p className="mt-6 text-muted-foreground">Import your current tracker in a few minutes.</p><div className="mt-9 flex flex-wrap justify-center gap-3"><PlatformButton href={signupHref}>Start for free</PlatformButton><PlatformButton href={salesHref} className="bg-transparent text-foreground hover:bg-white/[.06]">Contact sales</PlatformButton></div></div></section>
        <div className="[&_footer>div]:border-x-0 sm:[&_footer>div>div:last-child]:mx-10 sm:[&_footer>div>div:last-child]:px-0"><PlatformFooter logo={logo} status="All systems operational" legal="© 2027 Halyard, Inc." columns={[{ label: "Product", links: [{ label: "Triage", href: "#triage" }, { label: "Roadmap", href: "#roadmap" }, { label: "Agents", href: "#agents" }, { label: "Insights", href: "#insights" }, { label: "Pricing", href: "#pricing" }] }, { label: "Resources", links: ["Documentation", "Import", "Templates", { label: "Changelog", href: "#changelog" }] }, { label: "Developers", links: ["API", "Webhooks", "SDK", "Status"] }, { label: "Company", links: ["About", { label: "Customers", href: "#customers" }, "Careers", "Contact"] }, { label: "Trust", links: ["Security", "Compliance", "Subprocessors", "Accessibility"] }]} /></div>
      </PlatformFrame>
    </DepthBand>
  );
}
