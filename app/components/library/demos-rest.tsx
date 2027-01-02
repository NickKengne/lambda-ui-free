"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowDown01Icon, Calendar03Icon, Cancel01Icon, Comment01Icon, CreditCardIcon, Delete02Icon, Image01Icon, Link01Icon, Menu01Icon, Moon02Icon, MoreHorizontalIcon, PauseIcon, PencilEdit02Icon, PlayIcon, Settings01Icon, Sun03Icon, TextIcon, UserIcon, ViewIcon, SmartPhone01Icon, Layers01Icon, InboxIcon, Rocket01Icon, BookOpen01Icon, FlashIcon } from "@hugeicons/core-free-icons";
import { ActionSwap } from "@/components/lambda/action-swap";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { AnnouncementBar } from "@/components/lambda/announcement-bar";
import { Avatar } from "@/components/lambda/avatar";
import { BillingToggle } from "@/components/lambda/billing-toggle";
import { BottomSheet, BottomSheetClose, BottomSheetContent, BottomSheetTrigger } from "@/components/lambda/bottom-sheet";
import { Button } from "@/components/lambda/button";
import { ButtonGroup } from "@/components/lambda/button-group";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/lambda/card";
import { Carousel } from "@/components/lambda/carousel";
import { ConfirmMorph } from "@/components/lambda/confirm-morph";
import { ConfirmPopover } from "@/components/lambda/confirm-popover";
import { CookieConsent } from "@/components/lambda/cookie-consent";
import { Countdown } from "@/components/lambda/countdown";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { ElasticSlider } from "@/components/lambda/elastic-slider";
import { ExpandableText } from "@/components/lambda/expandable-text";
import { ExpandingButtonGroup } from "@/components/lambda/expanding-button-group";
import { ExpandingSearch } from "@/components/lambda/expanding-search";
import { FileDropzone } from "@/components/lambda/file-dropzone";
import { FloatingButtonGroup } from "@/components/lambda/floating-button-group";
import { FormField } from "@/components/lambda/form-field";
import { HoverCard } from "@/components/lambda/hover-card";
import { IconMorph } from "@/components/lambda/icon-morph";
import { ImageCompare } from "@/components/lambda/image-compare";
import { fieldClass } from "@/components/lambda/input";
import { MegaMenu } from "@/components/lambda/mega-menu";
import { MetricTicker } from "@/components/lambda/metric-ticker";
import { MoneyInput } from "@/components/lambda/money-input";
import { OnboardingChecklist } from "@/components/lambda/onboarding-checklist";
import { PhoneInput } from "@/components/lambda/phone-input";
import { PresenceStack } from "@/components/lambda/presence-stack";
import { RangeHistogram } from "@/components/lambda/range-histogram";
import { Rating } from "@/components/lambda/rating";
import { ScrollArea } from "@/components/lambda/scroll-area";
import { TableOfContents } from "@/components/lambda/table-of-contents";
import { ThemeSwitcher } from "@/components/lambda/theme-switcher";
import { TimePicker } from "@/components/lambda/time-picker";
import { undoToast } from "@/components/lambda/undo-toast";
import { UserMenu } from "@/components/lambda/user-menu";
import { INVOICES, ISSUES, PEOPLE } from "@/lib/library/fake";

const Icon = ({ icon }: { icon: IconSvgElement }) => <HugeiconsIcon icon={icon} aria-hidden />;
const Panel = ({ children, className = "max-w-sm" }: { children: ReactNode; className?: string }) => (
  <div className={`w-full rounded-xl border border-border bg-background p-4 text-[13px] text-foreground ${className}`}>{children}</div>
);

