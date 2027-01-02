"use client";

import * as React from "react";
import * as Slider from "@radix-ui/react-slider";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp01Icon, NextIcon, PauseIcon, PlayIcon, PreviousIcon, VolumeHighIcon, VolumeMute02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { FloatingNavbar } from "@/components/lambda/floating-navbar";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { SONGS, Sound } from "@/components/lambda/song-sound";
import { cn } from "@/lib/utils";

export interface MusicLandingProps { signupHref: string; plansHref?: string; className?: string }

const BRASS = "#ffd23f";
/** Dark in both themes. The theme colors are read again here, so the navbar is dark too. */
const DARK = "dark [--color-background:#121212] [--color-foreground:theme(colors.foreground)] [--color-border:theme(colors.border)] [--color-muted-foreground:theme(colors.muted.foreground)]";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black";
const FRAME = "mx-auto w-full max-w-[1200px] px-5 sm:px-10";
const LIFT = "shadow-[inset_0_1px_0_rgba(255,255,255,.1),0_30px_60px_-24px_rgba(0,0,0,.75)]";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* One player for the whole page */

const SoundContext = React.createContext<Sound | null>(null);
const useSound = () => { const sound = React.useContext(SoundContext)!; return { sound, ...React.useSyncExternalStore(sound.subscribe, sound.getState, sound.getState) }; };
/** In steps of a quarter of a second, so what shows the time renders four times a second. */
const usePosition = () => { const { sound } = useSound(); const read = () => Math.floor(sound.getPosition() * 4) / 4; return React.useSyncExternalStore(sound.subscribe, read, () => 0); };

