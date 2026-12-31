"use client";

import { useRef, useState, type ComponentType, type ReactNode } from "react";
import { Analytics01Icon, Calendar03Icon, DashboardSquare01Icon, Folder01Icon, InboxIcon, Message01Icon, Settings02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { BrandLogo } from "@/components/lambda/brand-logo";
import { DocsNavbar } from "@/components/lambda/docs-navbar";
import { DocsSidebar } from "@/components/lambda/docs-sidebar";
import { FileIcon, type FileType } from "@/components/lambda/file-icon";
import { FloatingNavbar } from "@/components/lambda/floating-navbar";
import { PeekSidebar } from "@/components/lambda/peek-sidebar";
import { PromoBar } from "@/components/lambda/promo-bar";
import { StorageMeter } from "@/components/lambda/storage-meter";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";
import { Mark } from "./marks";

/** Grey lines that stand in for a page, so navbars and sidebars sit in context. */
function Page({ title, rows = 6, className = "" }: { title: string; rows?: number; className?: string }) {
  return (
    <div className={`min-w-0 flex-1 p-8 ${className}`}>
      <p className="font-display text-2xl tracking-tight">{title}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-xl border border-border bg-muted/30" />)}</div>
      <div className="mt-6 grid gap-2.5">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-10 rounded-lg border border-border bg-background" style={{ opacity: 1 - i * 0.12 }} />)}</div>
    </div>
  );
}
const Frame = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={cn("flex h-[600px] w-full overflow-hidden rounded-2xl border border-border bg-background text-foreground", className)}>{children}</div>;
const logo = (name: string) => <span className="flex items-center gap-2 text-[14px] font-medium"><Mark name={name} className="size-5" />{name}</span>;

function FloatingDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div ref={scroller} className="relative h-[620px] w-full overflow-y-auto rounded-2xl border border-border bg-[radial-gradient(ellipse_at_top,theme(colors.muted),transparent_60%)]">
      <FloatingNavbar scrollRef={scroller} logo={logo("Halcyon Labs")} links={[{ label: "Product", href: "#" }, { label: "Customers", href: "#" }, { label: "Pricing", href: "#" }, { label: "Docs", href: "#" }, { label: "Changelog", href: "#" }]} secondary={{ label: "Sign in", href: "#" }} cta={{ label: "Start free", href: "#" }} />
      <div className="mx-auto max-w-3xl px-6 pb-[900px] pt-24 text-center">
        <p className="font-display text-5xl tracking-tight">Research that writes itself</p>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">Scroll this box: the bar tightens, frosts, hides as you go down and comes back as you go up.</p>
      </div>
    </div>
  );
}

function DocsNavDemo() {
  const [tab, setTab] = useState("components");
  const [v, setV] = useState("v2.4");
  return <Frame className="flex-col"><DocsNavbar logo={logo("Lumen")} tabs={[{ id: "guides", label: "Guides" }, { id: "components", label: "Components" }, { id: "api", label: "API reference" }, { id: "cli", label: "CLI" }, { id: "examples", label: "Examples" }, { id: "changelog", label: "Changelog" }]} value={tab} onValueChange={setTab} versions={["v2.4", "v2.3", "v1.9"]} version={v} onVersionChange={setV} onSearch={() => toast({ title: "Search", description: "Open your command palette here." })} actions={<a href="#" aria-label="GitHub" className="grid size-9 place-items-center rounded-lg hover:bg-muted"><BrandLogo brand="github" /></a>} /><Page title={{ guides: "Guides", components: "Components", api: "API reference", cli: "CLI", examples: "Examples", changelog: "Changelog" }[tab]!} /></Frame>;
}

function DocsSideDemo() {
  const [value, setValue] = useState("select");
  const sections = [
    { title: "Getting started", pages: [{ id: "intro", title: "Introduction" }, { id: "install", title: "Installation" }, { id: "theming", title: "Theming", tag: "Updated" as const }, { id: "dark", title: "Dark mode" }] },
    { title: "Components", pages: [
      { id: "inputs", title: "Inputs", pages: [{ id: "input", title: "Input" }, { id: "select", title: "Select" }, { id: "combobox", title: "Combobox", tag: "New" as const }, { id: "date", title: "Date picker" }] },
      { id: "overlays", title: "Overlays", pages: [{ id: "dialog", title: "Dialog" }, { id: "drawer", title: "Drawer" }, { id: "popover", title: "Popover" }] },
      { id: "data", title: "Data", pages: [{ id: "table", title: "Data table" }, { id: "charts", title: "Charts", tag: "Beta" as const, pages: [{ id: "line", title: "Line chart" }, { id: "bar", title: "Bar chart" }] }] },
    ] },
    { title: "Guides", pages: [{ id: "forms", title: "Building forms" }, { id: "a11y", title: "Accessibility" }, { id: "testing", title: "Testing" }] },
  ];
  const flat = (ps: { id: string; title: string; pages?: unknown[] }[]): { id: string; title: string }[] => ps.flatMap((p) => [p, ...flat((p.pages ?? []) as typeof ps)]);
  return <Frame><div className="border-r border-border py-4"><DocsSidebar sections={sections} value={value} onValueChange={setValue} /></div><Page title={flat(sections.flatMap((s) => s.pages)).find((p) => p.id === value)?.title ?? ""} /></Frame>;
}