/** A quiet landscape, so the media demos need no photos. */
function Scene({ sky, far, near, sun }: { sky: string; far: string; near: string; sun: string }) {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="block size-full">
      <rect width="400" height="240" fill={sky} />
      <circle cx="288" cy="78" r="26" fill={sun} />
      <path d="M0 168 C70 118 120 128 176 158 S300 178 400 122 V240 H0Z" fill={far} />
      <path d="M0 204 C90 168 170 214 250 192 S360 176 400 190 V240 H0Z" fill={near} />
    </svg>
  );
}
const DAY = { sky: "#dfe6f2", far: "#a9b7d6", near: "#7485b3", sun: "#fff" };
const NIGHT = { sky: "#1b2038", far: "#2f3759", near: "#141828", sun: "#e8e6d9" };
const DUSK = { sky: "#f0d9cf", far: "#cf9f98", near: "#8f6573", sun: "#fff3e4" };
const FOREST = { sky: "#dcebe3", far: "#93bba9", near: "#4d7d6b", sun: "#fff" };

function ThemeDemo() {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <ThemeSwitcher value={ready ? theme : undefined} onValueChange={setTheme} />;
}

function BillingDemo() {
  const [yearly, setYearly] = useState(false);
  return (
    <div className="grid justify-items-center gap-5">
      <BillingToggle saving="Save 20%" onValueChange={(period) => setYearly(period === "yearly")} />
      <p className="flex items-baseline gap-1 text-foreground">
        <AnimatedCounter value={yearly ? 12 : 15} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="text-3xl font-medium tracking-tight" />
        <span className="text-[13px] text-muted-foreground">per month</span>
      </p>
    </div>
  );
}

function FieldDemo() {
  const [value, setValue] = useState("my app");
  const bad = !/^[a-z][\w-]*(\.[a-z][\w-]*)+$/i.test(value);
  return (
    <div className="grid w-full max-w-xs gap-4">
      <FormField label="Bundle ID" hint="Same as in App Store Connect." error={bad ? "Use the form com.company.app" : undefined}>
        <input value={value} onChange={(e) => setValue(e.target.value)} className={`${fieldClass} h-8`} />
      </FormField>
      <FormField label="Store" optional>
        <select className={`${fieldClass} h-8`}>
          <option>App Store</option>
          <option>Google Play</option>
        </select>
      </FormField>
    </div>
  );
}

function PresenceDemo() {
  const [people, setPeople] = useState(PEOPLE.slice(0, 3));
  return (
    <div className="grid justify-items-center gap-4">
      <PresenceStack people={people.map((name, i) => ({ name, active: i === 0 }))} />
      <div className="flex gap-1.5">
        <Button size="sm" variant="secondary" disabled={people.length === PEOPLE.length} onClick={() => setPeople((all) => PEOPLE.slice(0, all.length + 1))}>Someone joins</Button>
        <Button size="sm" variant="secondary" disabled={!people.length} onClick={() => setPeople((all) => all.slice(0, -1))}>Someone leaves</Button>
      </div>
    </div>
  );
}

const STEPS = [
  { id: "account", label: "Create your account", description: "Your workspace is ready.", action: "Create" },
  { id: "app", label: "Add your first app", description: "Paste its App Store link and we bring in the name, the icon and the screenshots.", action: "Add an app" },
  { id: "team", label: "Invite your team", description: "They see the same templates and can comment on them.", action: "Invite people" },
  { id: "ship", label: "Publish an update", description: "Send a small change to a few testers to see how it works.", action: "Publish" },
];
function ChecklistDemo() {
  const [done, setDone] = useState(["account"]);
  return <OnboardingChecklist title="Get started" steps={STEPS} done={done} onStart={(id) => setDone((all) => [...all, id])} className="max-w-sm" />;
}

function CountdownDemo() {
  const [end, setEnd] = useState<Date | null>(null);
  useEffect(() => setEnd(new Date(Date.now() + 3 * 864e5 + 5 * 36e5 + 42 * 6e4)), []);
  return <Countdown label="Launch offer" to={end ?? new Date(8.64e15)} />;
}

