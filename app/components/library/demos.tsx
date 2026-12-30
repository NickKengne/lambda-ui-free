"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Folder01Icon, Archive02Icon, ArrowRight02Icon, Copy01Icon, Delete02Icon, File02Icon, GitPullRequestIcon, InboxIcon, Layers01Icon, Link02Icon, Mail01Icon, Message01Icon, MoreHorizontalIcon, Notification03Icon, PencilEdit02Icon, PlusSignIcon, RecordIcon, Settings01Icon, TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon, TextBoldIcon, TextItalicIcon, TextUnderlineIcon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import type { DateRange } from "react-day-picker";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { INVOICES, ISSUES, LABELS, NOTIFICATIONS, PEOPLE, TEAMS, TODAY } from "@/lib/library/fake";
import { Accordion } from "@/components/lambda/accordion";
import { ActionButton } from "@/components/lambda/action-button";
import { AvatarGroup } from "@/components/lambda/avatar-group";
import { Badge } from "@/components/lambda/badge";
import { Button } from "@/components/lambda/button";
import { Checkbox } from "@/components/lambda/checkbox";
import { CopyButton } from "@/components/lambda/copy-button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/lambda/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/lambda/dropdown-menu";
import { HoldToConfirm } from "@/components/lambda/hold-to-confirm";
import { Input } from "@/components/lambda/input";
import { PasswordField } from "@/components/lambda/password-field";
import { Progress } from "@/components/lambda/progress";
import { RadioCards } from "@/components/lambda/radio-cards";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { Select } from "@/components/lambda/select";
import { Slider } from "@/components/lambda/slider";
import { Switch } from "@/components/lambda/switch";
import { Tabs } from "@/components/lambda/tabs";
import { Textarea } from "@/components/lambda/textarea";
import { toast } from "@/components/lambda/toast";
import { Tooltip } from "@/components/lambda/tooltip";
import { Alert } from "@/components/lambda/alert";
import { Avatar } from "@/components/lambda/avatar";
import { BrandLogo } from "@/components/lambda/brand-logo";
import { Breadcrumb } from "@/components/lambda/breadcrumb";
import { Calendar } from "@/components/lambda/calendar";
import { ChipGroup } from "@/components/lambda/chip-group";
import { Combobox } from "@/components/lambda/combobox";
import { CommandPalette } from "@/components/lambda/command-palette";
import { ContextMenu } from "@/components/lambda/context-menu";
import { DataTable } from "@/components/lambda/data-table";
import { DatePicker } from "@/components/lambda/date-picker";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/lambda/drawer";
import { EmptyState } from "@/components/lambda/empty-state";
import { InlineEdit } from "@/components/lambda/inline-edit";
import { IssueList } from "@/components/lambda/issue-list";
import { IssueTracker } from "@/components/lambda/issue-tracker";
import { Kbd } from "@/components/lambda/kbd";
import { LoginForm } from "@/components/lambda/login-form";
import { MetricCard } from "@/components/lambda/metric-card";
import { MultiSelect } from "@/components/lambda/multi-select";
import { NotificationCenter } from "@/components/lambda/notification-center";
import { NumberField } from "@/components/lambda/number-field";
import { Pagination } from "@/components/lambda/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { RadioGroup } from "@/components/lambda/radio-group";
import { SearchField } from "@/components/lambda/search-field";
import { ShortcutRecorder } from "@/components/lambda/shortcut-recorder";
import { Skeleton } from "@/components/lambda/skeleton";
import { SplitButton } from "@/components/lambda/split-button";
import { StatusDot } from "@/components/lambda/status-dot";
import { Stepper } from "@/components/lambda/stepper";
import { TagInput } from "@/components/lambda/tag-input";
import { TextShimmer } from "@/components/lambda/text-shimmer";
import { Timeline } from "@/components/lambda/timeline";
import { ToggleGroup } from "@/components/lambda/toggle-group";
import { UsageMeter } from "@/components/lambda/usage-meter";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { BarChart } from "@/components/lambda/bar-chart";
import { DonutChart } from "@/components/lambda/donut-chart";
import { FunnelChart } from "@/components/lambda/funnel-chart";
import { Gauge } from "@/components/lambda/gauge";
import { InViewTitle } from "@/components/lambda/in-view-title";
import { LineChart } from "@/components/lambda/line-chart";
import { Reactions } from "@/components/lambda/reactions";
import { Sparkline } from "@/components/lambda/sparkline";
import { TextMorph } from "@/components/lambda/text-morph";
import { TextReveal } from "@/components/lambda/text-reveal";
import { WaffleChart } from "@/components/lambda/waffle-chart";
import { WaveText } from "@/components/lambda/wave-text";
import { CodeBlock } from "@/components/lambda/code-block";
import { TreeView } from "@/components/lambda/tree-view";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** `extra` rows are left out of the small gallery cards. */
function Row({ title, extra, children }: { title: string; extra?: boolean; children: ReactNode }) {
  return (
    <div data-extra={extra || undefined} className="grid justify-items-center gap-3">
      <p className="text-xs text-muted-foreground">{title}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>
    </div>
  );
}