function PeekDemo() {
  const [value, setValue] = useState("dashboard");
  const groups = [
    { items: [{ id: "dashboard", label: "Dashboard", icon: DashboardSquare01Icon }, { id: "inbox", label: "Inbox", icon: InboxIcon, count: 3 }, { id: "messages", label: "Messages", icon: Message01Icon, count: 12 }] },
    { label: "Workspace", items: [{ id: "projects", label: "Projects", icon: Folder01Icon }, { id: "calendar", label: "Calendar", icon: Calendar03Icon }, { id: "reports", label: "Reports", icon: Analytics01Icon }, { id: "team", label: "Team", icon: UserGroupIcon }] },
    { items: [{ id: "settings", label: "Settings", icon: Settings02Icon }] },
  ];
  return <Frame><PeekSidebar logo={<Mark name="Brightside" />} name="Brightside" groups={groups} value={value} onValueChange={setValue} user={{ name: "Maya Cole", detail: "Admin" }} /><Page title={groups.flatMap((g) => g.items).find((i) => i.id === value)!.label} /></Frame>;
}

const TYPES: FileType[] = ["folder", "doc", "pdf", "sheet", "slides", "image", "video", "audio", "code", "archive"];

const DEMOS: Record<string, ComponentType> = {
  "promo-bar": () => (
    <div className="w-full overflow-hidden rounded-2xl border border-border">
      <PromoBar tag="v2" title="Halcyon 2.0 is here." text="A launch gift: $50 off a lifetime plan with" code="HALCYON50" left={12} link={{ label: "See pricing", href: "#" }} />
      <div className="flex h-14 items-center gap-6 border-b border-border px-6 text-[13px]">{logo("Halcyon Labs")}<span className="text-muted-foreground">Product</span><span className="text-muted-foreground">Pricing</span><span className="text-muted-foreground">Docs</span></div>
      <div className="h-40 bg-muted/30" />
    </div>
  ),
  "file-icon": () => (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-center gap-6">{TYPES.map((t) => <div key={t} className="grid justify-items-center gap-2"><FileIcon type={t} size={56} shared={t === "folder"} /><span className="text-[12px] capitalize text-muted-foreground">{t}</span></div>)}</div>
      <div className="flex flex-wrap justify-center gap-4">{TYPES.map((t) => <FileIcon key={t} type={t} size={18} />)}</div>
    </div>
  ),
  "storage-meter": () => (
    <div className="grid w-full max-w-md gap-6">
      <div className="rounded-2xl border border-border p-5"><StorageMeter quota={100e9} parts={[{ id: "v", label: "Videos", bytes: 38e9 }, { id: "i", label: "Photos", bytes: 21e9 }, { id: "d", label: "Documents", bytes: 9.4e9 }, { id: "a", label: "Archives", bytes: 6.2e9 }, { id: "o", label: "Other", bytes: 2.1e9 }]} action={<button type="button" onClick={() => toast({ title: "Storage plans" })} className="h-8 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background">Get more space</button>} /></div>
      <div className="rounded-2xl border border-border p-5"><StorageMeter quota={15e9} parts={[{ id: "m", label: "Mail", bytes: 9.1e9 }, { id: "p", label: "Photos", bytes: 4.6e9 }, { id: "d", label: "Drive", bytes: 0.9e9 }]} /></div>
      <div className="w-56 rounded-xl border border-border p-3"><StorageMeter compact quota={30e9} parts={[{ id: "v", label: "Videos", bytes: 1.2e9 }, { id: "i", label: "Photos", bytes: 0.6e9 }, { id: "d", label: "Documents", bytes: 0.3e9 }]} /></div>
    </div>
  ),
  "floating-navbar": FloatingDemo,
  "docs-navbar": DocsNavDemo,
  "docs-sidebar": DocsSideDemo,
  "peek-sidebar": PeekDemo,
};

export default function Kit5Demo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
