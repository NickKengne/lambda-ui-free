"use client";

import { type ComponentType, type ReactNode } from "react";
import { chartColor } from "@/components/lambda/chart-kit";
import { Avatar } from "@/components/lambda/avatar";
import { DarkCta } from "@/components/lambda/dark-cta";
import { FeatureRows } from "@/components/lambda/feature-rows";
import { SignupCta } from "@/components/lambda/signup-cta";
import { SimpleFooter } from "@/components/lambda/simple-footer";
import { toast } from "@/components/lambda/toast";
import { OTHERS, PEOPLE } from "@/lib/library/fake";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { wait } from "./demo-kit";

const Name = () => <><LogoMark className="size-6" />Lambda</>;
const C = (n: number) => chartColor(n - 1);

/* Small pieces of a made-up product, drawn with plain boxes. Each one shows something real, never an icon in a square. */
const bar = "rounded-full bg-foreground/10";

function MiniBoard() {
  const cols = [["Offline sync", "Receipts", "Search v2"], ["Dark mode", "Haptics"], ["Onboarding", "Paywall copy", "Push", "Widgets"]];
  return (
    <div className="grid grid-cols-3 gap-2.5 p-5 text-[11px]">
      {["Todo", "In progress", "Done"].map((t, i) => (
        <div key={t} className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-muted-foreground"><span className="size-1.5 rounded-full" style={{ background: C(i + 1) }} />{t}</p>
          {cols[i].map((c, j) => (
            <div key={c} className="rounded-lg border border-border bg-background p-2.5 shadow-[0_1px_0_theme(colors.border)]">
              <p className="font-medium">{c}</p>
              <div className="mt-2 flex items-center justify-between"><span className={`h-1.5 w-10 ${bar}`} /><Avatar name={PEOPLE[(i * 2 + j) % PEOPLE.length]} size="xs" /></div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function MiniChart({ color = 1 }: { color?: number }) {
  const pts = [30, 42, 38, 55, 48, 62, 58, 74, 70, 86, 80, 94];
  const d = pts.map((v, i) => `${(i / (pts.length - 1)) * 300},${120 - v}`).join(" L");
  return (
    <div className="flex flex-col p-5">
      <p className="text-[11px] text-muted-foreground">Revenue, this year</p>
      <p className="text-2xl font-medium tabular-nums tracking-tight">$184,320</p>
      <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="mt-3 min-h-0 w-full flex-1">
        <path d={`M0,120 L${d} L300,120Z`} fill={C(color)} opacity=".12" />
        <path d={`M${d}`} fill="none" stroke={C(color)} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function MiniCalendar() {
  const ev = [[0, 1, 1, "Standup"], [1, 3, 2, "Design crit"], [2, 0, 2, "Focus"], [3, 2, 3, "Launch review"], [4, 1, 1, "1:1 Leo"]] as const;
  return (
    <div className="p-5 text-[11px]">
      <div className="grid grid-cols-5 gap-1.5 text-muted-foreground">{["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => <p key={d}>{d}</p>)}</div>
      <div className="relative mt-2 grid h-48 grid-cols-5 gap-1.5">
        {[0, 1, 2, 3, 4].map((d) => <div key={d} className="rounded-md border border-dashed border-border" />)}
        {ev.map(([day, top, h, label], i) => (
          <div key={label} className="absolute rounded-md px-1.5 py-1 font-medium" style={{ left: `calc(${day * 20}% + 2px)`, width: "calc(20% - 8px)", top: `${top * 18 + 4}%`, height: `${h * 18}%`, background: `color-mix(in oklab, ${C((i % 5) + 1)} 16%, transparent)`, color: C((i % 5) + 1) }}>{label}</div>
        ))}
      </div>
    </div>
  );
}
const faces = (names: string[]) => names.map((n) => <Avatar key={n} name={n} size="xs" className="ring-2 ring-background" />);
const wrap = (node: ReactNode) => <div className="w-full max-w-6xl">{node}</div>;

const DEMOS: Record<string, ComponentType> = {
  "feature-rows": () => wrap(
    <FeatureRows rows={[
      { id: "plan", label: "Planning", title: "A plan you can read in ten seconds", text: "Cycles show what is in, what is late and who carries the most.", points: ["Work rolls over by itself", "Limits per person", "Two keys to move a card"], media: <MiniBoard />, link: { label: "How cycles work", href: "#" } },
      { id: "time", label: "Calendar", title: "Meetings that respect the work", text: "Focus blocks come first. Meetings find the gaps around them.", points: ["Blocks follow your time zone", "Declines with a reason"], media: <MiniCalendar /> },
      { id: "numbers", label: "Insights", title: "See which release paid off", text: "Revenue and releases on one line, so the next plan starts from facts.", media: <MiniChart color={3} />, link: { label: "See insights", href: "#" } },
    ]} />,
  ),
  "signup-cta": () => (
    <SignupCta className="max-w-3xl rounded-2xl border border-border" title="Get the next screens first" text="One email when a new block lands. Nothing else." action="Join the list"
      count={{ value: 4218, label: "people already joined" }} faces={faces(OTHERS.slice(3, 7))}
      onSubmit={async (email) => { await wait(900); if (email.endsWith("@test.com")) throw new Error("This address bounced last time. Try another one."); }} />
  ),
  "dark-cta": () => wrap(
    <DarkCta title="Start with one screen today" text="Copy it into your project and change what you want. It stays yours." facts={["Free forever for one project", "No card", "Cancel in two clicks"]}
      primary={{ label: "Start for free", onClick: () => toast({ title: "Opens the sign up" }) }} secondary={{ label: "Talk to us", onClick: () => toast({ title: "Opens the contact form" }) }} />,
  ),
  "simple-footer": () => wrap(<SimpleFooter className="rounded-2xl border border-border" logo={<Name />} legal="© 2026 Lambda Labs" status={{ label: "All systems normal", href: "#", ok: true }}
    links={[{ label: "Components", href: "#" }, { label: "Pricing", href: "#" }, { label: "Changelog", href: "#" }, { label: "Docs", href: "#" }, { label: "Privacy", href: "#" }]} />),
};

export default function MarketingDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