function PlayButton({ track, size = "size-12", className }: { track?: number; size?: string; className?: string }) {
  const { sound, track: now, playing } = useSound();
  const on = playing && (track === undefined || track === now);
  return <button type="button" aria-label={on ? "Pause" : `Play ${SONGS[track ?? now].title}`} onClick={() => sound.toggle(track)} className={cn("grid shrink-0 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95 motion-reduce:transform-none", ring, size, className)}><HugeiconsIcon icon={on ? PauseIcon : PlayIcon} size={20} aria-hidden className="[&_path]:fill-current" /></button>;
}
// eslint-disable-next-line @next/next/no-img-element
const Cover = ({ track, className }: { track: number; className?: string }) => <img src={SONGS[track].cover} alt="" className={cn("shrink-0 rounded object-cover", className)} />;
const Cta = ({ quiet, className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { quiet?: boolean }) => <a {...props} className={cn("inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full px-7 text-[15px] font-semibold transition hover:scale-[1.03] active:scale-[0.98] motion-reduce:transform-none", quiet ? "border border-white/35 text-white hover:border-white" : "bg-white text-black", ring, className)} />;

/** Four bars that move with the music. */
function Levels({ className }: { className?: string }) {
  const { playing } = useSound(), reduced = useReducedMotion();
  return <span aria-hidden className={cn("flex h-3.5 items-end gap-[2px]", className)}>{[0.6, 1, 0.7, 0.9].map((top, i) => <motion.span key={i} className="h-full w-[3px] origin-bottom bg-current" initial={false} animate={{ scaleY: playing && !reduced ? [0.25, top, 0.45, top * 0.8, 0.25] : 0.3 }} transition={playing && !reduced ? { duration: 0.8 + i * 0.15, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }} />)}</span>;
}

/* The mark: strings across the sound hole of a guitar, which is also an O */

const TILT = 24, TURN = (TILT * Math.PI) / 180;
/** From the lowest string to the highest: its place, half its length and its width. */
const STRINGS = [0.46, 0.39, 0.32, 0.26, 0.21].map((width, i) => { const x = 6.4 + i * 2.8; return { x, half: Math.sqrt(10.4 ** 2 - (x - 12) ** 2), width }; });
const rest = ({ x, half }: { x: number; half: number }) => `M${x.toFixed(2)} ${(12 - half).toFixed(3)}V${(12 + half).toFixed(3)}`;

const Mark = ({ className }: { className?: string }) => <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" className={className}><circle cx="12" cy="12" r="10.2" strokeWidth="3" /><path d="M8.400 3v18M12 2v20M15.600 3v18" strokeWidth="1.400" transform={`rotate(${TILT} 12 12)`} /></svg>;

/** The mark, very large: a brass ring around the sound hole. Its strings shake with the music, and ring when the pointer crosses them. */
function Strings({ className }: { className?: string }) {
  const { sound, track } = useSound(), id = React.useId();
  const box = React.useRef<SVGSVGElement>(null), lines = React.useRef<(SVGPathElement | null)[]>([]);
  const pull = React.useRef(STRINGS.map(() => ({ force: 0, from: 0.5, since: 0 })));
  const last = React.useRef<number | null>(null);
  const seen = useInView(box), reduced = useReducedMotion();

  React.useEffect(() => {
    if (!seen || reduced) return;
    let frame = 0; const loud = [0, 0, 0, 0, 0];
    const draw = (now: number) => {
      const t = now / 1000, heard = sound.levels();
      STRINGS.forEach(({ x, half }, i) => {
        // The low notes shake the thick strings, the high ones the thin strings
        loud[i] += (heard[Math.floor(i / 2)] - loud[i]) * 0.22;
        const p = pull.current[i], age = t - p.since, left = p.force * Math.exp(-age * 2.1), beat = loud[i] * 0.9;
        let d = "";
        for (let k = 0; k <= 32; k++) {
          const s = k / 32;
          let move = beat * (Math.sin(Math.PI * s * 2) * Math.sin(t * (8 + i)) * 0.7 + Math.sin(Math.PI * s * 3) * Math.sin(t * (13 + i * 2)) * 0.45);
          if (left > 0.004) for (let m = 1; m < 5; m++) move += (left * Math.sin(m * Math.PI * p.from) * Math.sin(m * Math.PI * s) * Math.cos(m * age * 26)) / m ** 1.5;
          d += `${k ? "L" : "M"}${(x + Math.max(-1.1, Math.min(1.1, move))).toFixed(3)} ${(12 - half + 2 * half * s).toFixed(3)}`;
        }
        lines.current[i]?.setAttribute("d", d);
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [seen, reduced, sound]);

  const move = (e: React.PointerEvent, tap?: boolean) => {
    const r = box.current!.getBoundingClientRect(), dx = ((e.clientX - r.left) / r.width) * 24 - 12, dy = ((e.clientY - r.top) / r.height) * 24 - 12, was = last.current;
    // The strings lean, so the pointer is turned back to where they are straight
    const x = 12 + dx * Math.cos(TURN) + dy * Math.sin(TURN), y = 12 - dx * Math.sin(TURN) + dy * Math.cos(TURN);
    STRINGS.forEach((line, i) => {
      const s = (y - 12 + line.half) / (2 * line.half);
      if (s < 0.02 || s > 0.98) return;
      if (tap ? Math.abs(x - line.x) < 1.2 : was !== null && (was - line.x) * (x - line.x) < 0) { pull.current[i] = { force: tap ? 0.8 : Math.min(0.9, 0.35 + Math.abs(x - was!) * 0.5), from: s, since: performance.now() / 1000 }; sound.pluck(i % 4); }
    });
    last.current = x;
  };
  return (
    <svg ref={box} viewBox="0 0 24 24" role="img" aria-label="The Ostina logo. Its five strings move with the music." onPointerMove={(e) => move(e)} onPointerDown={(e) => move(e, true)} onPointerLeave={() => { last.current = null; }} className={cn("pointer-events-none overflow-visible [&>*]:pointer-events-auto", className)}>
      <defs>
        <linearGradient id={`${id}ring`} x1=".15" y1="0" x2=".8" y2="1"><stop stopColor="#fff1b8" /><stop offset=".22" stopColor={BRASS} /><stop offset=".5" stopColor="#c9820f" /><stop offset=".72" stopColor="#f2b52c" /><stop offset="1" stopColor="#7a4500" /></linearGradient>
        <linearGradient id={`${id}lip`} x1=".15" y1="0" x2=".8" y2="1"><stop stopColor="#6e3d00" /><stop offset=".5" stopColor="#a56a10" /><stop offset="1" stopColor="#ffe9a3" /></linearGradient>
        <linearGradient id={`${id}side`} x1="0" x2="1"><stop stopColor="#8a5200" /><stop offset=".35" stopColor="#d8951a" /><stop offset="1" stopColor="#3d2200" /></linearGradient>
        <radialGradient id={`${id}hole`} cx=".5" cy=".62" r=".6"><stop stopColor={SONGS[track].tint} /><stop offset=".55" stopColor="#15110f" stopOpacity=".92" /><stop offset="1" stopColor="#050404" /></radialGradient>
        {STRINGS.map((s, i) => <path key={i} id={`${id}line${i}`} ref={(el) => { lines.current[i] = el; }} d={rest(s)} />)}
      </defs>
      <path d="M0 12a12 12 0 0 1 24 0v.9a12 12 0 0 1-24 0z" fill={`url(#${id}side)`} />
      <circle cx="12" cy="12" r="12" fill={`url(#${id}ring)`} />
      <g fill="none" stroke="#5c3300" strokeOpacity=".5" strokeWidth=".09"><circle cx="12" cy="12" r="11.35" /><circle cx="12" cy="12" r="9.55" /><circle cx="12" cy="12" r="9.25" /></g>
      <circle cx="12" cy="12" r="8.75" fill="#0b0908" stroke={`url(#${id}lip)`} strokeWidth=".3" /><circle cx="12" cy="12" r="8.6" fill={`url(#${id}hole)`} />
      <g transform={`rotate(${TILT} 12 12)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {STRINGS.map((s, i) => <g key={i}>
          <use href={`#${id}line${i}`} x=".3" y=".1" stroke="#000" strokeOpacity=".35" strokeWidth={s.width} /><use href={`#${id}line${i}`} stroke="#b9a37a" strokeWidth={s.width} /><use href={`#${id}line${i}`} x={-s.width * 0.18} stroke="#fff8e2" strokeWidth={s.width * 0.42} />
          {[-1, 1].map((end) => <g key={end} transform={`translate(${s.x} ${(12 + end * s.half).toFixed(3)})`}><circle r=".46" cx=".08" cy=".1" fill="#000" fillOpacity=".4" /><circle r=".42" fill="#fff3cf" /><circle r=".3" cx=".05" cy=".06" fill="#c08a2a" /></g>)}
        </g>)}
      </g>
    </svg>
  );
}

/** The song before or after this one. A click plays it. */
function Sleeve({ by, className }: { by: number; className?: string }) {
  const { sound, track } = useSound(), to = (track + by + SONGS.length) % SONGS.length;
  return <button type="button" aria-label={`Play ${SONGS[to].title}`} onClick={() => sound.toggle(to)} className={cn("absolute aspect-square overflow-hidden rounded-lg shadow-[0_30px_50px_-12px_rgba(0,0,0,.7)] transition-transform duration-300 hover:scale-[1.04] motion-reduce:transition-none", ring, className)}><Cover track={to} className="size-full rounded-none" /><span aria-hidden className="absolute inset-0 rounded-lg bg-[linear-gradient(135deg,rgba(255,255,255,.28),transparent_45%)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)]" /></button>;
}

/** Records side by side. The one that is chosen opens, the others show their edge. */
function Shelf() {
  const { sound, track } = useSound();
  return (
    <ul className="mt-14 flex h-[200px] gap-1.5 sm:h-[300px] lg:h-[460px] sm:gap-3">{SONGS.map((s, i) => { const open = i === track; return (
      <li key={s.id} style={{ flexGrow: open ? 4 : 1 }} className="min-w-0 basis-0 transition-[flex-grow] duration-500 [transition-timing-function:cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none">
        <button type="button" aria-pressed={open} aria-label={`Choose ${s.title} by ${s.artist}`} onClick={() => sound.choose(i)} className={cn("group relative block size-full overflow-hidden rounded-lg shadow-[0_40px_60px_-24px_rgba(0,0,0,.85)] sm:rounded-2xl", ring)}>
          <Cover track={i} className={cn("size-full rounded-none transition duration-500", !open && "opacity-60 group-hover:opacity-100")} />
          <span aria-hidden className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(100deg,rgba(255,255,255,.3),transparent_22%,transparent_70%,rgba(0,0,0,.3))] shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)]" />
        </button>
      </li>); })}</ul>
  );
}

function NowCard({ className }: { className?: string }) {
  const { sound, track } = useSound(), at = usePosition(), song = SONGS[track];
  return (
    <div className={cn("rounded-2xl border border-white/15 bg-[linear-gradient(#323232,#1a1a1a)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_40px_60px_-18px_rgba(0,0,0,.85)]", className)}>
      <div className="flex items-center gap-3.5">
        <Cover track={track} className="size-16" />
        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{song.title}</p><p className="mt-0.5 truncate text-[13px] text-white/65">{song.artist}</p></div>
        <PlayButton />
      </div>
      <Seek at={at} length={song.length} onSeek={(s) => sound.seek(s)} className="mt-3.5" />
      <p className="mt-1 flex justify-between text-[11px] tabular-nums text-white/60"><span>{clock(at)}</span><span>{clock(song.length)}</span></p>
    </div>
  );
}
function Seek({ at, length, onSeek, className }: { at: number; length: number; onSeek: (s: number) => void; className?: string }) {
  return (
    <Slider.Root value={[at]} max={length} step={1} onValueChange={([v]) => onSeek(v)} className={cn("group relative flex h-3 touch-none select-none items-center", className)}>
      <Slider.Track className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/25"><Slider.Range className="absolute h-full bg-white" /></Slider.Track>
      <Slider.Thumb aria-label="Position in the song" aria-valuetext={clock(at)} className={cn("block size-3 rounded-full bg-white opacity-0 focus-visible:opacity-100 group-hover:opacity-100", ring)} />
    </Slider.Root>
  );
}

/** Stays at the bottom of the window once something has played. */
function PlayerBar({ device, hidden }: { device: string; hidden: boolean }) {
  const { sound, track, playing, muted, started } = useSound(), at = usePosition(), reduced = useReducedMotion(), song = SONGS[track];
  const side = cn("grid size-9 place-items-center rounded-full text-white/70 hover:text-white", ring);
  return (
    <div className="pointer-events-none sticky bottom-0 z-30 h-0">
      <AnimatePresence>{started && !hidden && (
        <motion.section aria-label="Player" initial={{ y: reduced ? 0 : 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduced ? 0 : 90, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="pointer-events-auto absolute inset-x-3 bottom-3 mx-auto max-w-[640px] overflow-hidden rounded-xl bg-[#1b1b1b]">
          <div aria-hidden className="absolute inset-0 opacity-70 transition-colors duration-700" style={{ backgroundColor: song.tint }} />
          <div className="relative flex items-center gap-3 p-2.5 pr-3">
            <Cover track={track} className="size-11" />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{song.title}</p><p className="truncate text-xs text-white/80">{song.artist}, on {device}</p></div>
            <button type="button" aria-label="Previous song" onClick={() => sound.choose(track - 1)} className={cn(side, "max-sm:hidden")}><HugeiconsIcon icon={PreviousIcon} size={18} aria-hidden /></button>
            <button type="button" aria-label={playing ? "Pause the player" : "Resume the player"} onClick={() => sound.toggle()} className={cn("grid size-10 place-items-center rounded-full bg-white text-black transition-transform active:scale-95", ring)}><HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={17} aria-hidden className="[&_path]:fill-current" /></button>
            <button type="button" aria-label="Next song" onClick={() => sound.choose(track + 1)} className={side}><HugeiconsIcon icon={NextIcon} size={18} aria-hidden /></button>
            <button type="button" aria-label="Mute" aria-pressed={muted} onClick={() => sound.mute(!muted)} className={side}><HugeiconsIcon icon={muted ? VolumeMute02Icon : VolumeHighIcon} size={18} aria-hidden /></button>
          </div>
          <span aria-hidden className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-white" style={{ transform: `scaleX(${at / song.length})` }} />
        </motion.section>
      )}</AnimatePresence>
    </div>
  );
}

const Title = ({ children, text, className }: { children: string; text?: string; className?: string }) => <div className={className}><h2 className="max-w-[17ch] text-balance font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[64px]">{children}</h2>{text && <p className="mt-5 max-w-[46ch] text-pretty text-base leading-relaxed text-white/70 sm:text-lg">{text}</p>}</div>;
/** A panel in one strong color, lit from above. */
const Panel = ({ color, children, className, label }: { color: string; children: React.ReactNode; className?: string; label?: string }) => <section aria-label={label} style={{ backgroundColor: color }} className={cn("relative isolate overflow-hidden rounded-2xl transition-colors duration-700 before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(90%_80%_at_20%_0%,rgba(255,255,255,.2),transparent_60%),linear-gradient(transparent_50%,rgba(0,0,0,.28))]", className)}>{children}</section>;
const PanelTitle = ({ title, text }: { title: string; text: string }) => <div><h3 className="max-w-[16ch] text-balance font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[38px]">{title}</h3><p className="mt-3 max-w-[40ch] text-pretty text-[15px] leading-relaxed text-white/85">{text}</p></div>;

/* Lyrics: the song on a large screen */

const LINE = 5;
function Lyrics() {
  const { sound, track } = useSound(), at = usePosition(), { lyrics, tint, title, artist } = SONGS[track];
  const round = lyrics.length * LINE, turn = Math.floor(at / round) * round, now = Math.floor((at - turn) / LINE);
  return (
    <Panel color={tint} label="Lyrics" className="grid gap-10 p-6 sm:p-12 lg:grid-cols-[1fr_300px]">
      <ol className="grid gap-1">{lyrics.map((line, i) => <li key={`${track}${i}`}><button type="button" aria-current={i === now ? "true" : undefined} onClick={() => { sound.seek(turn + i * LINE); if (!sound.getState().playing) sound.play(); }} className={cn("rounded py-0.5 text-left font-display text-2xl font-semibold leading-tight tracking-[-0.035em] transition-colors duration-300 hover:text-white sm:text-[40px]", ring, i === now ? "text-white" : i < now ? "text-white/70" : "text-black/75")}>{line}</button></li>)}</ol>
      <div className="flex items-end gap-4 lg:flex-col lg:items-stretch lg:justify-between">
        <Cover track={track} className="w-24 rounded-lg shadow-[0_24px_44px_-16px_rgba(0,0,0,.6)] lg:w-full" />
        <div className="flex min-w-0 flex-1 items-center gap-4 lg:flex-none"><div className="min-w-0 flex-1"><p className="truncate font-semibold">{title}</p><p className="truncate text-sm text-white/80">{artist}</p></div><PlayButton /></div>
      </div>
    </Panel>
  );
}

/* Hourly mix: a playlist that changes with the hour */

const DAY = [
  { until: 5, name: "slow electronic late night", color: "#1d1f5e", songs: [2, 0, 3] }, { until: 9, name: "soft acoustic sunrise", color: "#a3513f", songs: [3, 0, 5] },
  { until: 12, name: "deep focus mid-morning", color: "#1b6a70", songs: [0, 3, 1] }, { until: 16, name: "sunny soul afternoon", color: "#a55a0b", songs: [1, 5, 0] },
  { until: 20, name: "kitchen dance evening", color: "#a32a63", songs: [5, 1, 4] }, { until: 24, name: "city lights after dark", color: "#4a2a9c", songs: [2, 4, 5] },
];
function HourlyMix() {
  const [hour, setHour] = React.useState(18), reduced = useReducedMotion();
  const part = DAY.find((d) => hour < d.until)!, night = hour < 6 || hour >= 20;
  // The sun crosses from 6 to 20, the moon the rest of the time
  const way = night ? ((hour + 4) % 24) / 10 : (hour - 6) / 14, x = Math.round(12 + way * 76), y = Math.round(24 - Math.sin(Math.PI * way) * 104);
  const label = `${hour % 12 || 12}:00 ${hour < 12 ? "AM" : "PM"}`;
  return (
    <Panel color={part.color} label="Hourly mix" className="grid lg:min-h-[520px] lg:grid-cols-2">
      <div className="flex flex-col justify-between gap-12 p-6 sm:p-12"><PanelTitle title="A playlist that keeps up with your day" text="Your hourly mix changes from morning to night. Move the hour to see what it becomes." />
        <div><p className="font-display text-4xl font-semibold tabular-nums tracking-[-0.04em]">{label}</p>
          <Slider.Root value={[hour]} max={23} step={1} onValueChange={([v]) => setHour(v)} className="relative mt-4 flex h-8 max-w-sm touch-none select-none items-center"><Slider.Track className="relative h-1.5 flex-1 rounded-full bg-white/30"><Slider.Range className="absolute h-full rounded-full bg-white" /></Slider.Track><Slider.Thumb aria-label="Hour of the day" aria-valuetext={`${label}, ${part.name}`} className={cn("block size-5 rounded-full bg-white shadow-md", ring)} /></Slider.Root></div>
      </div>
      <div className="relative flex items-end px-6 pb-6 pt-24 sm:px-12 sm:pb-12 lg:pt-36">
        <div className="relative w-full">
        {/* The card is the horizon: the sun and the moon rise from behind it */}
        <motion.span aria-hidden initial={false} animate={{ left: `${x}%`, y, backgroundColor: night ? "#dfe3ff" : "#ffcf70" }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18 }} className="absolute -top-2 -ml-12 size-24 rounded-full shadow-[0_0_110px_30px_rgba(255,220,160,.35)]" />
        <div className={cn("relative w-full rounded-xl bg-[#161616] p-5", LIFT)}>
          <div className="flex items-center gap-4"><div className="min-w-0 flex-1"><p className="text-[13px] text-white/65">Hourly mix</p><AnimatePresence mode="wait" initial={false}><motion.p key={part.name} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-1 min-h-[2.2em] text-balance font-display text-2xl font-semibold leading-[1.1] tracking-[-0.03em]">{part.name}</motion.p></AnimatePresence></div><PlayButton track={part.songs[0]} /></div>
          <SongList songs={part.songs} className="mt-4" />
        </div>
        </div>
      </div>
    </Panel>
  );
}
function SongList({ songs, className }: { songs: number[]; className?: string }) {
  const { sound, track, playing } = useSound();
  return <ul className={cn("-mx-2", className)}>{songs.map((i) => <li key={i}><button type="button" aria-label={`${playing && track === i ? "Pause" : "Play"} ${SONGS[i].title} by ${SONGS[i].artist}`} onClick={() => sound.toggle(i)} className={cn("flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-white/10", ring)}><Cover track={i} className="size-11" /><span className="min-w-0 flex-1"><span className={cn("block truncate text-[15px]", track === i && playing && "text-[#ffd23f]")}>{SONGS[i].title}</span><span className="block truncate text-[13px] text-white/65">{SONGS[i].artist}</span></span>{track === i && playing ? <Levels className="text-[#ffd23f]" /> : <span className="text-[13px] tabular-nums text-white/60">{clock(SONGS[i].length)}</span>}</button></li>)}</ul>;
}

/* Listening with others */

const FRIENDS = ["Amina Diallo", "Kenji Mori", "Zoe Adams", "Marco Costa"];
function Session() {
  const [votes, setVotes] = React.useState([{ song: 1, by: FRIENDS[0], n: 4 }, { song: 4, by: FRIENDS[1], n: 3 }, { song: 5, by: FRIENDS[2], n: 2 }, { song: 3, by: FRIENDS[3], n: 1 }]);
  const [mine, setMine] = React.useState<number[]>([]), reduced = useReducedMotion();
  const vote = (song: number) => { const add = !mine.includes(song); setMine(add ? [...mine, song] : mine.filter((s) => s !== song)); setVotes(votes.map((v) => (v.song === song ? { ...v, n: v.n + (add ? 2 : -2) } : v)).sort((a, b) => b.n - a.n)); };
  return (
    <Panel color="#6b2f9c" label="Session" className="flex flex-col gap-10 p-6 sm:p-10 lg:col-span-3">
      <div className="flex flex-wrap items-start justify-between gap-6"><PanelTitle title="One queue, everyone in it" text="Start a session and your friends add songs in real time. Vote one up to play it sooner." /><ul aria-label="In this session" className="flex -space-x-2">{FRIENDS.map((f) => <li key={f} className="rounded-full ring-2 ring-[#6b2f9c]"><Avatar name={f} size="lg" /></li>)}</ul></div>
      <ol className={cn("mt-auto rounded-xl bg-[#161616] p-2", LIFT)}>{votes.map((v, i) => (
        <motion.li key={v.song} layout={!reduced} transition={{ type: "spring", stiffness: 420, damping: 36 }} className="flex items-center gap-3 rounded-lg bg-[#161616] p-2"><span className="w-4 text-center text-[13px] tabular-nums text-white/60">{i + 1}</span><Cover track={v.song} className="size-11" /><span className="min-w-0 flex-1"><span className="block truncate text-[15px]">{SONGS[v.song].title}</span><span className="block truncate text-[13px] text-white/65">Added by {v.by.split(" ")[0]}</span></span>
          <button type="button" aria-pressed={mine.includes(v.song)} aria-label={`Vote for ${SONGS[v.song].title}, ${v.n} votes`} onClick={() => vote(v.song)} className={cn("flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors", ring, mine.includes(v.song) ? "bg-white text-black" : "bg-white/10 hover:bg-white/20")}><HugeiconsIcon icon={ArrowUp01Icon} size={14} aria-hidden /><AnimatedCounter value={v.n} /></button></motion.li>))}</ol>
    </Panel>
  );
}
const MATCH = [{ n: 92, songs: [0, 3] }, { n: 74, songs: [4, 1] }, { n: 58, songs: [5, 2] }, { n: 81, songs: [2, 0] }];
function CommonGround() {
  const [who, setWho] = React.useState(0), reduced = useReducedMotion(), match = MATCH[who], gap = Math.round((100 - match.n) * 0.62);
  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 160, damping: 20 };
  return (
    <Panel color="#0d5b63" label="Common ground" className="flex flex-col gap-8 p-6 sm:p-10 lg:col-span-2">
      <PanelTitle title="See where your tastes meet" text="Pick a friend, and get one playlist made for two." />
      <div className="relative mx-auto my-auto h-48 w-full max-w-[300px]">
        <motion.span aria-hidden initial={false} animate={{ x: -gap }} transition={spring} className="absolute left-1/2 top-0 -ml-[120px] size-48 rounded-full bg-[#ffd23f] opacity-80 mix-blend-screen" /><motion.span aria-hidden initial={false} animate={{ x: gap }} transition={spring} className="absolute left-1/2 top-0 -ml-[72px] size-48 rounded-full bg-[#ff7a45] opacity-80 mix-blend-screen" />
        <p className="absolute inset-0 grid place-content-center text-center font-display text-4xl font-semibold tracking-[-0.04em] text-black"><AnimatedCounter value={`${match.n}%`} /></p>
      </div>
      <div><div role="group" aria-label="Compare with" className="flex justify-center gap-2">{FRIENDS.map((f, i) => <button key={f} type="button" aria-pressed={i === who} aria-label={f} onClick={() => setWho(i)} className={cn("grid rounded-full transition", ring, i === who ? "ring-2 ring-white" : "opacity-60 hover:opacity-100")}><Avatar name={f} size="lg" /></button>)}</div><p aria-live="polite" className="mt-4 text-pretty text-center text-sm text-white/85">You and {FRIENDS[who].split(" ")[0]} both love {SONGS[match.songs[0]].title} and {SONGS[match.songs[1]].title}.</p></div>
    </Panel>
  );
}

/* Sound quality: the same wave, drawn with more and more detail */

const QUALITY = [{ name: "Low", rate: "24 kbit/s", steps: 9 }, { name: "Normal", rate: "96 kbit/s", steps: 20 }, { name: "High", rate: "160 kbit/s", steps: 36 }, { name: "Very high", rate: "320 kbit/s", steps: 72 }, { name: "Lossless", rate: "24-bit/44.1 kHz", steps: 0 }];
const waveAt = (x: number) => 110 + Math.sin(x / 62) * 46 + Math.sin(x / 23 + 1) * 24 + Math.sin(x / 9.5) * 11;
const wavePath = (steps: number) => { const n = steps || 400, w = 1000 / n; let d = ""; for (let i = 0; i <= n; i++) { const x = i * w, y = waveAt(steps ? x + w / 2 : x).toFixed(1); d += i ? (steps ? `H${x.toFixed(1)}V${y}` : `L${x.toFixed(1)} ${y}`) : `M0 ${y}`; } return d; };
function Quality() {
  const [at, setAt] = React.useState(4), q = QUALITY[at];
  return (
    <Panel color="#27409c" label="Sound quality" className="p-6 sm:p-12">
      <div className="flex flex-wrap items-end justify-between gap-8"><PanelTitle title="Hear all of it" text="Lossless keeps every detail of the recording. Compare it with the other settings." /><p aria-live="polite" className="font-display text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">{q.rate}</p></div>
      <svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden className="my-10 h-40 w-full sm:h-56"><path d={`${wavePath(q.steps)}V220H0z`} fill="rgba(255,255,255,.12)" /><path d={wavePath(q.steps)} fill="none" stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
      <div className="-mx-6 overflow-x-auto px-6 [scrollbar-width:none]"><div role="group" aria-label="Quality" className="relative inline-flex rounded-full bg-black/30 p-1"><SlidingHighlight className="rounded-full bg-white" />{QUALITY.map((item, i) => <button key={item.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cn("relative h-10 whitespace-nowrap rounded-full px-2.5 text-[13px] font-semibold sm:px-4 sm:text-sm transition-colors", ring, i === at ? "text-black" : "text-white/85 hover:text-white")}>{item.name}</button>)}</div></div>
    </Panel>
  );
}

/* Devices: the song moves from one device to another */

const DEVICES: { id: string; name: string; text: string; screen?: [number, number, number, number]; draw: React.ReactNode }[] = [
  { id: "phone", name: "Phone", text: "On the go", screen: [72, 32, 56, 56], draw: <><rect x="62" y="14" width="76" height="152" rx="13" /><path d="M76 102h48M76 114h30" /><circle cx="100" cy="140" r="9" /></> },
  { id: "laptop", name: "Laptop", text: "At your desk", screen: [76, 56, 48, 48], draw: <><rect x="32" y="40" width="136" height="86" rx="7" /><path d="M14 138h172l-7 11H21z" /></> },
  { id: "speaker", name: "Kitchen speaker", text: "At home", draw: <><rect x="56" y="22" width="88" height="144" rx="16" /><circle cx="100" cy="58" r="15" /><circle cx="100" cy="118" r="30" /><circle cx="100" cy="118" r="11" /></> },
  { id: "tv", name: "TV", text: "On the sofa", screen: [34, 52, 54, 54], draw: <><rect x="16" y="34" width="168" height="98" rx="7" /><path d="M70 148h60M100 132v16M100 66h62M100 80h44" /></> },
  { id: "car", name: "Car", text: "On the road", draw: <><circle cx="100" cy="92" r="66" /><circle cx="100" cy="92" r="52" /><circle cx="100" cy="96" r="19" /><path d="M49 86h33M118 86h33M93 114l-5 29M107 114l5 29" /></> },
];
function Devices({ device, onDevice }: { device: string; onDevice: (id: string) => void }) {
  const { track, playing } = useSound();
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-5">{DEVICES.map((d) => { const here = d.id === device; return (
      <li key={d.id} className="bg-[#161616] max-sm:last:col-span-2"><button type="button" aria-pressed={here} onClick={() => onDevice(d.id)} className={cn("group flex h-full w-full flex-col p-5 text-left transition-colors", ring, "focus-visible:ring-inset", here ? "bg-[#1f1f1f]" : "hover:bg-[#1b1b1b]")}>
        <svg viewBox="0 0 200 180" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("mx-auto w-full max-w-[170px] transition-colors", here ? "text-[#ffd23f]" : "text-white/45 group-hover:text-white/75")}>{d.draw}{d.screen && here && <image href={SONGS[track].cover} x={d.screen[0]} y={d.screen[1]} width={d.screen[2]} height={d.screen[3]} />}</svg>
        <span className="mt-6 flex items-center justify-between font-semibold">{d.name}{here && playing && <Levels className="text-[#ffd23f]" />}</span><span className="mt-1 text-[13px] text-white/65">{here ? "Listening here" : d.text}</span>
      </button></li>); })}</ul>
  );
}