function ButtonDemo() {
  return (
    <div className="grid gap-7">
      <Row title="Styles">
        <Button>Save changes</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Delete</Button>
      </Row>
      <Row title="Sizes and icons" extra>
        <Button size="sm" variant="secondary">Small</Button>
        <Button variant="secondary"><HugeiconsIcon icon={PlusSignIcon} aria-hidden /> New issue</Button>
        <Button>Continue <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden /></Button>
        <Button size="icon" variant="ghost" aria-label="More"><HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden /></Button>
        <Button size="lg" variant="secondary">Large</Button>
      </Row>
      <Row title="States" extra>
        <Button loading>Saving</Button>
        <Button variant="secondary" disabled>Disabled</Button>
      </Row>
    </div>
  );
}

function ActionButtonDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <ActionButton action={() => wait(1400)} pendingLabel="Publishing" successLabel="Published">
        Publish
      </ActionButton>
      <ActionButton
        variant="secondary"
        action={() => wait(1200).then(() => Promise.reject(new Error("demo")))}
        pendingLabel="Sending"
      >
        This one fails
      </ActionButton>
    </div>
  );
}

function CopyButtonDemo() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-background pl-3">
      <code className="text-[13px] text-foreground">lambda.link/x7f2</code>
      <CopyButton value="lambda.link/x7f2" />
    </div>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(24);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + 19))), 1400);
    return () => clearInterval(timer);
  }, []);
  return <Progress label="Uploading 12 screens" value={value} className="max-w-sm" />;
}

function SwitchDemo() {
  return (
    <div className="grid w-full max-w-xs gap-3.5">
      {[["Push notifications", true], ["Weekly summary", false]].map(([label, on]) => (
        <div key={String(label)} className="flex items-center justify-between text-[13px] text-foreground">
          {label}
          <Switch aria-label={String(label)} defaultChecked={!!on} />
        </div>
      ))}
    </div>
  );
}

function CalendarDemo() {
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(2026, 11, 8), to: new Date(2026, 11, 12) });
  return (
    <div className="rounded-[10px] border border-border bg-background p-3">
      <Calendar mode="range" selected={range} onSelect={setRange} today={TODAY} defaultMonth={TODAY} />
    </div>
  );
}

/** A quiet card, so charts sit on the surface their colors were checked on. */
const Panel = ({ children, className = "max-w-xl" }: { children: ReactNode; className?: string }) => (
  <div className={`w-full rounded-xl border border-border bg-background p-4 ${className}`}>{children}</div>
);

const usd = (value: number) => (value >= 1000 ? `$${+(value / 1000).toFixed(1)}K` : `$${value}`);

function GaugeDemo() {
  const [value, setValue] = useState([64]);
  return (
    <div className="grid w-full max-w-60 justify-items-center gap-6">
      <Gauge label="API usage" value={value[0]} warnAt={75} dangerAt={90} />
      <Slider aria-label="API usage" value={value} onValueChange={setValue} />
    </div>
  );
}

function CounterDemo() {
  const [value, setValue] = useState(12480);
  return (
    <div className="grid justify-items-center gap-5">
      <AnimatedCounter value={value} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="text-4xl font-medium tracking-tight text-foreground" />
      <Button variant="secondary" onClick={() => setValue((v) => v + 129)}>New sale, $129</Button>
    </div>
  );
}

function MorphDemo() {
  const [following, setFollowing] = useState(false);
  return (
    <Button size="lg" variant={following ? "secondary" : "primary"} onClick={() => setFollowing((v) => !v)}>
      <TextMorph className="text-current">{following ? "Following" : "Follow"}</TextMorph>
    </Button>
  );
}