function UndoDemo() {
  const [items, setItems] = useState(ISSUES.slice(0, 3));
  function archive(index: number) {
    const item = items[index];
    setItems((all) => all.filter((i) => i !== item));
    undoToast({ title: `${item.id} archived`, onUndo: () => setItems((all) => [...all.slice(0, index), item, ...all.slice(index)]) });
  }
  return (
    <ul className="w-full max-w-sm divide-y divide-border rounded-[10px] border border-border bg-background text-[13px] text-foreground">
      {items.map((issue, i) => (
        <li key={issue.id} className="flex h-10 items-center gap-3 pl-3 pr-1.5">
          <span className="min-w-0 flex-1 truncate">{issue.title}</span>
          <Button size="sm" variant="ghost" onClick={() => archive(i)}>Archive</Button>
        </li>
      ))}
      {!items.length && <li className="p-6 text-center text-muted-foreground">Nothing left</li>}
    </ul>
  );
}

function ConsentDemo() {
  const [key, setKey] = useState(0);
  const [saved, setSaved] = useState<string[] | null>(null);
  if (saved)
    return (
      <div className="grid justify-items-center gap-3 text-[13px] text-muted-foreground">
        <p>Accepted: {saved.join(", ")}</p>
        <Button size="sm" variant="secondary" onClick={() => { setSaved(null); setKey((k) => k + 1); }}>Ask again</Button>
      </div>
    );
  return (
    <CookieConsent
      key={key}
      onSave={setSaved}
      categories={[
        { id: "essential", label: "Essential", description: "Sign in and security.", required: true },
        { id: "analytics", label: "Analytics", description: "Which pages people read." },
        { id: "ads", label: "Ads", description: "Measures our campaigns." },
      ]}
    />
  );
}

const fakeUpload = (_: File, progress: (percent: number) => void, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 12;
      progress(percent);
      if (percent >= 100) {
        clearInterval(timer);
        resolve();
      }
    }, 160);
    signal.addEventListener("abort", () => {
      clearInterval(timer);
      reject(new Error("Canceled"));
    });
  });

const DOC = [
  { id: "toc-start", label: "Before you start", text: "You need Node 20 and an Expo account. Both are free, and the setup takes about five minutes." },
  { id: "toc-install", label: "Install", text: "Copy the template into a new folder, then install its packages. Nothing runs in the background." },
  { id: "toc-ios", label: "On iOS", level: 2 as const, text: "Open the project in the simulator, or scan the code with your phone." },
  { id: "toc-android", label: "On Android", level: 2 as const, text: "Start an emulator first. The first build is slow, the next ones are not." },
  { id: "toc-ship", label: "Publish", text: "Build in the cloud, then send the result to both stores from the same command." },
];
function ContentsDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <Panel className="flex max-w-lg gap-6">
      <div ref={box} tabIndex={0} role="group" aria-label="Guide" className="h-60 flex-1 overflow-y-auto pr-2 outline-none">
        {DOC.map((part) => (
          <section key={part.id} className="pb-6">
            <h4 id={part.id} className="mb-1 font-medium">{part.label}</h4>
            <p className="leading-relaxed text-muted-foreground">{part.text} {part.text}</p>
          </section>
        ))}
      </div>
      <TableOfContents items={DOC} container={box} className="w-32 shrink-0" />
    </Panel>
  );
}

