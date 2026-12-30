"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight02Icon, DatabaseIcon, ShieldUserIcon, ZapIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { AnimatedList } from "@/components/lambda/animated-list";
import { Avatar } from "@/components/lambda/avatar";
import { BorderBeam } from "@/components/lambda/border-beam";
import { BrandLogo, type Brand } from "@/components/lambda/brand-logo";
import { Button } from "@/components/lambda/button";
import { ConnectionBeam } from "@/components/lambda/connection-beam";
import { ConnectionString } from "@/components/lambda/connection-string";
import { DotField } from "@/components/lambda/dot-field";
import { DownloadButton } from "@/components/lambda/download-button";
import { ExpandingPanels } from "@/components/lambda/expanding-panels";
import { FlipCard } from "@/components/lambda/flip-card";
import { GradientMesh } from "@/components/lambda/gradient-mesh";
import { LikeButton } from "@/components/lambda/like-button";
import { LogoOrbit } from "@/components/lambda/logo-orbit";
import { MagneticButton } from "@/components/lambda/magnetic-button";
import { ScrollStack } from "@/components/lambda/scroll-stack";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { SendButton } from "@/components/lambda/send-button";
import { SpotlightCard } from "@/components/lambda/spotlight-card";
import { StreamText } from "@/components/lambda/stream-text";
import { TextMarker } from "@/components/lambda/text-marker";
import { TextScramble } from "@/components/lambda/text-scramble";
import { ThinkingIndicator } from "@/components/lambda/thinking-indicator";
import { TiltCard } from "@/components/lambda/tilt-card";
import { toast } from "@/components/lambda/toast";
import { Typewriter } from "@/components/lambda/typewriter";
import { WordRotate } from "@/components/lambda/word-rotate";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { State, wait } from "./demo-kit";
import { Landscape } from "./scenes";

const icon = (i: typeof Add01Icon) => <HugeiconsIcon icon={i} aria-hidden />;
const brand = (b: Brand) => ({ id: b, label: b[0].toUpperCase() + b.slice(1), icon: <BrandLogo brand={b} /> });
const big = "font-display text-3xl tracking-display text-foreground sm:text-4xl";

/** Counts while the preview is on screen. */
function useBeat(ms: number, max = Infinity) {
  const [n, set] = useState(0);
  useEffect(() => { if (n >= max) return; const t = setTimeout(() => set(n + 1), ms); return () => clearTimeout(t); }, [n, ms, max]);
  return [n, set] as const;
}
const Again = ({ onClick }: { onClick: () => void }) => <Button size="sm" variant="ghost" onClick={onClick}>Play again</Button>;

const ANSWER = "Most of the delay comes from one query. It reads the whole orders table, then keeps 20 rows. An index on customer and date lets the database go straight to those rows, so the page should open in about 40 ms instead of 900.";

function Stream() {
  const [n, set] = useState(0);
  useEffect(() => { if (n >= ANSWER.length) return; const t = setTimeout(() => set(n + 26), 170); return () => clearTimeout(t); }, [n]);
  return <div className="grid w-full max-w-lg gap-4"><StreamText text={ANSWER.slice(0, n)} streaming={n < ANSWER.length} className="min-h-[196px] sm:min-h-[140px]" /><div><Again onClick={() => set(0)} /></div></div>;
}

function Thinking() {
  const [n] = useBeat(400);
  return <State of={true}>{(on, set) => <div className="grid w-full max-w-sm gap-5"><ThinkingIndicator active={on} tokens={1240 + (on ? n * 37 : 0)} onStop={() => set(false)} /><div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => set(!on)}>{on ? "Finish" : "Start again"}</Button></div></div>}</State>;
}