const PLANS = [
  { name: "Free", price: "$0", note: "For as long as you like", features: ["Every song and podcast", "Sessions with friends", "Ads between some songs"], action: "Start listening" },
  { name: "Solo", price: "$9", note: "First month free", features: ["No ads", "Lossless sound", "Downloads on five devices"], action: "Try Solo for free", best: true },
  { name: "Household", price: "$15", note: "For up to six people", features: ["Everything in Solo, for each person", "Separate profiles", "Controls for children"], action: "Choose Household" },
];
const LINKS = [{ label: "Product", links: ["Listen", "Sessions", "Devices", "Plans"] }, { label: "For artists", links: ["Publish your music", "Royalties", "Audience"] }, { label: "Company", links: ["About", "Careers", "Press"] }, { label: "Help", links: ["Support", "Import your library", "Status"] }];

/** A page for a music app, that plays. The logo is an instrument, the colors follow the song, and every part shares one player: records, lyrics, a playlist for each hour, sessions, sound quality, devices. The songs are in song-sound.tsx. */
export function MusicLanding({ signupHref, plansHref = "#plans", className }: MusicLandingProps) {
  const [sound] = React.useState(() => new Sound());
  React.useEffect(() => () => sound.dispose(), [sound]);
  return <SoundContext.Provider value={sound}><Page signupHref={signupHref} plansHref={plansHref} className={className} /></SoundContext.Provider>;
}

