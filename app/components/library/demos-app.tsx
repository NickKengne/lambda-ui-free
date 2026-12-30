"use client";

import type { ComponentType } from "react";
import { Analytics01Icon, Archive02Icon, Calendar03Icon, Delete02Icon, Folder01Icon, Globe02Icon, InboxIcon, Location01Icon, Mail01Icon, Notification03Icon, PaintBoardIcon, Settings01Icon, SmartPhone01Icon, Task01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Avatar } from "@/components/lambda/avatar";
import { Badge } from "@/components/lambda/badge";
import { BillingOverview } from "@/components/lambda/billing-overview";
import { BrandLogo } from "@/components/lambda/brand-logo";
import { Button } from "@/components/lambda/button";
import { CancelFlow } from "@/components/lambda/cancel-flow";
import { Checkbox } from "@/components/lambda/checkbox";
import { ChipGroup } from "@/components/lambda/chip-group";
import { FeedbackBoard, type Feedback } from "@/components/lambda/feedback-board";
import { GoalTracker } from "@/components/lambda/goal-tracker";
import { Input } from "@/components/lambda/input";
import { InvitePeople } from "@/components/lambda/invite-people";
import { MultiStepForm } from "@/components/lambda/multi-step-form";
import { NotificationPreferences } from "@/components/lambda/notification-preferences";
import { OtpInput } from "@/components/lambda/otp-input";
import { PageHeader } from "@/components/lambda/page-header";
import { ProfilePage } from "@/components/lambda/profile-page";
import { RadioCards } from "@/components/lambda/radio-cards";
import { ReleaseReadiness, type ReleaseCheck } from "@/components/lambda/release-readiness";
import { RolesAndPermissions } from "@/components/lambda/roles-and-permissions";
import { SearchResults } from "@/components/lambda/search-results";
import { SecuritySettings, type Session } from "@/components/lambda/security-settings";
import { SelectionToolbar } from "@/components/lambda/selection-toolbar";
import { SettingsPage } from "@/components/lambda/settings-page";
import { Sidebar } from "@/components/lambda/sidebar";
import { SignUpForm } from "@/components/lambda/sign-up-form";
import { TaskBreakdown, type Task } from "@/components/lambda/task-breakdown";
import { TeamMembers, type Member } from "@/components/lambda/team-members";
import { TwoFactorSetup } from "@/components/lambda/two-factor-setup";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";
import { ISSUES } from "@/lib/library/fake";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { State, wait } from "./demo-kit";

/** Looks like a code, and opens nothing. */
function FakeQr() {
  const n = 25;
  const corner = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7);
  return (
    <svg role="img" aria-label="Sample QR code" viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" fill="currentColor">
      {Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]).filter(([x, y]) => !corner(x, y) && (x * 7 + y * 13 + x * y * 3 + ((x * x) ^ (y * 5))) % 5 < 2).map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />)}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => <path key={`${x}${y}`} fillRule="evenodd" d={`M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z`} />)}
    </svg>
  );
}

const RESULTS = [
  { id: "1", type: "Issues", title: "Explain how to restore a purchase", excerpt: "People change phones and think their purchase is lost. The restore button is two screens away.", path: "LAM-143", date: "Dec 21", icon: <BrandLogo brand="linear" /> },
  { id: "2", type: "Docs", title: "Restore a purchase", excerpt: "Call restore from a button, never when the app opens. The store answers with every purchase of the account.", path: "Handbook, Billing", date: "Dec 14", icon: <BrandLogo brand="notion" /> },
  { id: "3", type: "Code", title: "restore-purchase.ts", excerpt: "Asks the store for each purchase, then unlocks the templates.", path: "lambda/app, src/billing", date: "Dec 12", icon: <BrandLogo brand="github" /> },
  { id: "4", type: "Messages", title: "Purchase lost after an update", excerpt: "Tom: the restore works, but the purchase shows only after a restart.", path: "#support", date: "Dec 9", icon: <BrandLogo brand="slack" /> },
];

