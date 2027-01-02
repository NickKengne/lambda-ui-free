import { LIBRARY } from "./data";

/**
 * Everything the library will contain. An entry is ready as soon as an item with the same slug exists in LIBRARY,
 * so building a component is enough to turn it on.
 */
export type Kind = "components" | "blocks" | "pages" | "templates";
export interface Entry { slug: string; name: string; ready: boolean }
export interface Group { name: string; entries: Entry[] }
export interface Section { kind: Kind; label: string; groups: Group[] }

const PLAN: Record<Kind, [group: string, names: string][]> = {
  components: [
    ["Buttons", "Button, Action button, Split button, Button group, Floating button group, Expanding button group, Copy button, Action swap, Icon morph, Confirm morph, Theme switcher, Magnetic button, Send button, Download button, Like button"],
    ["Gestures", "Hold to confirm, Reactions"],
    ["Menus", "Dropdown menu, Context menu, User menu"],
    ["Text fields", "Input, Textarea, Password field, Search field, Expanding search, Inline edit, Form field"],
    ["Special inputs", "Number field, Money input, Phone input, Tag input, Shortcut recorder"],
    ["Selects", "Select, Morph select, Combobox, Multi-select, Chip group"],
    ["Toggles", "Checkbox, Radio group, Radio cards, Switch, Segmented control, Toggle group, Billing toggle, Rating"],
    ["Sliders", "Slider, Elastic slider, Range histogram"],
    ["Pickers", "Calendar, Date picker, Time picker, Date reel"],
    ["Editors", "File dropzone"],
    ["Navigation", "Tabs, Breadcrumb, Pagination, Mega menu, Table of contents"],
    ["Expand", "Accordion, Scroll area, Expandable text"],
    ["Overlays", "Dialog, Drawer, Bottom sheet, Popover, Hover card, Tooltip, Confirm popover"],
    ["Messages", "Alert, Toast, Announcement bar, Cookie consent, Undo toast, Promo bar"],
    ["Progress", "Progress, Skeleton, Stepper, Countdown, Usage meter, Onboarding checklist, Dot matrix loader, Onboarding survey"],
    ["Avatars and labels", "Avatar, Avatar group, Badge, Kbd, Status dot, Presence stack, Brand logo"],
    ["Cards", "Card, Metric card, Empty state, Metric ticker, Spotlight card, Tilt card, Flip card"],
    ["Charts", "Line chart, Bar chart, Donut chart, Sparkline, Gauge, Funnel chart, Waffle chart, Animated counter"],
    ["Tables", "Data table, Tree view, Code block"],
    ["Activity", "Timeline, Animated list"],
    ["Media", "Image compare, Carousel, Cover flow, Expanding panels, Scroll stack"],
    ["Text effects", "Text shimmer, Text reveal, Text morph, In-view title, Wave text, Text scramble, Typewriter, Text marker, Word rotate, Stream text, Slot text, Spoiler dust"],
    ["Agents and terminal", "Thinking indicator"],
    ["Files and galleries", "File icon, Storage meter"],
    ["Database and servers", "Connection string"],
    ["Advanced charts", "Streamgraph, Ridgeline"],
    ["Backgrounds and light", "Border beam, Connection beam, Dot field, Gradient mesh, Logo orbit"],
    ["3D", "Image ripple, Dither object"],
  ],
  blocks: [
    ["App shell", "Command palette, Notification center, Page header, Selection toolbar, Search results"],
    ["Navbars", "Site header, Floating navbar, Docs navbar, Assistant navbar, Editor navbar, Player navbar, Streaming navbar, Travel navbar, Bank navbar, Market navbar, Social navbar, Delivery navbar, Course navbar, News navbar, Calendar navbar"],
    ["Sidebars", "Sidebar, Peek sidebar, Docs sidebar"],
    ["Projects", "Issue list, Task breakdown, Goal tracker, Feedback board, Release readiness"],
    ["Auth", "Login form, Sign up form, OTP input, Two-factor setup, Multi-step form"],
    ["Settings", "Settings page, Security settings, Notification preferences, Billing overview, Cancel flow"],
    ["People", "Team members, Invite people, Roles and permissions, Profile page"],
    ["Analytics", "KPI overview, Metric explorer, Revenue explorer, MRR waterfall, Cohort retention, Usage forecast, Uptime status, Account health, Budget variance"],
    ["AI", "AI chat, AI composer, AI answer, Model picker, Agent memory, AI side panel, AI inline edit, AI insight card, Catch up, AI feature launch, AI search bar, AI setup wizard, Lead scoring"],
    ["Agents", "Agent run, Agent tasks, Agent approvals, Agent routines, Agent gallery, MCP servers, Knowledge base"],
    ["Coding agents", "Permission request"],
    ["Developer", "API keys, Webhooks, Integrations, Import wizard, Environment variables"],
    ["Pricing", "Pricing plans, Plan comparison, Pricing calculator, Checkout summary, Credit top-up"],
    ["Support", "Activity feed, Support widget, Feature voting"],
    ["Feature sections", "Feature rows"],
    ["Calls to action", "Signup CTA, Dark CTA"],
    ["Footers", "Simple footer"],
    ["Marketing", "Hero section, Mesh hero, Feature grid, Logo marquee, Stats band, FAQ section, Changelog feed, Blog grid, Newsletter signup, CTA section, Site footer"],
  ],
  pages: [
    ["Landing pages", "Tracker landing, Music landing"],
    ["Projects", "Issue tracker, Kanban board, Gantt timeline"],
    ["Dashboards", "Metrics dashboard, Revenue dashboard"],
    ["Inbox and support", "Inbox triage, Support conversation, Help center"],
    ["Calendars", "Week calendar, Month calendar"],
    ["People and customers", "CRM contacts, Team directory"],
    ["Commerce", "Product listing, Product detail, Invoice studio"],
    ["Documents", "Docs site"],
  ],
  templates: [
    ["Project tracking", "Cadence"],
    ["Team messaging", "Relay"],
    ["Store admin", "Harbor"],
  ],
};

const LABELS: Record<Kind, string> = { components: "Components", blocks: "Blocks", pages: "Pages", templates: "Templates" };
const ready = new Set(LIBRARY.map((item) => item.slug));
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const CATALOG: Section[] = (Object.keys(PLAN) as Kind[]).map((kind) => ({
  kind,
  label: LABELS[kind],
  groups: PLAN[kind].map(([name, names]) => ({
    name,
    entries: names.split(", ").map((entry) => ({ slug: slugify(entry), name: entry, ready: ready.has(slugify(entry)) })),
  })),
}));

export const getSection = (kind: Kind) => CATALOG.find((section) => section.kind === kind)!;

export const readyEntries = (section: Section) => section.groups.flatMap((group) => group.entries).filter((entry) => entry.ready);
