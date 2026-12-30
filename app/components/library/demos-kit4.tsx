"use client";

import { useEffect, useState, type ComponentType } from "react";
import { Avatar } from "@/components/lambda/avatar";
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

const DEMOS: Record<string, ComponentType> = {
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