const TASKS: Task[] = [
  { id: "1", title: "Save templates on the phone", hours: 0, owner: "Leo Park", children: [{ id: "1a", title: "Local storage", hours: 4, done: true }, { id: "1b", title: "Limit the size", hours: 2, done: true }, { id: "1c", title: "Clean old files", hours: 3 }] },
  { id: "2", title: "Sync when back online", hours: 0, owner: "Tom Reed", children: [{ id: "2a", title: "Queue of changes", hours: 6 }, { id: "2b", title: "Two people, same template", hours: 5 }] },
  { id: "3", title: "Offline badge", hours: 2, done: true, owner: "Maya Cole" },
  { id: "4", title: "Write the help page", hours: 2, owner: "Ines Roy" },
];

const COLUMNS = [{ id: "new", label: "New", color: "#8a8f98" }, { id: "planned", label: "Planned", color: "#7c78e0" }, { id: "building", label: "Building", color: "#f0b429" }];
const src = (name: string, brand: "slack" | "intercom" | "x" | "gmail") => ({ name, logo: <BrandLogo brand={brand} /> });
const FEEDBACK: Feedback[] = [
  { id: "1", column: "new", title: "Export a screen to Figma", person: "Ines Roy", votes: 41, source: src("Intercom", "intercom") },
  { id: "2", column: "new", title: "Show prices in my currency", person: "Sam Fox", votes: 18, source: src("Gmail", "gmail") },
  { id: "3", column: "planned", title: "Dark version of receipts", person: "Leo Park", votes: 64, source: src("Slack", "slack") },
  { id: "4", column: "planned", title: "Search inside a template", person: "Maya Cole", votes: 27, source: src("X", "x") },
  { id: "5", column: "building", title: "Open templates offline", person: "Tom Reed", votes: 112, source: src("Intercom", "intercom") },
];

const CHECKS: ReleaseCheck[] = [
  { id: "tests", label: "Tests", detail: "412 passed in 3 minutes", state: "passed", required: true, owner: "Tom Reed" },
  { id: "crash", label: "Beta without a crash", detail: "99.8% of 1,240 sessions", state: "passed", required: true, owner: "Leo Park" },
  { id: "shots", label: "Store pictures", detail: "French is missing", state: "failed", required: true, owner: "Maya Cole" },
  { id: "notes", label: "Release notes", detail: "Written in 4 languages", state: "passed", required: true, owner: "Ines Roy" },
  { id: "post", label: "Post for launch day", detail: "Draft ready to read", state: "waiting", owner: "Ana Silva" },
];

const SESSIONS: Session[] = [
  { id: "1", device: "MacBook Pro", browser: "Safari", place: "Lisbon, Portugal", seen: "now", current: true },
  { id: "2", device: "iPhone 17", browser: "Lambda app", place: "Lisbon, Portugal", seen: "2 hours ago", phone: true },
  { id: "3", device: "Windows PC", browser: "Edge", place: "Porto, Portugal", seen: "6 days ago" },
];

const MEMBERS: Member[] = [
  { id: "1", name: "Ana Silva", email: "ana@lambda.test", role: "Owner", seen: "Active now" },
  { id: "2", name: "Leo Park", email: "leo@lambda.test", role: "Admin", seen: "2 hours ago" },
  { id: "3", name: "Maya Cole", email: "maya@lambda.test", role: "Member", seen: "Yesterday" },
  { id: "4", name: "Tom Reed", email: "tom@lambda.test", role: "Member", seen: "Dec 18" },
  { id: "5", name: "Sam Fox", email: "sam@lambda.test", role: "Member", pending: true },
];

const icon = (i: typeof InboxIcon) => <HugeiconsIcon icon={i} aria-hidden />;