function Beams() {
  const box = useRef<HTMLDivElement>(null), hub = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), c = useRef<HTMLDivElement>(null), d = useRef<HTMLDivElement>(null), e = useRef<HTMLDivElement>(null);
  const node = "relative z-10 grid size-12 place-items-center rounded-xl border border-border bg-background text-foreground [&>svg]:size-5";
  return (
    <div ref={box} className="relative flex h-64 w-full max-w-md items-center justify-between">
      {[[a, 60, "#635bff"], [b, 0, "#d97757"], [c, -60, "#36a3eb"]].map(([r, , color], i) => <ConnectionBeam key={i} container={box} from={r as typeof a} to={hub} color={color as string} delay={i * 0.5} />)}
      {[d, e].map((r, i) => <ConnectionBeam key={i} container={box} from={hub} to={r} delay={1.2 + i * 0.5} />)}
      <div className="flex h-full flex-col justify-between"><div ref={a} className={node}><BrandLogo brand="stripe" /></div><div ref={b} className={node}><BrandLogo brand="claude" /></div><div ref={c} className={node}><BrandLogo brand="slack" /></div></div>
      <div ref={hub} className="relative z-10 grid size-16 place-items-center rounded-2xl border border-border bg-background"><LogoMark className="size-8" /></div>
      <div className="flex h-full flex-col justify-around"><div ref={d} className={node}><BrandLogo brand="supabase" /></div><div ref={e} className={node}><BrandLogo brand="notion" /></div></div>
    </div>
  );
}
const FEED: [string, string, string][] = [["Nora Blum", "moved to the Team plan", "$49"], ["Kenji Mori", "added 4 seats", "$36"], ["Lucia Ferri", "started a trial", "$0"], ["Omar Haddad", "renewed for a year", "$468"], ["Priya Nair", "moved to the Scale plan", "$199"], ["Jonas Weber", "bought 5,000 credits", "$20"]];

const PALETTES = { Silk: undefined, Lagoon: ["#0f2b46", "#1f7a8c", "#7bdcb5", "#e8fff3"], Ember: ["#1d1022", "#7b1e3a", "#e4572e", "#ffc857"], Paper: ["#f7f1e6", "#e8d8c3", "#c9d6cf", "#f3e3df"] };