const DEMOS: Record<string, ComponentType> = {
  "button-group": () => (
    <ButtonGroup aria-label="Merge">
      <Button variant="secondary">Merge</Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="secondary" size="icon" aria-label="Other ways to merge"><Icon icon={ArrowDown01Icon} /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Squash and merge</DropdownMenuItem>
          <DropdownMenuItem>Rebase and merge</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="secondary">Close</Button>
    </ButtonGroup>
  ),
  "floating-button-group": () => (
    <FloatingButtonGroup
      aria-label="Tools"
      defaultValue="edit"
      items={[
        { value: "view", label: "View", icon: <Icon icon={ViewIcon} /> },
        { value: "edit", label: "Edit", icon: <Icon icon={PencilEdit02Icon} /> },
        { value: "text", label: "Text", icon: <Icon icon={TextIcon} /> },
        "separator",
        { value: "image", label: "Image", icon: <Icon icon={Image01Icon} /> },
        { value: "comment", label: "Comment", icon: <Icon icon={Comment01Icon} /> },
      ]}
    />
  ),
  "expanding-button-group": () => (
    <ExpandingButtonGroup
      label="Create"
      actions={[{ label: "Text", icon: <Icon icon={TextIcon} /> }, { label: "Image", icon: <Icon icon={Image01Icon} /> }, { label: "Link", icon: <Icon icon={Link01Icon} /> }, { label: "Event", icon: <Icon icon={Calendar03Icon} /> }]}
    />
  ),
  "action-swap": () => (
    <Panel>
      <ul className="grid gap-3">
        {PEOPLE.slice(0, 3).map((name) => (
          <li key={name} className="flex items-center gap-3">
            <Avatar name={name} size="sm" />
            <span className="flex-1">{name}</span>
            <ActionSwap done="Invited">Invite</ActionSwap>
          </li>
        ))}
      </ul>
    </Panel>
  ),
  "icon-morph": () => (
    <div className="flex gap-2">
      <IconMorph labels={["Play", "Pause"]} icons={[<Icon key="a" icon={PlayIcon} />, <Icon key="b" icon={PauseIcon} />]} />
      <IconMorph labels={["Open menu", "Close menu"]} icons={[<Icon key="a" icon={Menu01Icon} />, <Icon key="b" icon={Cancel01Icon} />]} />
      <IconMorph labels={["Night", "Day"]} icons={[<Icon key="a" icon={Sun03Icon} />, <Icon key="b" icon={Moon02Icon} />]} />
    </div>
  ),
  "confirm-morph": () => <ConfirmMorph confirmLabel="Remove for good?" onConfirm={() => {}}>Remove</ConfirmMorph>,
  "theme-switcher": ThemeDemo,
  "user-menu": () => (
    <Panel className="max-w-[260px] !p-1.5">
      <UserMenu
        user={{ name: "Ana Silva", email: "ana@northwind.example" }}
        detail="Lifetime plan"
        onSignOut={() => {}}
        items={[
          { label: "Profile", icon: <Icon icon={UserIcon} />, shortcut: "⌘P" },
          { label: "Billing", icon: <Icon icon={CreditCardIcon} /> },
          { label: "Settings", icon: <Icon icon={Settings01Icon} />, shortcut: "⌘," },
        ]}
      />
    </Panel>
  ),
  "expanding-search": () => (
    <Panel className="flex max-w-sm h-12 items-center justify-between !py-0 pl-4 !pr-2">
      <span className="font-medium">Invoices</span>
      <ExpandingSearch placeholder="Search invoices" width={210} />
    </Panel>
  ),
  "form-field": FieldDemo,
  "money-input": () => (
    <div className="grid w-full max-w-xs gap-4">
      <MoneyInput label="Lifetime price" defaultValue={129} />
      <MoneyInput label="Price in Japan" defaultValue={18900} currency="JPY" />
    </div>
  ),
  "phone-input": () => <PhoneInput label="Phone number" defaultCountry="FR" className="max-w-xs" />,
  "billing-toggle": BillingDemo,
  rating: () => (
    <div className="grid justify-items-center gap-5">
      <Rating label="Your rating" defaultValue={4} />
      <p className="flex items-center gap-2 text-[13px] text-muted-foreground"><Rating readOnly label="Average" defaultValue={4.6} /> 4.6 from 218 reviews</p>
    </div>
  ),
  "elastic-slider": () => <ElasticSlider aria-label="Brightness" defaultValue={60} className="max-w-xs" start={<Icon icon={Moon02Icon} />} end={<Icon icon={Sun03Icon} />} />,
  "range-histogram": () => (
    <Panel>
      <RangeHistogram label="Price" min={0} max={240} step={5} defaultValue={[40, 160]} format={(v) => `$${v}`} counts={[3, 6, 9, 14, 22, 31, 38, 42, 36, 40, 33, 27, 24, 18, 15, 11, 12, 8, 6, 5, 3, 4, 2, 1]} />
    </Panel>
  ),
  "time-picker": () => (
    <div className="flex w-full max-w-xs gap-3">
      <TimePicker label="Starts" defaultValue="09:30" />
      <TimePicker label="Ends" defaultValue="10:15" />
    </div>
  ),
  "file-dropzone": () => <FileDropzone label="Add screenshots" accept="image/*" maxSize={5e6} upload={fakeUpload} className="max-w-sm" />,
  "mega-menu": () => (
    <div className="flex w-full max-w-lg justify-start self-start pb-56">
      <MegaMenu
        items={[
          { label: "Product", links: [
            { label: "Templates", href: "#", description: "Full apps, ready to rename.", icon: <Icon icon={SmartPhone01Icon} /> },
            { label: "Screens", href: "#", description: "One screen at a time.", icon: <Icon icon={Layers01Icon} /> },
            { label: "Inbox", href: "#", description: "Feedback from every store.", icon: <Icon icon={InboxIcon} /> },
            { label: "Releases", href: "#", description: "Ship to a few people first.", icon: <Icon icon={Rocket01Icon} /> },
          ] },
          { label: "Resources", links: [
            { label: "Guides", href: "#", description: "From install to the store.", icon: <Icon icon={BookOpen01Icon} /> },
            { label: "Changelog", href: "#", description: "What changed this month.", icon: <Icon icon={FlashIcon} /> },
          ] },
          { label: "Pricing", href: "#" },
        ]}
      />
    </div>
  ),
  "table-of-contents": ContentsDemo,
  "scroll-area": () => (
    <ScrollArea aria-label="Invoices" className="h-52 w-full max-w-xs rounded-[10px] border border-border bg-background">
      <ul className="divide-y divide-border text-[13px] text-foreground">
        {[...INVOICES, ...INVOICES].map((invoice, i) => (
          <li key={i} className="flex justify-between px-3.5 py-2.5">
            <span>{invoice.customer}</span>
            <span className="tabular-nums text-muted-foreground">${invoice.amount.toLocaleString("en-US")}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
  "expandable-text": () => (
    <Panel>
      <ExpandableText lines={3}>
        We moved to these templates in March and shipped our first app six weeks later. The part that surprised us was how little we had to undo: the screens follow the platform, the code is plain, and every change we made stayed easy to read. We still use the paywall and the inbox as they came.
      </ExpandableText>
    </Panel>
  ),
  "bottom-sheet": () => (
    <BottomSheet>
      <BottomSheetTrigger asChild><Button variant="secondary">Share the project</Button></BottomSheetTrigger>
      <BottomSheetContent title="Share the project" description="Anyone with the link can view it." footer={<><BottomSheetClose asChild><Button size="lg" variant="secondary">Cancel</Button></BottomSheetClose><BottomSheetClose asChild><Button size="lg">Copy the link</Button></BottomSheetClose></>}>
        <ul className="divide-y divide-border">
          {PEOPLE.slice(0, 4).map((name, i) => (
            <li key={name} className="flex items-center gap-3 py-2.5"><Avatar name={name} size="sm" /><span className="flex-1">{name}</span><span className="text-xs text-muted-foreground">{i ? "Can comment" : "Owner"}</span></li>
          ))}
        </ul>
      </BottomSheetContent>
    </BottomSheet>
  ),
  "hover-card": () => (
    <p className="text-[13px] text-muted-foreground">
      Assigned to{" "}
      <HoverCard
        content={
          <div className="flex gap-3">
            <Avatar name="Maya Cole" size="lg" presence="online" />
            <div>
              <p className="font-medium">Maya Cole</p>
              <p className="text-muted-foreground">Product designer, Lisbon</p>
              <p className="mt-2 text-xs text-muted-foreground">4 open issues, usually answers in an hour</p>
            </div>
          </div>
        }
      >
        <a href="#maya" onClick={(e) => e.preventDefault()} className="rounded font-medium text-foreground underline decoration-foreground/30 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/40">Maya Cole</a>
      </HoverCard>
    </p>
  ),
  "confirm-popover": () => (
    <ConfirmPopover danger title="Delete this API key?" description="Apps that use it stop working right away." confirmLabel="Delete" onConfirm={() => new Promise((resolve) => setTimeout(resolve, 900))}>
      <Button variant="danger"><Icon icon={Delete02Icon} /> Delete key</Button>
    </ConfirmPopover>
  ),
  "announcement-bar": () => (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-background">
      <AnnouncementBar tag="New" link={{ label: "See them", href: "#" }}>Twelve charts have landed.</AnnouncementBar>
      <div aria-hidden className="flex h-24 items-start justify-between p-4"><span className="h-3 w-16 rounded bg-foreground/10" /><span className="flex gap-3"><span className="h-3 w-10 rounded bg-foreground/[.06]" /><span className="h-3 w-10 rounded bg-foreground/[.06]" /></span></div>
    </div>
  ),
  "cookie-consent": ConsentDemo,
  "undo-toast": UndoDemo,
  countdown: CountdownDemo,
  "onboarding-checklist": ChecklistDemo,
  "presence-stack": PresenceDemo,
  card: () => (
    <Card className="max-w-sm">
      <CardHeader title="Lifetime license" description="One payment, every update." action={<Button size="icon" variant="ghost" aria-label="More" className="-mr-1.5 -mt-1"><Icon icon={MoreHorizontalIcon} /></Button>} />
      <CardContent className="grid gap-2.5">
        {[["Seats", "3 of 5"], ["Purchased", "Mar 4, 2026"], ["Invoice", "INV-0184"]].map(([name, value]) => (
          <div key={name} className="flex justify-between"><span className="text-muted-foreground">{name}</span><span>{value}</span></div>
        ))}
      </CardContent>
      <CardFooter className="justify-between"><span>Owned by Ana Silva</span><Button size="sm" variant="secondary">Manage seats</Button></CardFooter>
    </Card>
  ),
  "metric-ticker": () => (
    <MetricTicker
      label="Today"
      className="max-w-xl"
      items={[{ name: "Signups", value: "184", change: 12.4 }, { name: "Revenue", value: "$3,870", change: 8.1 }, { name: "Refunds", value: "2", change: -30, lowerIsBetter: true }, { name: "Crash rate", value: "0.12%", change: -4.5, lowerIsBetter: true }, { name: "Reviews", value: "4.8", change: 0.6 }]}
    />
  ),
  "image-compare": () => <ImageCompare className="aspect-[5/3] max-w-md" labels={["Day", "Night"]} before={<Scene {...DAY} />} after={<Scene {...NIGHT} />} />,
  carousel: () => (
    <Carousel label="Places" slideWidth="82%" className="max-w-md">
      {[["Morning", DAY], ["Valley", FOREST], ["Evening", DUSK], ["Night", NIGHT]].map(([name, colors]) => (
        <figure key={name as string}>
          <div className="aspect-[5/3] overflow-hidden rounded-[10px]"><Scene {...(colors as typeof DAY)} /></div>
          <figcaption className="mt-2 text-[13px] text-foreground">{name as string}</figcaption>
        </figure>
      ))}
    </Carousel>
  ),
};

/** Loaded on demand by demo.tsx. */
export default function RestDemo({ slug }: { slug: string }) {
  const Component = DEMOS[slug];
  return Component ? <Component /> : null;
}