const folder = <HugeiconsIcon icon={Folder01Icon} />;
const file = <HugeiconsIcon icon={File02Icon} />;

const DEMOS: Record<string, ComponentType> = {
  button: ButtonDemo,
  "action-button": ActionButtonDemo,
  "copy-button": CopyButtonDemo,
  "hold-to-confirm": () => <HoldToConfirm onConfirm={() => {}}>Hold to delete</HoldToConfirm>,
  input: () => (
    <div className="grid w-full max-w-xs gap-5">
      <Input label="Email" type="email" placeholder="you@example.com" icon={<HugeiconsIcon icon={Mail01Icon} />} hint="We only use it for receipts." />
      <Input label="Username" defaultValue="nick k" error="Spaces are not allowed." />
    </div>
  ),
  "password-field": () => (
    <div className="w-full max-w-xs">
      <PasswordField label="New password" placeholder="At least 8 characters" />
    </div>
  ),
  textarea: () => (
    <div className="w-full max-w-xs">
      <Textarea label="Bio" maxLength={160} defaultValue="I build mobile apps with Expo." />
    </div>
  ),
  select: () => (
    <div className="w-full max-w-xs">
      <Select
        aria-label="Role"
        defaultValue="editor"
        options={[
          { value: "viewer", label: "Viewer", description: "Can look, not touch" },
          { value: "editor", label: "Editor", description: "Can change content" },
          { value: "admin", label: "Admin", description: "Can manage people" },
          { value: "owner", label: "Owner", description: "Only one per team", disabled: true },
        ]}
      />
    </div>
  ),
  checkbox: () => (
    <div className="grid gap-4">
      <Checkbox defaultChecked label="Product updates" description="One email a month." />
      <Checkbox label="Tips and tutorials" description="Now and then." />
      <Checkbox checked="indeterminate" label="All channels" />
    </div>
  ),
  "radio-cards": () => (
    <RadioCards
      aria-label="Shipping"
      defaultValue="express"
      className="max-w-sm"
      options={[
        { value: "standard", label: "Standard", description: "3 to 5 days", meta: "$0" },
        { value: "express", label: "Express", description: "Tomorrow before noon", meta: "$12" },
      ]}
    />
  ),
  switch: SwitchDemo,
  "segmented-control": () => (
    <SegmentedControl
      aria-label="Period"
      defaultValue="week"
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  ),
  slider: () => (
    <div className="grid w-full max-w-xs gap-8">
      <Slider aria-label="Volume" defaultValue={[60]} format={(v) => `${v}%`} />
      <Slider aria-label="Price" defaultValue={[25, 70]} format={(v) => `$${v}`} />
    </div>
  ),
  tabs: () => (
    <Tabs
      aria-label="Project"
      className="max-w-sm"
      tabs={[
        { value: "overview", label: "Overview", content: "Three screens shipped this week, two waiting for review." },
        { value: "activity", label: "Activity", content: "Ana updated the paywall 12 minutes ago." },
        { value: "settings", label: "Settings", content: "Visible to everyone on the team." },
      ]}
    />
  ),
  "dropdown-menu": () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">
          Options <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Paywall v2</DropdownMenuLabel>
        <DropdownMenuItem icon={<HugeiconsIcon icon={PencilEdit02Icon} />} shortcut="E">Rename</DropdownMenuItem>
        <DropdownMenuItem icon={<HugeiconsIcon icon={Copy01Icon} />} shortcut="⌘D">Duplicate</DropdownMenuItem>
        <DropdownMenuItem icon={<HugeiconsIcon icon={Archive02Icon} />}>Archive</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<HugeiconsIcon icon={Delete02Icon} />} danger>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  accordion: () => (
    <Accordion
      defaultOpen={0}
      className="max-w-sm"
      items={[
        { title: "Can I cancel?", content: "Yes, at any time, from your account page." },
        { title: "Do you offer refunds?", content: "Within 14 days, no questions asked." },
        { title: "Is there a team plan?", content: "Not yet." },
      ]}
    />
  ),
  progress: ProgressDemo,
  badge: () => (
    <div className="flex max-w-xs flex-wrap justify-center gap-2.5">
      <Badge>Draft</Badge>
      <Badge tone="info" >In review</Badge>
      <Badge tone="success" >Live</Badge>
      <Badge tone="warning" >Expiring</Badge>
      <Badge tone="danger" >Failed</Badge>
      <Badge tone="violet">Design</Badge>
    </div>
  ),
  "avatar-group": () => (
    <AvatarGroup
      people={PEOPLE.map((name) => ({ name }))}
    />
  ),
  dialog: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Rename project</Button>
      </DialogTrigger>
      <DialogContent
        title="Rename project"
        description="Everyone on the team will see the new name."
        footer={
          <>
            <DialogClose asChild><Button variant="secondary">Cancel</Button></DialogClose>
            <DialogClose asChild><Button>Save</Button></DialogClose>
          </>
        }
      >
        <Input label="Name" defaultValue="Paywall v2" />
      </DialogContent>
    </Dialog>
  ),
  tooltip: () => (
    <div className="flex gap-3">
      <Tooltip content="New screen" shortcut="N">
        <Button size="icon" aria-label="New screen"><HugeiconsIcon icon={PlusSignIcon} aria-hidden /></Button>
      </Tooltip>
      <Tooltip content="Archive" side="bottom">
        <Button size="icon" variant="secondary" aria-label="Archive"><HugeiconsIcon icon={Archive02Icon} aria-hidden /></Button>
      </Tooltip>
    </div>
  ),
  toast: () => (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        onClick={() =>
          toast({ title: "Project archived", tone: "success", action: { label: "Undo", onClick: () => {} } })
        }
      >
        Archive
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: "Upload failed", description: "Check your connection and try again.", tone: "error" })}
      >
        Show an error
      </Button>
    </div>
  ),
  "split-button": () => (
    <div className="flex flex-wrap justify-center gap-3">
      <SplitButton actions={[{ label: "Create and add another", icon: <HugeiconsIcon icon={PlusSignIcon} /> }, { label: "Save as draft", icon: <HugeiconsIcon icon={File02Icon} /> }]}>Create issue</SplitButton>
      <SplitButton variant="primary" actions={[{ label: "Squash and merge" }, { label: "Rebase and merge" }]}>Merge</SplitButton>
    </div>
  ),
  "context-menu": () => (
    <ContextMenu
      className="grid h-36 w-full max-w-sm place-items-center rounded-[10px] border border-dashed border-foreground/20 text-[13px] text-muted-foreground"
      items={[
        { label: "Rename", icon: <HugeiconsIcon icon={PencilEdit02Icon} />, shortcut: "R" },
        { label: "Copy link", icon: <HugeiconsIcon icon={Link02Icon} />, shortcut: "⌘L" },
        { label: "Archive", icon: <HugeiconsIcon icon={Archive02Icon} /> },
        "separator",
        { label: "Delete", icon: <HugeiconsIcon icon={Delete02Icon} />, danger: true },
      ]}
    >
      Right click or long press
    </ContextMenu>
  ),
  kbd: () => (
    <div className="grid w-full max-w-60 gap-3 text-[13px] text-foreground">
      {([["Command menu", ["⌘", "K"]], ["New issue", ["C"]], ["Assign to me", ["⇧", "A"]]] as const).map(([label, keys]) => (
        <div key={label} className="flex items-center justify-between">{label} <Kbd keys={[...keys]} /></div>
      ))}
    </div>
  ),
  "search-field": () => <div className="w-full max-w-xs"><SearchField placeholder="Search issues" hotkey="/" /></div>,
  "inline-edit": () => (
    <div className="w-full max-w-xs">
      <InlineEdit aria-label="Issue title" defaultValue="Paywall flashes before prices load" />
      <p className="mt-1 px-2 text-xs text-muted-foreground">Opened by Ana Silva, 2 days ago</p>
    </div>
  ),
  "number-field": () => (
    <div className="flex flex-wrap gap-6">
      <NumberField label="Seats" defaultValue={5} min={1} max={50} />
      <NumberField label="Trial days" defaultValue={14} min={0} step={7} />
    </div>
  ),
  "tag-input": () => <TagInput label="Keywords" defaultValue={["expo", "paywall", "ios"]} className="max-w-xs" />,
  "shortcut-recorder": () => (
    <div className="grid w-full max-w-xs gap-3">
      <ShortcutRecorder label="Quick capture" defaultValue={["⌘", "J"]} />
      <ShortcutRecorder label="Focus mode" />
    </div>
  ),
  popover: () => (
    <Popover>
      <PopoverTrigger asChild><Button variant="secondary">Display</Button></PopoverTrigger>
      <PopoverContent className="grid gap-3">
        {["Priority", "Labels", "Due date"].map((label, i) => (
          <div key={label} className="flex items-center justify-between">{label} <Switch aria-label={label} defaultChecked={i < 2} /></div>
        ))}
      </PopoverContent>
    </Popover>
  ),
  combobox: () => (
    <Combobox
      aria-label="Assignee"
      placeholder="Assign to"
      searchPlaceholder="Search people"
      defaultValue="Ana Silva"
      className="max-w-60"
      options={PEOPLE.map((name) => ({ value: name, label: name, icon: <Avatar name={name} size="xs" /> }))}
    />
  ),
  "multi-select": () => <MultiSelect aria-label="Labels" placeholder="Add labels" defaultValue={["bug", "design"]} options={LABELS} className="max-w-xs" />,
  "chip-group": () => (
    <ChipGroup
      aria-label="Status"
      defaultValue={["open"]}
      options={[{ value: "open", label: "Open", count: 12 }, { value: "review", label: "In review", count: 4 }, { value: "done", label: "Done", count: 48 }]}
    />
  ),
  "radio-group": () => (
    <RadioGroup
      aria-label="Visibility"
      defaultValue="team"
      options={[
        { value: "workspace", label: "Workspace", description: "Everyone at Lambda" },
        { value: "team", label: "Team", description: "Only the Mobile team" },
        { value: "private", label: "Private", description: "Only people you invite" },
      ]}
    />
  ),
  "toggle-group": () => (
    <div className="flex flex-wrap gap-3">
      <ToggleGroup
        type="multiple"
        aria-label="Format"
        defaultValue={["bold"]}
        options={[{ value: "bold", label: "Bold", icon: <HugeiconsIcon icon={TextBoldIcon} /> }, { value: "italic", label: "Italic", icon: <HugeiconsIcon icon={TextItalicIcon} /> }, { value: "underline", label: "Underline", icon: <HugeiconsIcon icon={TextUnderlineIcon} /> }]}
      />
      <ToggleGroup
        type="single"
        aria-label="Alignment"
        defaultValue="left"
        options={[{ value: "left", label: "Left", icon: <HugeiconsIcon icon={TextAlignLeftIcon} /> }, { value: "center", label: "Center", icon: <HugeiconsIcon icon={TextAlignCenterIcon} /> }, { value: "right", label: "Right", icon: <HugeiconsIcon icon={TextAlignRightIcon} /> }]}
      />
    </div>
  ),
  calendar: CalendarDemo,
  "date-picker": () => (
    <DatePicker
      label="Due date"
      className="max-w-60"
      today={TODAY}
      defaultValue={new Date(2026, 11, 23)}
      presets={[{ label: "Tomorrow", date: new Date(2026, 11, 22) }, { label: "End of week", date: new Date(2026, 11, 25) }, { label: "Next week", date: new Date(2026, 11, 28) }]}
    />
  ),
  breadcrumb: () => <Breadcrumb items={[{ label: "Lambda", href: "#preview" }, { label: "Mobile", href: "#preview", icon: <HugeiconsIcon icon={Layers01Icon} /> }, { label: "LAM-142" }]} />,
  pagination: () => <Pagination total={24} defaultPage={6} />,
  drawer: () => (
    <Drawer>
      <DrawerTrigger asChild><Button variant="secondary">Open LAM-142</Button></DrawerTrigger>
      <DrawerContent
        title="LAM-142"
        description="Paywall flashes before prices load"
        footer={<><Button variant="ghost">Copy link</Button><Button>Mark as done</Button></>}
      >
        <dl className="grid grid-cols-[88px_1fr] items-center gap-y-3">
          <dt className="text-muted-foreground">Status</dt><dd><Badge tone="warning">In progress</Badge></dd>
          <dt className="text-muted-foreground">Assignee</dt><dd className="flex items-center gap-2"><Avatar name="Ana Silva" size="xs" /> Ana Silva</dd>
          <dt className="text-muted-foreground">Label</dt><dd><Badge tone="danger">Bug</Badge></dd>
        </dl>
        <p className="mt-5 leading-relaxed text-muted-foreground">On a slow connection the paywall shows empty prices for a moment. Keep the skeleton until products are ready.</p>
      </DrawerContent>
    </Drawer>
  ),
  alert: () => (
    <div className="grid w-full max-w-sm gap-2">
      <Alert tone="warning" title="Your trial ends in 3 days" action={<Button size="sm" variant="secondary">Upgrade</Button>}>Projects become read only after that.</Alert>
      <Alert tone="success" title="Build 214 is live on the App Store" />
      <Alert tone="danger" title="Payment failed">Update your card to keep your plan.</Alert>
    </div>
  ),
  skeleton: () => (
    <div className="grid w-full max-w-xs gap-4" aria-busy="true">
      {["w-40", "w-52", "w-32"].map((width) => (
        <div key={width} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="grid gap-2"><Skeleton className={`h-2.5 ${width}`} /><Skeleton className="h-2.5 w-24" /></div>
        </div>
      ))}
    </div>
  ),
  stepper: () => (
    <Stepper
      current={2}
      className="max-w-60"
      steps={[
        { title: "Create your workspace", description: "Lambda" },
        { title: "Connect GitHub", description: "3 repositories" },
        { title: "Invite your team", description: "Up to 5 people" },
        { title: "Create a first issue" },
      ]}
    />
  ),
  "usage-meter": () => (
    <div className="grid w-full max-w-xs gap-5">
      <UsageMeter label="Projects" used={6} limit={20} />
      <UsageMeter label="Storage" used={42} limit={50} unit="GB" />
      <UsageMeter label="API calls" used={9820} limit={10000} />
    </div>
  ),
  avatar: () => (
    <div className="flex items-center gap-4">
      <Avatar name="Sam Fox" size="sm" />
      <Avatar name="Ana Silva" presence="online" />
      <Avatar name="Leo Park" size="lg" presence="away" />
    </div>
  ),
  "status-dot": () => (
    <div className="grid gap-3">
      <StatusDot tone="success" live>All systems normal</StatusDot>
      <StatusDot tone="warning">Slower than usual</StatusDot>
      <StatusDot tone="danger">Payments are down</StatusDot>
      <StatusDot>Paused</StatusDot>
    </div>
  ),
  "metric-card": () => (
    <div className="grid w-full max-w-lg gap-3 sm:grid-cols-3">
      <MetricCard label="Active users" value="8,214" change={12.4} />
      <MetricCard label="Revenue" value="$24,380" change={6.1} />
      <MetricCard label="Churn" value="2.3%" change={-0.4} lowerIsBetter />
    </div>
  ),
  "empty-state": () => (
    <EmptyState
      icon={<HugeiconsIcon icon={InboxIcon} />}
      title="No issues assigned to you"
      description="When someone assigns you an issue, it shows up here."
      actions={<><Button><HugeiconsIcon icon={PlusSignIcon} aria-hidden /> New issue</Button><Button variant="ghost">Browse all</Button></>}
    />
  ),
  "data-table": () => (
    <DataTable
      caption="Invoices"
      rows={INVOICES}
      rowKey={(row) => row.id}
      className="max-w-xl"
      columns={[
        { key: "id", label: "Invoice", render: (row) => <span className="text-muted-foreground">{row.id}</span>, sortValue: (row) => row.id },
        { key: "customer", label: "Customer", render: (row) => row.customer, sortValue: (row) => row.customer },
        { key: "status", label: "Status", render: (row) => <StatusDot tone={row.status === "Paid" ? "success" : row.status === "Due" ? "warning" : "danger"}>{row.status}</StatusDot>, sortValue: (row) => row.status },
        { key: "date", label: "Date", render: (row) => <span className="text-muted-foreground">{row.date}</span> },
        { key: "amount", label: "Amount", align: "right", render: (row) => `$${row.amount.toLocaleString("en-US")}`, sortValue: (row) => row.amount },
      ]}
      selectionActions={(selected, clear) => (
        <>
          <Button size="sm" variant="ghost" onClick={clear}>Clear</Button>
          <Button size="sm" variant="secondary" onClick={clear}>Export ${selected.reduce((sum, row) => sum + row.amount, 0).toLocaleString("en-US")}</Button>
        </>
      )}
    />
  ),
  timeline: () => (
    <Timeline
      className="max-w-sm"
      events={[
        { id: "1", icon: <HugeiconsIcon icon={RecordIcon} />, content: <><strong>Ana Silva</strong> created the issue</>, time: "2d ago" },
        { id: "2", icon: <HugeiconsIcon icon={UserAdd01Icon} />, content: <><strong>Leo Park</strong> assigned it to <strong>Tom Reed</strong></>, time: "1d ago" },
        { id: "3", icon: <HugeiconsIcon icon={Message01Icon} />, content: <><strong>Maya Cole</strong> left a comment</>, time: "5h ago" },
        { id: "4", icon: <HugeiconsIcon icon={GitPullRequestIcon} />, content: <><strong>Tom Reed</strong> opened a pull request</>, time: "20m ago" },
      ]}
    />
  ),
  "text-shimmer": () => <TextShimmer>Reading 14 files</TextShimmer>,
  "command-palette": () => (
    <CommandPalette
      className="max-w-lg shadow-lg"
      groups={[
        { heading: "Actions", items: [{ id: "new", label: "New issue", icon: <HugeiconsIcon icon={PlusSignIcon} />, shortcut: ["C"] }, { id: "invite", label: "Invite people", icon: <HugeiconsIcon icon={UserAdd01Icon} /> }, { id: "copy", label: "Copy link", icon: <HugeiconsIcon icon={Link02Icon} />, shortcut: ["⌘", "L"] }] },
        { heading: "Go to", items: [{ id: "inbox", label: "Inbox", icon: <HugeiconsIcon icon={InboxIcon} />, shortcut: ["G", "I"] }, { id: "notifications", label: "Notifications", icon: <HugeiconsIcon icon={Notification03Icon} /> }, { id: "settings", label: "Settings", icon: <HugeiconsIcon icon={Settings01Icon} />, shortcut: ["G", "S"] }] },
      ]}
    />
  ),
  "notification-center": () => <NotificationCenter notifications={NOTIFICATIONS} className="shadow-lg" />,
  "issue-list": () => <div className="w-full overflow-hidden rounded-xl border border-border bg-background [&_li:last-child]:border-b-0"><IssueList issues={ISSUES} /></div>,
  "brand-logo": () => (
    <ul className="grid grid-cols-6 gap-5 text-foreground">
      {(["claude", "openai", "gemini", "mistral", "slack", "github", "linear", "notion", "google-drive", "gmail", "figma", "discord", "stripe", "vercel", "supabase", "expo", "app-store", "google-play"] as const).map((b) => <li key={b}><BrandLogo brand={b} label className="size-6" /></li>)}
    </ul>
  ),
  "login-form": () => (
    <LoginForm
      logo={<LogoMark className="size-9" />}
      title="Log in to Lambda"
      providers={[{ name: "Google", icon: <BrandLogo brand="google" />, onSelect: () => {} }, { name: "Apple", icon: <BrandLogo brand="apple" />, onSelect: () => {} }]}
      onSubmit={() => wait(900).then(() => {})}
    />
  ),
  "issue-tracker": () => <IssueTracker workspace="Lambda" user="Ana Silva" teams={TEAMS} issues={ISSUES} unread={3} className="h-[100dvh]" />,
  "line-chart": () => (
    <Panel>
      <LineChart
        title="Weekly active users"
        labels={["Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2", "Nov 9", "Nov 16", "Nov 23", "Nov 30", "Dec 7", "Dec 14", "Dec 21"]}
        series={[
          { name: "iOS", values: [3120, 3280, 3410, 3390, 3720, 3980, 4110, 4060, 4480, 4720, 4950, 5240] },
          { name: "Android", values: [1840, 1910, 1880, 2040, 2130, 2210, 2380, 2350, 2490, 2610, 2820, 2970] },
        ]}
      />
    </Panel>
  ),
  "bar-chart": () => (
    <Panel>
      <BarChart
        title="Revenue in 2026"
        series={["New", "Renewals"]}
        format={usd}
        data={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
          label,
          values: [[6200, 5800, 7400, 8100, 7600, 9200, 8800, 8300, 9900, 11200, 12600, 11800][i], [3100, 3300, 3600, 3900, 4400, 4600, 5100, 5300, 5600, 6100, 6500, 7000][i]],
        }))}
      />
    </Panel>
  ),
  "donut-chart": () => (
    <Panel className="max-w-md">
      <DonutChart
        title="Where people come from"
        unit="Visits"
        data={[{ label: "Search", value: 18200 }, { label: "Direct", value: 12400 }, { label: "Social", value: 7300 }, { label: "Referral", value: 4100 }]}
      />
    </Panel>
  ),
  sparkline: () => (
    <Panel className="max-w-sm">
      <div className="grid gap-3 text-[13px] text-foreground">
        {[
          { name: "Signups", value: "1,284", values: [40, 44, 41, 52, 58, 55, 63, 70, 74, 82], label: "Up over 10 weeks" },
          { name: "Crash rate", value: "0.12%", values: [30, 28, 29, 24, 22, 23, 18, 15, 14, 12], label: "Down over 10 weeks" },
          { name: "Refunds", value: "9", values: [8, 10, 9, 12, 9, 8, 11, 9, 10, 9], label: "Stable over 10 weeks" },
        ].map((row) => (
          <div key={row.name} className="flex items-center gap-4">
            <span className="flex-1 text-muted-foreground">{row.name}</span>
            <Sparkline values={row.values} label={row.label} />
            <span className="w-14 text-right tabular-nums">{row.value}</span>
          </div>
        ))}
      </div>
    </Panel>
  ),
  gauge: GaugeDemo,
  "funnel-chart": () => (
    <Panel className="max-w-md">
      <FunnelChart
        title="From install to purchase"
        steps={[{ label: "Install", value: 12400 }, { label: "Onboarding", value: 9300 }, { label: "Sign up", value: 6100 }, { label: "Paywall", value: 3900 }, { label: "Purchase", value: 870 }]}
      />
    </Panel>
  ),
  "waffle-chart": () => (
    <Panel className="max-w-md">
      <WaffleChart title="Customers by plan" data={[{ label: "Free", value: 612 }, { label: "Lifetime", value: 238 }, { label: "Team", value: 104 }]} />
    </Panel>
  ),
  "animated-counter": CounterDemo,
  reactions: () => (
    <Panel className="max-w-sm">
      <div className="flex gap-3 text-[13px] text-foreground">
        <Avatar name="Maya Cole" size="sm" />
        <div>
          <p><span className="font-medium">Maya Cole</span> <span className="text-muted-foreground">1h</span></p>
          <p className="mb-3 mt-0.5 leading-relaxed">The new onboarding is live for everyone. Thanks for the late review!</p>
          <Reactions defaultValue={[{ emoji: "🎉", name: "Party", count: 4, mine: true }, { emoji: "🚀", name: "Rocket", count: 2 }]} />
        </div>
      </div>
    </Panel>
  ),
  "text-reveal": () => <TextReveal className="max-w-sm text-center">Plan the work, build the app and ship it, all from one quiet place.</TextReveal>,
  "text-morph": MorphDemo,
  "in-view-title": () => <InViewTitle lines={["Less noise.", "More shipping."]} className="text-center" />,
  "wave-text": () => <WaveText className="text-base">Connecting</WaveText>,
  "tree-view": () => (
    <Panel className="max-w-[280px]">
      <TreeView
        label="Project files"
        defaultOpen={["app", "tabs"]}
        defaultSelected="inbox"
        nodes={[
          { id: "app", label: "app", icon: folder, children: [
            { id: "tabs", label: "(tabs)", icon: folder, children: [
              { id: "inbox", label: "inbox.tsx", icon: file, hint: "M" },
              { id: "profile", label: "profile.tsx", icon: file },
            ] },
            { id: "layout", label: "_layout.tsx", icon: file },
            { id: "paywall", label: "paywall.tsx", icon: file, hint: "A" },
          ] },
          { id: "components", label: "components", icon: folder, children: [
            { id: "button", label: "button.tsx", icon: file },
            { id: "sheet", label: "sheet.tsx", icon: file },
          ] },
          { id: "package", label: "package.json", icon: file },
        ]}
      />
    </Panel>
  ),
  "code-block": () => (
    <CodeBlock
      className="max-w-xl"
      title="app/paywall.tsx"
      diff
      lineNumbers
      code={` // Prices load before the screen opens
 export default function Paywall() {
-  const { data } = usePrices();
+  const { data, isLoading } = usePrices({ staleTime: 60_000 });
+  if (isLoading) return <PaywallSkeleton />;
 
   return <PlanList plans={data} selected="lifetime" />;
 }`}
    />
  ),
};

/** Loaded on demand by demo.tsx. */
export default function CoreDemo({ slug }: { slug: string }) {
  const Component = DEMOS[slug];
  return Component ? <Component /> : null;
}
