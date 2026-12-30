"use client";

import { useState, type ComponentType } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Flag02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { MorphSelect } from "@/components/lambda/morph-select";
import { Ridgeline } from "@/components/lambda/ridgeline";
import { SlotText } from "@/components/lambda/slot-text";
import { Streamgraph } from "@/components/lambda/streamgraph";
import { SegmentedControl } from "@/components/lambda/segmented-control";
/** Repeatable noise, so the previews look the same on every load. */
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* Slot text */
function SlotDemo() {
  const values = { today: [31904, 12.4], week: [214380, 8.1], month: [902115, 21.7], year: [10480220, 64.2] } as const;
  const [p, setP] = useState<keyof typeof values>("today");
  return (
    <div className="grid w-full max-w-sm gap-4 rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center justify-between text-[13px] text-muted-foreground"><span>Revenue</span><SlotText value={`+${values[p][1]}%`} className="font-medium text-foreground" /></div>
      <SlotText value={values[p][0]} format={(v) => `$${v.toLocaleString("en-US")}`} announce className="font-display text-4xl tracking-tight" />
      <SegmentedControl aria-label="Period" value={p} onValueChange={(v) => setP(v as keyof typeof values)} options={[{ value: "today", label: "Today" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
    </div>
  );
}

/* Morph select */
const dot = (c: string) => <span className="size-2.5 rounded-full" style={{ background: c }} />;
function MorphDemo() {
  const [status, setStatus] = useState("progress");
  const [who, setWho] = useState("tom");
  const [prio, setPrio] = useState("high");
  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-background p-5">
      <p className="text-[15px] font-medium">Checkout stalls in Safari</p>
      <p className="mt-1 text-[13px] text-muted-foreground">Maya Cole opened this issue</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <MorphSelect label="Status" value={status} onValueChange={setStatus} groups={[
          { label: "Open", options: [{ value: "backlog", label: "Backlog", icon: dot("#a3a3a3") }, { value: "todo", label: "Todo", icon: dot("#737373") }, { value: "progress", label: "In progress", icon: dot("#d97706") }, { value: "review", label: "In review", icon: dot("#7c3aed") }] },
          { label: "Closed", options: [{ value: "done", label: "Done", icon: dot("#16a34a") }, { value: "canceled", label: "Canceled", icon: dot("#d4d4d4"), disabled: true }] },
        ]} />
        <MorphSelect label="Assignee" value={who} onValueChange={setWho} groups={[
          { options: [{ value: "none", label: "Unassigned", icon: <HugeiconsIcon icon={UserIcon} /> }] },
          { label: "Engineering", options: [{ value: "tom", label: "Tom Reed", meta: "3 open" }, { value: "leo", label: "Leo Park", meta: "5 open" }, { value: "sam", label: "Sam Fox", meta: "1 open" }] },
          { label: "Design", options: [{ value: "ines", label: "Ines Roy", meta: "Away" }, { value: "maya", label: "Maya Cole" }] },
        ]} />
        <MorphSelect label="Priority" value={prio} onValueChange={setPrio} groups={[{ options: [
          { value: "none", label: "No priority" }, { value: "urgent", label: "Urgent", icon: <HugeiconsIcon icon={Flag02Icon} /> }, { value: "high", label: "High" }, { value: "medium", label: "Medium" }, { value: "low", label: "Low" },
        ] }]} />
      </div>
    </div>
  );
}

/* Streamgraph */
const WEEKS = Array.from({ length: 52 }, (_, i) => new Date(2026, 0, 5 + i * 7).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
const stream = (seed: number, base: number, swing: number) => { const r = rand(seed); return WEEKS.map((_, i) => Math.round(base + Math.sin(i / 6 + seed) * swing + r() * swing * 0.6)); };
const TOPICS = [{ name: "Bugs", values: stream(1, 110, 30) }, { name: "Billing", values: stream(2, 75, 18) }, { name: "Integrations", values: stream(3, 50, 25) }, { name: "Onboarding", values: stream(4, 60, 12) }, { name: "Account access", values: stream(5, 45, 10) }];

/* Ridgeline */
const temps = (seed: number, means: number[], spread: number) => { const r = rand(seed); return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, m) => ({ label, values: Array.from({ length: 30 }, () => means[m] + (r() + r() + r() - 1.5) * spread) })); };

export const DEMOS: Record<string, ComponentType> = {
  "slot-text": SlotDemo,
  "morph-select": MorphDemo,
  streamgraph: () => <Streamgraph className="max-w-3xl" title="Support tickets by topic" unit="tickets" labels={WEEKS} series={TOPICS}
    ranges={[{ value: "3m", label: "3M", last: 13 }, { value: "6m", label: "6M", last: 26 }, { value: "1y", label: "1Y", last: 52 }]} />,
  ridgeline: () => <Ridgeline className="max-w-3xl" title="Daily highs in 2026, °C" domain={[-10, 40]} ticks={[-10, 0, 10, 20, 30, 40]} format={(v) => `${Math.round(v)}°`} datasets={[
    { value: "north", label: "Northwind", groups: temps(1, [2, 4, 10, 15, 19, 23, 25, 24, 19, 14, 8, 4], 6) },
    { value: "coast", label: "Tidewater", groups: temps(2, [15, 16, 18, 20, 23, 27, 29, 29, 27, 22, 18, 15], 4) },
    { value: "high", label: "Quarry", groups: temps(3, [6, 8, 13, 16, 22, 29, 33, 31, 26, 18, 11, 6], 9) },
  ]} />,
};

export default function KitDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