const DEMOS: Record<string, ComponentType> = {
  "magnetic-button": () => <MagneticButton onClick={() => toast({ title: "Your workspace is ready", tone: "success" })}>Start for free {icon(ArrowRight02Icon)}</MagneticButton>,
  "send-button": () => <State of={"idle" as "idle" | "busy" | "done"}>{(state, set) => <SendButton state={state} onSend={async () => { set("busy"); await wait(2200); set((s) => (s === "busy" ? "done" : s)); await wait(1200); set("idle"); }} onStop={() => set("idle")} />}</State>,
  "download-button": () => <DownloadButton label="Download the report" doneLabel="Saved to your files" download={async (on) => { for (let i = 0; i <= 100; i += 4) { on(i); await wait(70); } }} />,
  "like-button": () => <div className="flex gap-3"><LikeButton count={1284} /><LikeButton count={312} defaultLiked label="Save" color="#7c78e0" /></div>,
  "border-beam": () => <div className="relative w-full max-w-xs rounded-xl border border-border bg-background p-5 text-[13px] text-foreground"><BorderBeam colors={["transparent", "#d97757"]} /><BorderBeam colors={["transparent", "#7c78e0"]} offset={3} /><p className="font-medium">Reading 214 files</p><p className="mt-1 text-muted-foreground">The light turns while the agent works, and leaves when it is done.</p></div>,
  "spotlight-card": () => <div data-spotlight className="grid w-full max-w-xl gap-3 sm:grid-cols-3">{([[DatabaseIcon, "Database", "Backups each hour"], [ShieldUserIcon, "Auth", "Passkeys and SSO"], [ZapIcon, "Functions", "Runs in 18 regions"]] as const).map(([i, title, text]) => <SpotlightCard key={title} color="#3ecf8e"><div className="p-4 text-[13px]"><HugeiconsIcon icon={i} aria-hidden className="size-5" /><p className="mt-8 font-medium">{title}</p><p className="text-muted-foreground">{text}</p></div></SpotlightCard>)}</div>,
  "tilt-card": () => <TiltCard className="w-72"><div className="h-44 [&>svg]:size-full"><Landscape name="noon" /></div><div className="p-4 text-[13px]"><p className="font-medium">Three days by the lake</p><p className="text-muted-foreground">A cabin for two, from $140 a night</p></div></TiltCard>,
  "flip-card": () => <FlipCard label="Show the answer" front={<div className="flex h-full flex-col justify-between p-5"><span className="text-muted-foreground">Card 4 of 20</span><p className="font-display text-2xl tracking-display">What does an index speed up?</p><span /></div>} back={<div className="flex h-full flex-col justify-end p-5"><p className="text-base">Reading rows by a column, without going through the whole table. Writes get a little slower.</p></div>} />,
  "connection-beam": Beams,
  "dot-field": () => <DotField className="flex h-72 w-full max-w-xl items-center justify-center rounded-xl border border-border bg-background"><p className="font-display text-2xl tracking-display">Move over the dots, then click</p></DotField>,
  "thinking-indicator": Thinking,
  "stream-text": Stream,
  "connection-string": () => <ConnectionString password="n0rthw1nd-9fKx2" modes={[{ id: "direct", label: "Direct", value: "postgresql://app:{password}@db.northwind.co:5432/shop", note: "One connection per client. For servers that stay on." }, { id: "pool", label: "Pooled", value: "postgresql://app.shop:{password}@pool.northwind.co:6543/shop?pgbouncer=true", note: "Shares connections. For functions that start and stop." }]} />,
  "text-scramble": () => <State of={0}>{(n, set) => <button type="button" onClick={() => set(n + 1)} className={`rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/40 ${big} !tracking-tight`}><TextScramble playIn text={["Access granted", "18 regions online", "Build 8f2c1d4"][n % 3]} /></button>}</State>,
  "gradient-mesh": () => <State of="Silk">{(name, set) => <div className="grid w-full max-w-xl justify-items-center gap-4"><GradientMesh colors={PALETTES[name as "Silk"]} slant={5} className="h-72 w-full rounded-xl" /><SegmentedControl aria-label="Colors" value={name} onValueChange={set} options={Object.keys(PALETTES).map((v) => ({ value: v, label: v }))} /></div>}</State>,
  typewriter: () => <p className={`${big} min-h-[2.4em] max-w-xl text-center`}>Ask it to <Typewriter accent="#d97757" phrases={["fix a failing test", "explain this file", "write the migration", "review your branch"]} /></p>,
  "text-marker": () => <p className={`${big} max-w-xl text-center !leading-[1.45]`}>Ship <TextMarker>in an afternoon</TextMarker>, not <TextMarker look="strike" color="#e5484d" delay={0.6}>in a quarter</TextMarker>, with a team of <TextMarker look="circle" color="#7c78e0" delay={1.1}>one</TextMarker> and <TextMarker look="underline" color="#3ecf8e" delay={1.8}>no meetings</TextMarker>.</p>,
  "word-rotate": () => <p className={`${big} text-center`}>Made for <WordRotate words={["designers", "founders", "small teams", "students"]} className="text-[#d97757]" /> in a hurry</p>,
  "animated-list": () => <AnimatedList className="max-w-sm">{FEED.map(([name, text, amount]) => <div key={name} className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-[13px] text-foreground"><Avatar name={name} /><p className="min-w-0 flex-1 truncate"><span className="font-medium">{name}</span> <span className="block truncate text-muted-foreground">{text}</span></p><span className="tabular-nums"><AnimatedCounter value={amount} /></span></div>)}</AnimatedList>,
  "expanding-panels": () => <ExpandingPanels className="max-w-3xl" panels={[{ id: "a", title: "The lake at noon", text: "Water you can drink, and a boat for four.", media: <Landscape name="noon" /> }, { id: "b", title: "Hills at first light", text: "An easy walk, two hours there and back.", media: <Landscape name="dawn" /> }, { id: "c", title: "The old forest", text: "Bring a map. The phone stops working.", media: <Landscape name="forest" /> }, { id: "d", title: "After the sun", text: "The best hour, if you have a warm coat.", media: <Landscape name="dusk" /> }]} />,
  "scroll-stack": () => <ScrollStack height={420} className="max-w-xl">{([["Connect your data", "Pick a database. We read its shape, not its rows.", "#dcefe4", "#0a9c88"], ["Ask in your words", "Write a question. See the query before it runs.", "#e3e2fb", "#0a9c88"], ["Share the answer", "Send a link that stays up to date by itself.", "#fbe3d6", "#0a9c88"], ["Go back in time", "Every version is kept. One click to return.", "#dbeaf7", "#0a9c88"]] as const).map(([title, text, bg, ink], i) => <div key={title} className="flex h-64 flex-col justify-between p-7" style={{ background: bg, color: ink }}><span className="text-[13px] opacity-70">Step {i + 1}</span><div><p className="font-display text-3xl tracking-display">{title}</p><p className="mt-1 text-[15px]">{text}</p></div></div>)}</ScrollStack>,
  "logo-orbit": () => <LogoOrbit rings={[[brand("slack"), brand("notion"), brand("github")], [brand("figma"), brand("stripe"), brand("linear"), brand("supabase"), brand("claude")]]} size={400}><LogoMark className="size-10" /></LogoOrbit>,
};

export default function MotionDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