function Page({ signupHref, plansHref, className }: MusicLandingProps) {
  const { track } = useSound(), [device, setDevice] = React.useState("phone"), card = React.useRef<HTMLDivElement>(null), cardSeen = useInView(card, { amount: 0.5 });
  const logo = <><Mark className="size-5 text-[#ffd23f]" />Ostina</>;
  return (
    <div className={cn(DARK, "w-full overflow-x-clip bg-[#121212] text-white [&_[id]]:scroll-mt-20", className)}>
        <div className="relative">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[900px] opacity-60 transition-colors duration-1000 [mask-image:linear-gradient(#000,transparent)]" style={{ backgroundColor: SONGS[track].tint }} />
          <div aria-hidden className="absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(46%_56%_at_72%_42%,rgba(255,255,255,.2),transparent_70%)] [mask-image:linear-gradient(#000_60%,transparent)] max-lg:hidden" />
          <FloatingNavbar logo={logo} links={[{ label: "Listen", href: "#listen" }, { label: "Together", href: "#together" }, { label: "Devices", href: "#devices" }, { label: "Plans", href: plansHref! }]} secondary={{ label: "Log in", href: "#" }} cta={{ label: "Sign up", href: signupHref }} />
          <section className={cn(FRAME, "relative grid items-center gap-x-6 gap-y-10 pb-24 pt-10 sm:gap-y-16 lg:min-h-[760px] lg:grid-cols-[1fr_1.05fr] lg:pb-28 lg:pt-6")}>
            <div className="relative z-10"><h1 className="text-balance font-display text-[56px] font-semibold leading-[0.94] tracking-[-0.055em] sm:text-[80px] xl:text-[86px]">Songs worth repeating</h1><p className="mt-7 max-w-[38ch] text-pretty text-lg leading-relaxed text-white/85">Millions of songs and podcasts, on every device you own. Press play, and this page becomes your music.</p><div className="mt-9 flex flex-wrap gap-3 max-sm:gap-2"><Cta href={signupHref} className="max-sm:px-5">Start listening</Cta><Cta quiet href={plansHref} className="max-sm:px-5">See the plans</Cta></div></div>
            <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[560px]">
              <Sleeve by={-1} className="-left-[4%] -top-[1%] w-[32%] -rotate-12" />
              <Strings className="relative block w-full drop-shadow-[0_50px_60px_rgba(0,0,0,.55)]" />
              <Sleeve by={1} className="-right-[5%] bottom-[2%] w-[30%] rotate-[9deg] max-sm:bottom-[26%]" />
              <div ref={card} className="relative z-10 -mx-3 -mt-14 sm:absolute sm:-bottom-10 sm:-left-4 sm:mx-0 sm:mt-0 sm:w-[350px] lg:-left-14"><NowCard /></div>
            </div>
          </section>
        </div>

        <section id="listen" className={cn(FRAME, "py-20 sm:py-28")}><Title text="Open a record. The whole page takes its color.">Find your next favorite song</Title>
          <Shelf /><div className="mt-6 flex items-center gap-4"><PlayButton /><div><p className="font-semibold">{SONGS[track].title}</p><p className="text-sm text-white/65">{SONGS[track].artist}</p></div></div></section>
        <div className={cn(FRAME, "grid gap-4")}><Lyrics /><HourlyMix /></div>

        <section id="together" className={cn(FRAME, "pt-28 sm:pt-40")}><Title text="Listen in the same room, or in different cities.">Music is better with company</Title><div className="mt-14 grid gap-4 lg:grid-cols-5"><Session /><CommonGround /></div></section>
        <section id="devices" className={cn(FRAME, "pt-28 sm:pt-40")}><Title text="Phone, desk, kitchen or car. Move the music to another device without missing a beat.">Play it anywhere</Title><div className="mt-14 grid gap-4"><Devices device={device} onDevice={setDevice} /><Quality /></div></section>

        <section id="plans" className={cn(FRAME, "pt-28 sm:pt-40")}><Title text="Start free, and change plan or cancel at any time.">Pick how you listen</Title>
          <ul className="mt-14 grid gap-4 lg:grid-cols-3">{PLANS.map((p) => <li key={p.name} className={cn("flex flex-col rounded-2xl border p-7", LIFT, p.best ? "border-white/25 bg-[linear-gradient(#383838,#1d1d1d)]" : "border-white/10 bg-[#1a1a1a]")}><h3 className="text-lg font-semibold">{p.name}</h3><p className="mt-6 font-display text-5xl font-semibold tracking-[-0.045em]">{p.price}<span className="ml-2 font-sans text-sm font-normal tracking-normal text-white/65">a month</span></p><p className="mt-2 text-sm text-white/65">{p.note}</p><ul className="mb-9 mt-7 grid text-[15px]">{p.features.map((f) => <li key={f} className="border-t border-white/10 py-3">{f}</li>)}</ul><Cta quiet={!p.best} href={signupHref} className="mt-auto">{p.action}</Cta></li>)}</ul></section>

        <section className="relative mt-28 h-[620px] overflow-hidden sm:mt-40 sm:h-[820px]"><div className={cn(FRAME, "flex flex-col items-center text-center")}><Title className="flex flex-col items-center">What will you play first?</Title><Cta href={signupHref} className="mt-8">Start listening</Cta></div><Strings className="absolute left-1/2 top-[290px] w-[760px] max-w-none -translate-x-1/2 sm:top-[330px] sm:w-[1100px]" /></section>
        <footer className="relative bg-black pb-28 text-[13px]"><div className={FRAME}><div className="grid gap-10 py-14 md:grid-cols-[1fr_2.4fr]"><p className="flex h-fit items-center gap-2 text-base font-semibold">{logo}</p><div className="grid grid-cols-2 gap-8 sm:grid-cols-4">{LINKS.map((c) => <nav key={c.label} aria-label={c.label}><h2 className="font-semibold">{c.label}</h2><ul className="mt-3 grid gap-1">{c.links.map((l) => <li key={l}><a href="#" className={cn("inline-block rounded py-1 text-white/65 hover:text-white", ring)}>{l}</a></li>)}</ul></nav>)}</div></div><p className="border-t border-white/10 pt-6 text-white/60">© 2027 Ostina</p></div></footer>
        <PlayerBar hidden={cardSeen} device={device === "tv" ? "TV" : DEVICES.find((d) => d.id === device)!.name.toLowerCase()} />
    </div>
  );
}