const DEMOS: Record<string, ComponentType> = {
  sidebar: () => (
    <State of="mobile">{(page, set) => (
      <div className="flex h-[440px] w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-background">
        <Sidebar
          workspace={{ name: "Lambda", logo: <LogoMark className="size-5" /> }}
          value={page}
          onValueChange={set}
          groups={[
            { items: [{ id: "inbox", label: "Inbox", icon: InboxIcon, count: 3 }, { id: "tasks", label: "My tasks", icon: Task01Icon }, { id: "calendar", label: "Calendar", icon: Calendar03Icon }] },
            { label: "Workspace", items: [{ id: "projects", label: "Projects", icon: Folder01Icon, children: [{ id: "mobile", label: "Mobile" }, { id: "web", label: "Web" }, { id: "growth", label: "Growth" }] }, { id: "reports", label: "Reports", icon: Analytics01Icon }, { id: "people", label: "People", icon: UserGroupIcon }, { id: "settings", label: "Settings", icon: Settings01Icon }] },
          ]}
          footer={(small) => <button type="button" aria-label="Your account" className="flex h-9 w-full items-center gap-2 rounded-lg px-1.5 text-[13px] outline-none hover:bg-foreground/[.05] focus-visible:ring-2 focus-visible:ring-ring/40"><Avatar name="Ana Silva" size="sm" />{!small && "Ana Silva"}</button>}
        />
        <p className="grid min-w-0 flex-1 place-items-center p-4 text-[13px] capitalize text-muted-foreground">{page}</p>
      </div>
    )}</State>
  ),
  "page-header": () => (
    <State of={{ title: "Offline mode", tab: "issues" }}>{(v, set) => (
      <PageHeader
        title={v.title}
        onRename={(title) => set({ ...v, title })}
        breadcrumb={[{ label: "Projects", href: "#" }, { label: "Mobile", href: "#" }]}
        status={<Badge tone="success">On track</Badge>}
        meta={[<span key="a" className="flex items-center gap-1.5"><Avatar name="Leo Park" size="xs" />Leo Park</span>, "Due Jan 15", "9 of 21 done"]}
        actions={<><Button variant="secondary">Share</Button><Button>New issue</Button></>}
        tabs={[{ value: "overview", label: "Overview" }, { value: "issues", label: "Issues", count: 12 }, { value: "docs", label: "Docs", count: 4 }, { value: "activity", label: "Activity" }]}
        tab={v.tab}
        onTabChange={(tab) => set({ ...v, tab })}
      />
    )}</State>
  ),
  "selection-toolbar": () => (
    <State of={{ ids: ["LAM-139", "LAM-137"], gone: [] as string[] }}>{(v, set) => {
      const remove = (word: string) => () => { const ids = v.ids; set((now) => ({ ids: [], gone: [...now.gone, ...ids] })); undoToast({ title: `${ids.length} ${ids.length > 1 ? "issues" : "issue"} ${word}`, onUndo: () => set((now) => ({ ...now, gone: now.gone.filter((g) => !ids.includes(g)) })) }); };
      return (
        <div className="relative w-full max-w-xl overflow-hidden rounded-xl border border-border bg-background pb-16">
          <ul className="divide-y divide-border">{ISSUES.slice(0, 6).filter((i) => !v.gone.includes(i.id)).map((i) => <li key={i.id} className="px-4 py-2.5"><Checkbox label={i.title} checked={v.ids.includes(i.id)} onCheckedChange={(on) => set({ ...v, ids: on === true ? [...v.ids, i.id] : v.ids.filter((x) => x !== i.id) })} /></li>)}</ul>
          <SelectionToolbar count={v.ids.length} noun={["issue", "issues"]} onClear={() => set({ ...v, ids: [] })} actions={[{ label: "Archive", icon: Archive02Icon, onSelect: remove("archived") }, { label: "Move", icon: Folder01Icon, onSelect: remove("moved") }, { label: "Delete", icon: Delete02Icon, danger: true, onSelect: remove("deleted") }]} />
        </div>
      );
    }}</State>
  ),
  "search-results": () => <State of="restore purchase">{(q, set) => <SearchResults className="max-w-xl" query={q} onQueryChange={set} results={RESULTS} />}</State>,
  "task-breakdown": () => <State of={TASKS}>{(v, set) => <TaskBreakdown className="max-w-lg" title="Offline mode" tasks={v} onTasksChange={set} />}</State>,
  "goal-tracker": () => (
    <GoalTracker className="max-w-xl" period="First quarter" elapsed={0.46} goals={[
      { id: "1", title: "Teams that pay", owner: "Ana Silva", start: 120, current: 186, target: 240 },
      { id: "2", title: "Cold start, in milliseconds", owner: "Tom Reed", start: 1900, current: 900, target: 1000 },
      { id: "3", title: "Templates in the library", owner: "Maya Cole", start: 80, current: 96, target: 125 },
      { id: "4", title: "Answers in under an hour", owner: "Ines Roy", start: 0.62, current: 0.65, target: 0.9, format: (n) => `${Math.round(n * 100)}%` },
    ]} />
  ),
  "feedback-board": () => <State of={FEEDBACK}>{(v, set) => <FeedbackBoard columns={COLUMNS} items={v} onMove={(id, column) => set(v.map((i) => (i.id === id ? { ...i, column } : i)))} />}</State>,
  "release-readiness": () => (
    <State of={CHECKS}>{(v, set) => {
      const to = (id: string, state: ReleaseCheck["state"], detail: string) => set((now) => now.map((c) => (c.id === id ? { ...c, state, detail } : c)));
      return <ReleaseReadiness className="max-w-lg" version="2.4" onShip={() => wait(1200)} checks={v.map((c) => (c.id === "shots" ? { ...c, action: { label: "Fix", onSelect: () => { to("shots", "running", "Uploading the French ones"); setTimeout(() => to("shots", "passed", "5 languages"), 1400); } } } : c))} />;
    }}</State>
  ),
  "sign-up-form": () => <SignUpForm logo={<LogoMark className="size-9" />} title="Create your account" providers={[{ name: "Google", icon: <BrandLogo brand="google" />, onSelect: () => {} }, { name: "GitHub", icon: <BrandLogo brand="github" />, onSelect: () => {} }]} onSubmit={() => wait(900).then(() => { toast({ title: "Account created", tone: "success" }); })} terms={<>By continuing, you accept the <a href="#">terms</a>.</>} />,
  "otp-input": () => <div className="grid justify-items-center gap-3"><OtpInput label="Code sent to ana@lambda.test" onResend={() => toast({ title: "New code sent", description: "Check your inbox.", tone: "success" })} onComplete={async (code) => { await wait(800); if (code !== "123456") throw new Error("Wrong code. Here, try 123456."); }} /></div>,
  "two-factor-setup": () => <TwoFactorSetup className="max-w-lg" qr={<FakeQr />} secret="K4VQ 9T2M XE7R 3WLD" onVerify={async (code) => { await wait(700); if (code !== "123456") throw new Error("Wrong code. Here, try 123456."); }} recoveryCodes={["7f3k-92qd", "m4xp-81tz", "q9wn-55ch", "b2rj-70ke", "t6vd-13ys", "h8gl-46fa"]} onFinish={() => toast({ title: "Two-factor sign in is on", tone: "success" })} />,
  "multi-step-form": () => (
    <State of={{ name: "", kind: "app", tools: ["GitHub"] }}>{(v, set) => (
      <MultiStepForm className="max-w-lg" label="New project" submitLabel="Create project" onSubmit={() => wait(900)} done={<><p className="font-medium">{v.name} is ready</p><p className="mt-1 text-muted-foreground">Your first screen is waiting.</p></>} steps={[
        { id: "name", title: "Name your project", check: () => (v.name.trim() ? undefined : "Give it a name first."), content: <Input label="Project name" placeholder="Trail notes" value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} /> },
        { id: "kind", title: "What are you building?", content: <RadioCards aria-label="Kind" value={v.kind} onValueChange={(kind) => set({ ...v, kind })} options={[{ value: "app", label: "A mobile app", description: "iOS and Android, with Expo" }, { value: "site", label: "A site", description: "Next.js and Tailwind" }]} /> },
        { id: "tools", title: "Connect your tools", description: "You can add more later.", content: <ChipGroup aria-label="Tools" defaultValue={v.tools} options={["GitHub", "Figma", "Slack", "Linear"].map((t) => ({ value: t, label: t }))} /> },
      ]} />
    )}</State>
  ),
  "settings-page": () => (
    <SettingsPage className="max-w-3xl" onSave={() => wait(800).then(() => { toast({ title: "Settings saved", tone: "success" }); })} values={{ name: "Lambda", url: "lambda", language: "en", digest: true, theme: "system", dense: false, motion: true, mentions: true, updates: false }} sections={[
      { id: "general", title: "General", icon: Settings01Icon, description: "Everyone in the workspace sees this.", rows: [{ id: "name", label: "Workspace name", type: "text" }, { id: "url", label: "Address", description: "lambda.test/your-address", type: "text" }, { id: "language", label: "Language", type: "select", options: [{ value: "en", label: "English" }, { value: "fr", label: "French" }, { value: "pt", label: "Portuguese" }] }, { id: "digest", label: "Weekly summary", description: "Every Monday at 9", type: "switch" }] },
      { id: "look", title: "Appearance", icon: PaintBoardIcon, description: "Only for you.", rows: [{ id: "theme", label: "Theme", type: "select", options: [{ value: "system", label: "Same as my computer" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }] }, { id: "dense", label: "Smaller rows", type: "switch" }, { id: "motion", label: "Animations", type: "switch" }] },
      { id: "alerts", title: "Notifications", icon: Notification03Icon, rows: [{ id: "mentions", label: "When someone mentions me", type: "switch" }, { id: "updates", label: "Product news", type: "switch" }] },
    ]} />
  ),
  "security-settings": () => <State of={{ list: SESSIONS, two: false }}>{(v, set) => <SecuritySettings className="max-w-xl" passwordChanged="3 months ago" onChangePassword={() => toast({ title: "Opens your form" })} twoFactor={v.two} onTwoFactor={() => set({ ...v, two: !v.two })} sessions={v.list} onRevoke={async (ids) => { await wait(700); set((now) => ({ ...now, list: now.list.filter((s) => !ids.includes(s.id)) })); toast({ title: ids.length > 1 ? `${ids.length} devices signed out` : `${v.list.find((s) => s.id === ids[0])?.device} signed out`, tone: "success" }); }} />}</State>,
  "notification-preferences": () => (
    <State of={["assigned:email", "assigned:push", "assigned:slack", "mention:push", "mention:slack", "review:slack", "invoice:email"]}>{(v, set) => (
      <NotificationPreferences className="max-w-2xl" value={v} onValueChange={set} channels={[{ id: "email", label: "Email", icon: icon(Mail01Icon) }, { id: "push", label: "Phone", icon: icon(SmartPhone01Icon) }, { id: "slack", label: "Slack", icon: <BrandLogo brand="slack" /> }]} groups={[
        { label: "Issues", events: [{ id: "assigned", label: "Assigned to me" }, { id: "mention", label: "Someone mentions me" }, { id: "review", label: "A review is asked", description: "Only on your teams" }] },
        { label: "Account", events: [{ id: "invoice", label: "New invoice" }, { id: "login", label: "Sign in from a new device", description: "Email stays on, to protect you", locked: ["email"] }] },
      ]} />
    )}</State>
  ),
  "billing-overview": () => <BillingOverview className="max-w-xl" plan={{ name: "Team, 8 seats", price: "$96 per month", renews: "January 12" }} usage={[{ label: "Seats", used: 8, limit: 10 }, { label: "Preview builds", used: 463, limit: 500 }, { label: "Storage", used: 21, limit: 50, format: (n) => `${n} GB` }]} card={{ brand: "Visa", last4: "4242", expires: "08/28", logo: <BrandLogo brand="visa" mono className="text-[#1a1f71] dark:text-white" /> }} invoices={[{ id: "INV-0218", date: "Dec 12", amount: "$96.00", status: "Paid" }, { id: "INV-0197", date: "Nov 12", amount: "$96.00", status: "Paid" }, { id: "INV-0174", date: "Oct 12", amount: "$84.00", status: "Failed" }]} onChangePlan={() => toast({ title: "Opens your plans" })} onChangeCard={() => toast({ title: "Opens your payment form" })} onDownload={(id) => toast({ title: "Download started", description: `${id}.pdf`, tone: "success" })} />,
  "cancel-flow": () => <CancelFlow className="max-w-md" plan="Team" until="January 12" onAccept={() => {}} onCancel={() => wait(900)} onKeep={() => toast({ title: "You kept your plan", description: "Nothing changed." })} reasons={[{ id: "price", label: "It costs too much", offer: { title: "Two of your seats are empty", text: "Nobody has used them since October. Remove them and pay $72 instead of $96, from today.", action: "Remove 2 seats" } }, { id: "pause", label: "I do not need it right now", offer: { title: "Pause for three months", text: "You pay nothing and keep your projects. It starts again on April 12, and we write to you a week before.", action: "Pause my plan" } }, { id: "missing", label: "Something is missing" }, { id: "done", label: "My project is finished" }]} />,
  "team-members": () => <State of={MEMBERS}>{(v, set) => <TeamMembers className="max-w-xl" me="1" members={v} roles={["Admin", "Member", "Guest"]} onRoleChange={(id, role) => set(v.map((m) => (m.id === id ? { ...m, role } : m)))} onRemove={(id) => { const m = v.find((x) => x.id === id); set(v.filter((x) => x.id !== id)); toast({ title: m?.pending ? "Invite canceled" : `${m?.name} was removed`, tone: "success" }); }} onInvite={() => toast({ title: "Opens your invite form" })} />}</State>,
  "invite-people": () => <InvitePeople className="max-w-md" seatsLeft={4} members={["leo@lambda.test"]} link="lambda.test/join/x7k2-m9pd" roles={[{ value: "member", label: "Member", description: "Works on projects" }, { value: "admin", label: "Admin", description: "Also manages people" }]} onInvite={() => wait(900)} />,
  "roles-and-permissions": () => <RolesAndPermissions className="max-w-2xl" onSave={() => wait(800)} roles={[{ id: "admin", name: "Admin", people: 2, locked: true }, { id: "member", name: "Member", people: 9 }, { id: "guest", name: "Guest", people: 1 }]} value={["member:edit", "member:publish", "member:see", "guest:see"]} groups={[{ label: "Projects", permissions: [{ id: "see", label: "See projects" }, { id: "edit", label: "Change screens" }, { id: "publish", label: "Publish a version", description: "Goes live for customers" }] }, { label: "Workspace", permissions: [{ id: "invite", label: "Invite people" }, { id: "billing", label: "Change the plan" }] }]} />,
  "profile-page": () => (
    <ProfilePage className="max-w-xl" name="Ana Silva" handle="@ana" presence="online" bio="Leads the mobile app. Likes short meetings, long walks and buttons that answer right away." cover={<svg viewBox="0 0 600 112" preserveAspectRatio="xMidYMid slice"><rect width="600" height="112" fill="#5b63d3" /><path d="M0 112C140 20 260 120 380 58S540 10 600 34v78z" fill="#7f86e4" /><path d="M0 112c120-52 210 4 330-22s190-34 270-18v40z" fill="#a9aef0" /></svg>} facts={[{ icon: Location01Icon, label: "Lisbon" }, { icon: Calendar03Icon, label: "Here since 2024" }, { icon: Globe02Icon, label: "ana.test", href: "#" }]} stats={[{ label: "Issues closed", value: "128" }, { label: "Reviews", value: "64" }, { label: "Projects", value: "7" }]} actions={<><Button variant="secondary">Message</Button><Button>Follow</Button></>}
      sections={[{ title: "Working on", content: <ul className="grid gap-2.5">{ISSUES.slice(0, 3).map((i) => <li key={i.id} className="flex gap-3"><span className="w-16 tabular-nums text-muted-foreground">{i.id}</span><span className="truncate">{i.title}</span></li>)}</ul> }]} />
  ),
};

export default function AppDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
