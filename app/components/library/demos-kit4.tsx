"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Avatar } from "@/components/lambda/avatar";
import { CoverFlow } from "@/components/lambda/cover-flow";
import { DotMatrixLoader, type DotPattern } from "@/components/lambda/dot-matrix-loader";
import { OnboardingSurvey } from "@/components/lambda/onboarding-survey";
import { SpoilerDust } from "@/components/lambda/spoiler-dust";
import { toast } from "@/components/lambda/toast";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function LoaderDemo() {
  const [p, setP] = useState(0);
  useEffect(() => { const t = setInterval(() => setP((x) => (x >= 1.4 ? 0 : x + 0.05)), 120); return () => clearInterval(t); }, []);
  const patterns: DotPattern[] = ["wave", "ripple", "orbit", "bars", "spin"];
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap justify-center gap-8">{patterns.map((pt) => <div key={pt} className="grid justify-items-center gap-2"><DotMatrixLoader pattern={pt} /><span className="text-[12px] capitalize text-muted-foreground">{pt}</span></div>)}</div>
      <div className="flex flex-wrap justify-center gap-8">
        <div className="grid justify-items-center gap-2"><DotMatrixLoader state={p >= 1 ? "success" : "progress"} progress={Math.min(1, p)} /><span className="text-[12px] text-muted-foreground">Uploading {Math.min(100, Math.round(p * 100))}%</span></div>
        <div className="grid justify-items-center gap-2"><DotMatrixLoader state="error" /><span className="text-[12px] text-muted-foreground">Sync failed</span></div>
      </div>
    </div>
  );
}

const g = (a: string, b: string, c: string) => `radial-gradient(circle at 30% 25%, ${a}, transparent 60%), radial-gradient(circle at 80% 80%, ${b}, transparent 55%), ${c}`;

const COVERS = [
  { id: "1", title: "Lago di Sorapis", subtitle: "Dolomites, Italy", surface: g("#9fd8e0", "#2b6f7a", "#1c3b40") },
  { id: "2", title: "Seceda ridge", subtitle: "Val Gardena, Italy", surface: g("#f6d58e", "#6e8b3d", "#2c3b22") },
  { id: "3", title: "Lago Limides", subtitle: "Cortina d'Ampezzo, Italy", surface: g("#ffcfa8", "#8c6bb1", "#2d2440") },
  { id: "4", title: "Tre Cime loop", subtitle: "Sexten Dolomites, Italy", surface: g("#e8e2d0", "#8a8f99", "#30343b") },
  { id: "5", title: "Lago di Braies", subtitle: "Prags, Italy", surface: g("#b5e3c9", "#2f7d6b", "#14302a") },
  { id: "6", title: "Cadini di Misurina", subtitle: "Auronzo, Italy", surface: g("#ffd6d6", "#c0605e", "#3a1f22") },
  { id: "7", title: "Alpe di Siusi", subtitle: "South Tyrol, Italy", surface: g("#fff1b8", "#8fbf5a", "#2a3a1c") },
];
const HIKES = [["4.1 mi", "1,050 ft", "Morning"], ["3.4 mi", "1,400 ft", "Afternoon"], ["2.6 mi", "750 ft", "Sunset"], ["6.0 mi", "1,320 ft", "Morning"], ["2.2 mi", "90 ft", "Sunrise"], ["3.6 mi", "980 ft", "Sunset"], ["5.2 mi", "640 ft", "Afternoon"]];

function CoverDemo() {
  const [i, setI] = useState(2);
  return <CoverFlow items={COVERS} index={i} onIndexChange={setI}><dl className="mt-3 flex justify-center gap-8 text-[12px]">{["Round trip", "Elevation", "Best light"].map((l, k) => <div key={l}><dt className="text-muted-foreground">{l}</dt><dd className="font-medium tabular-nums">{HIKES[i][k]}</dd></div>)}</dl></CoverFlow>;
}

const DEMOS: Record<string, ComponentType> = {
  "cover-flow": CoverDemo,
  "spoiler-dust": function SpoilerDemo() {
    return (
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-4">
        <div className="mb-3 flex items-center gap-2"><Avatar name="Maya Cole" size="sm" /><p className="text-[13px] font-medium">Planning Sam's birthday</p></div>
        <div className="grid gap-2 text-[14px]">
          <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3 py-2">Found a spot for the party. Room for twenty.</p>
          <p className="w-fit max-w-[85%] justify-self-end rounded-2xl rounded-br-md bg-foreground px-3 py-2 text-background">How do we get in?</p>
          <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3 py-2">Side door, code <SpoilerDust label="Hidden door code">4815</SpoilerDust>.</p>
          <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3 py-2">And I got him <SpoilerDust label="Hidden gift">a black film camera</SpoilerDust>. See you Saturday at 8!</p>
        </div>
      </div>
    );
  },
  "dot-matrix-loader": LoaderDemo,
  "onboarding-survey": () => <OnboardingSurvey product="Northwind" onSkip={() => toast({ title: "Skipped" })}
    questions={[
      { id: "role", title: "What do you do?", options: [{ value: "eng", label: "Engineering" }, { value: "design", label: "Design" }, { value: "product", label: "Product" }, { value: "ops", label: "Operations" }] },
      { id: "size", title: "How big is your team?", options: [{ value: "solo", label: "Just me" }, { value: "small", label: "2 to 10" }, { value: "mid", label: "11 to 50" }, { value: "large", label: "More than 50" }] },
      { id: "goals", title: "What should Northwind help with?", multiple: true, options: [{ value: "plan", label: "Plan work", detail: "Roadmaps and cycles" }, { value: "track", label: "Track issues", detail: "Bugs and requests" }, { value: "docs", label: "Write docs", detail: "Specs and notes" }, { value: "ship", label: "Ship releases", detail: "Changelogs and deploys" }] },
    ]}
    setup={(a) => ["Creating your workspace", a.size?.[0] === "solo" ? "Keeping it simple for one" : "Making room for your team", ...(a.goals ?? []).map((x) => ({ plan: "Adding a roadmap", track: "Adding a triage inbox", docs: "Adding a docs space", ship: "Connecting releases" }[x]!)), "Picking a start page"]}
    onDone={() => wait(3000)} />,
};

export default function Kit4Demo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}

