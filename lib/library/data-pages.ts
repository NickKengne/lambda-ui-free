import type { LibraryItem } from "./data";

export const PAGES: LibraryItem[] = [
  {
    slug: "page-kit", name: "Page kit", internal: true, description: "Shared by the pages: the frame with its menu, dates written as days, and shortcuts for a whole page.",
    dependencies: ["@radix-ui/react-dialog", "motion/react", "@hugeicons/react", "@hugeicons/core-free-icons"], requires: ["animated-counter", "avatar", "dropdown-menu", "popover", "sliding-highlight", "toast"],
    usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "event-dialog", name: "Event dialog", internal: true, description: "Shared by the calendars: the shape of an event, its form, and the list of calendars.",
    dependencies: [], requires: ["avatar-group", "button", "dialog", "input", "page-kit", "select"],
    usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "kanban-board", name: "Kanban board", description: "A board with columns, limits, covers and quick add. Cards move with the mouse, the menu or the keyboard.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "dropdown-menu", "page-kit", "select", "toast", "undo-toast"],
    usage: `import type { BoardCard } from "@/components/lambda/kanban-board";
import { KanbanBoard } from "@/components/lambda/kanban-board";

const cards: BoardCard[] = [
  { id: "1", column: "todo", title: "Swipe to archive", person: "Sam Fox", due: "Dec 29" },
];

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <KanbanBoard
      title="Mobile"
      columns={[{ id: "todo", label: "To do", color: "#8a8f98" }, { id: "done", label: "Done", color: "#7c78e0", limit: 5 }]}
      cards={cards}
      onCardsChange={(cards) => post("/api/cards", cards)}
    />
  );
}`,
    whenToUse: ["Work that goes through the same steps.", "For a long list, use Issue tracker."],
    props: [
      ["title", "string", "required", "Name of the board."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Northwind\"", "App name and logo at the top of the menu."],
      ["me", "string", "\"Ana Silva\"", "Who is signed in. Their cards show under My cards."],
      ["boards", "string[]", "[\"Web\", \"Marketing\"]", "Other boards in the menu."],
      ["columns", "BoardColumn[]", "required", "Steps, from left to right. A limit warns when a column is too full."],
      ["cards", "BoardCard[]", "required", "Cards, in order. They start the board."],
      ["onCardsChange", "(cards: BoardCard[]) => void", "", "Called with every card, in order, after each change."],
      ["onOpen", "(id: string) => void", "", "Called with the id of a card."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Alt and the arrows move the focused card, and its new place is announced.", "The menu of each card does the same without dragging."],
  },
  {
    slug: "gantt-timeline", name: "Gantt timeline", description: "Tasks on a timeline, with links between them. Move or stretch a bar, and see at once what no longer fits.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "page-kit", "slider", "toast"],
    usage: `import { GanttTimeline } from "@/components/lambda/gantt-timeline";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <GanttTimeline
      title="Roadmap"
      today="2026-12-21"
      groups={[{ id: "mobile", label: "Mobile", color: "#7c78e0", tasks: [
        { id: "a", title: "Offline mode", start: "2026-12-07", end: "2027-01-08", progress: 60 },
        { id: "b", title: "Test with ten teams", start: "2027-01-11", end: "2027-01-20", after: "a" },
      ] }]}
      onTaskChange={(id, start, end) => post("/api/tasks", { id, start, end })}
    />
  );
}`,
    whenToUse: ["Plans where tasks wait for each other.", "For events with an hour, use Week calendar."],
    props: [["embedded", "boolean", "false", "Inside a page that already has a title."], 
      ["title", "string", "required", "Name of the plan."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Northwind\"", "App name and logo at the top of the menu."],
      ["me", "string", "\"Ana Silva\"", "Who is signed in. Their tasks show under My tasks."],
      ["groups", "GanttGroup[]", "required", "Tasks, by team or by project."],
      ["today", "string", "required", "Written \"2026-12-21\"."],
      ["milestones", "{ day: string; label: string }[]", "[]", "Dates that matter, with a dashed line."],
      ["onTaskChange", "(id: string, start: string, end: string) => void", "", "Called when a bar was moved or resized."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Arrows move a bar, Shift and the arrows change its last day.", "A task that starts too early is announced, not only red."],
  },
  {
    slug: "metrics-dashboard", name: "Metrics dashboard", description: "Site analytics on the app shell: a chart you drag to zoom, pages and sources that open a detail panel, countries with their share, goals, devices, saved views and who is online now.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "dialog", "donut-chart", "dropdown-menu", "input", "page-kit", "select", "switch", "toast"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { MetricsDashboard } from "@/components/lambda/metrics-dashboard";

const days = Array.from({ length: 180 }, (_, i) => new Date(Date.UTC(2026, 5, 25 + i)).toISOString().slice(0, 10));
const wave = (base: number) => days.map((_, i) => Math.round(base * (1 + 0.2 * Math.sin(i / 5))));
const series = { visitors: wave(900), views: wave(2400), signups: wave(30), bounce: wave(40), duration: wave(150) };

export function Example() {
  return (
    <MetricsDashboard
      brand={{ name: "Halden", logo: <BrandLogo brand="vercel" /> }}
      user={{ name: "Ana Silva", email: "ana@halden.io" }}
      days={days}
      series={series}
      pages={[{ id: "/", label: "/", value: 12400, change: 8 }]}
      entries={[]} referrers={[{ id: "google", label: "Google", icon: <BrandLogo brand="google" />, value: 9100, change: 12 }]} campaigns={[]}
      countries={[{ id: "fr", label: "France", flag: "🇫🇷", value: 3200, change: 4 }]}
      devices={[{ id: "desktop", label: "Desktop", value: 62 }, { id: "phone", label: "Phone", value: 38 }]}
      browsers={[]} systems={[]}
      goals={[{ id: "g1", name: "Signed up", kind: "Event", target: "signup", conversions: 412, change: 9 }]}
      views={[{ id: "v1", name: "Launch week", range: 7 }]}
      live={38}
    />
  );
}`,
    whenToUse: ["The first page of a product or a site.", "For money, use Revenue dashboard."],
    props: [
      ["brand", "{ name: string; logo: React.ReactNode }", "required", "App name and logo at the top of the menu."],
      ["user", "{ name: string; email: string }", "required", "Who is signed in."],
      ["days", "string[]", "required", "Written \"2026-12-21\", oldest first. Give twice the longest range so there is a period to compare to."],
      ["series", "Record<MetricKey, number[]>", "required", "One value per day for each metric. Bounce is a percent, duration is seconds."],
      ["pages", "MetricsRow[]", "required", "Pages people saw, with the change in percent."],
      ["entries", "MetricsRow[]", "required", "Pages people landed on first."],
      ["referrers", "MetricsRow[]", "required", "Sites that sent people, with their logo."],
      ["campaigns", "MetricsRow[]", "required", "Campaigns from the links you shared."],
      ["countries", "MetricsCountry[]", "required", "Countries, with their flag."],
      ["devices", "{ id: string; label: string; value: number }[]", "required", "Share of each kind of device, in percent."],
      ["browsers", "MetricsRow[]", "required", "Browsers people used."],
      ["systems", "MetricsRow[]", "required", "Systems people used."],
      ["goals", "MetricsGoal[]", "required", "What you count as a success, and how often it happened."],
      ["views", "MetricsView[]", "required", "Saved views in the menu: a range and filters."],
      ["live", "number", "required", "People on the site right now."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The chart has a crosshair you can move with the keyboard, and every number is also written.", "The detail panel closes with Escape and gives the focus back."],
  },
  {
    slug: "revenue-dashboard", name: "Revenue dashboard", description: "What came in, what left, and who stays. Choose a month to see what moved and how far the goal is.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["ai-kit", "animated-counter", "cohort-retention", "metric-card", "mrr-waterfall", "page-kit", "revenue-explorer", "select", "toast", "undo-toast"],
    usage: `import { RevenueDashboard } from "@/components/lambda/revenue-dashboard";

export function Example() {
  return (
    <RevenueDashboard
      title="Revenue"
      months={[{
        id: "2026-12", label: "December 2026", start: 43220, customers: 511,
        moves: [{ id: "new", label: "New", amount: 5130 }, { id: "lost", label: "Lost", amount: -1310 }],
      }]}
      goal={{ amount: 60000, by: "March 2027" }}
      daily={{ labels: ["Dec 19", "Dec 20", "Dec 21"], values: [1420, 1510, 1685] }}
      cohorts={[{ label: "Nov", size: 80, active: [80, 75] }]}
      payments={[{ id: "1", customer: "Northwind", date: "Dec 18", day: "2026-12-18", amount: 1290, status: "Paid" }]}
    />
  );
}`,
    whenToUse: ["Subscriptions, looked at once a week.", "For visits and usage, use Metrics dashboard."],
    props: [
      ["title", "string", "required", "Name of the page."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Lambda Studio\"", "App name and logo at the top of the menu."],
      ["user", "{ name: string; email: string }", "{ name: \"Ana Silva\"", "Who is signed in."],
      ["months", "RevenueMonth[]", "required", "Oldest first."],
      ["goal", "{ amount: number; by: string }", "", "What you want to reach, and when."],
      ["daily", "{ labels: string[]; values: number[] }", "required", "Money received, day by day."],
      ["cohorts", "CohortRetentionProps[\"cohorts\"]", "required", "Same shape as Cohort retention."],
      ["payments", "Payment[]", "required", "Last payments."],
      ["currency", "string", "\"USD\"", "Currency of all amounts."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The goal is a real progress bar, with its number in words.", "Tables can be sorted with the keyboard."],
  },
  {
    slug: "inbox-triage", name: "Inbox triage", description: "Mail with split tabs, one key for each action, snooze and a quick reply. Archiving opens the next one.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "dropdown-menu", "kbd", "page-kit", "switch", "toast", "undo-toast"],
    usage: `import type { Mail } from "@/components/lambda/inbox-triage";
import { InboxTriage } from "@/components/lambda/inbox-triage";

const mails: Mail[] = [
  { id: "1", split: "Important", from: "Nora Blum", address: "nora@northwind.example", subject: "Contract", time: "10:12", unread: true, body: ["We are happy with it."] },
];

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <InboxTriage
      splits={["Important", "Apps"]}
      mails={mails}
      onAction={(id, action) => post("/api/mail", { id, action })}
      onReply={(id, text) => post("/api/reply", { id, text })}
    />
  );
}`,
    whenToUse: ["Mail, requests or alerts that someone empties every day.", "For customers waiting for an answer, use Support conversation."],
    props: [
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Lumen Mail\"", "App name and logo at the top of the menu."],
      ["user", "{ name: string; email: string }", "{ name: \"Ana Silva\"", "Who is signed in, at the bottom of the menu."],
      ["mails", "Mail[]", "required", "Mails, newest first."],
      ["splits", "string[]", "required", "Splits in the menu, in order. Each mail belongs to one."],
      ["onAction", "(id: string, action: \"archive\" | \"snooze\" | \"read\" | \"unread\" | \"restore\", until?: string) => void", "", "Called after each action, so you can save it."],
      ["onReply", "(id: string, text: string) => Promise<void>", "required", "Rejects when the reply could not be sent."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["J and K go through the list, E archives, S snoozes, U changes unread and R replies.", "Shortcuts stop while someone types."],
  },
  {
    slug: "support-conversation", name: "Support conversation", description: "Who waits, what they wrote and who they are. Answers, team notes, saved texts and a first draft by AI.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["avatar", "dropdown-menu", "page-kit", "switch", "toast"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import type { SupportCase } from "@/components/lambda/support-conversation";
import { SupportConversation } from "@/components/lambda/support-conversation";

const cases: SupportCase[] = [
  {
    id: "1", customer: "Jonas Weber", company: { name: "Tidewater" }, subject: "Charged twice",
    channel: { name: "Gmail", logo: <BrandLogo brand="gmail" /> }, waiting: "42m",
    messages: [{ id: "1", kind: "customer", name: "Jonas Weber", time: "9:58", text: "I see two payments." }],
    facts: [{ label: "Plan", value: "Team" }],
  },
];

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <SupportConversation
      me="Ana Silva"
      cases={cases}
      macros={[{ label: "Say hello", text: "Hi {name}, I am looking at it." }]}
      onSend={(id, text, kind) => post("/api/support", { id, text, kind })}
    />
  );
}`,
    whenToUse: ["A small team that answers customers from many channels.", "For the button inside your app, use Support widget."],
    props: [
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Fieldnote support\"", "App name and logo at the top of the menu."],
      ["team", "string[]", "[\"Ana Silva\", \"Leo Park\", \"Maya Cole\"]", "People on the team who can take a case."],
      ["cases", "SupportCase[]", "required", "Conversations, the longest wait first."],
      ["me", "string", "required", "Name shown on what you send."],
      ["macros", "{ label: string; text: string }[]", "[]", "Texts the team uses often. {name} becomes the first name."],
      ["onSuggest", "(id: string) => Promise<string>", "", "Writes a first answer. Leave it out to hide the button."],
      ["onSend", "(id: string, text: string, kind: \"team\" | \"note\") => Promise<void>", "required", "Send an answer or save a note. Throw to keep the text."],
      ["onSolve", "(id: string, solved: boolean) => void", "", "Called when a conversation is solved or opened again."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Notes for the team say so in words, not only in yellow.", "Each conversation keeps its own draft."],
  },
  {
    slug: "help-center", name: "Help center", description: "A public site for questions: search, topics, articles, a vote at the end and a way to reach a person.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar-group", "button", "page-kit", "table-of-contents"],
    usage: `import { Rocket01Icon } from "@hugeicons/core-free-icons";
import { HelpCenter } from "@/components/lambda/help-center";

export function Example() {
  return (
    <HelpCenter
      logo="Acme"
      popular={["install"]}
      topics={[{
        id: "start", title: "First steps", text: "From the install to your first screen.", icon: Rocket01Icon,
        articles: [{ id: "install", title: "Add your first screen", text: "In a few minutes.", minutes: 3, sections: [{ title: "Copy it", text: <p>Paste the command.</p> }] }],
      }]}
      contact={{ people: ["Ines Roy"], reply: "We answer in two hours.", onContact: () => location.assign("/contact") }}
    />
  );
}`,
    whenToUse: ["Questions that come back often.", "For code and long guides, use Docs site."],
    props: [
      ["logo", "React.ReactNode", "required", "Goes back to the first page."],
      ["title", "string", "\"How can we help?\"", "Question above the search."],
      ["topics", "HelpTopic[]", "required", "Articles, by topic."],
      ["popular", "string[]", "required", "Ids of the articles shown first."],
      ["contact", "{ people: string[]; reply: string; onContact: () => void }", "required", "Who answers, and what the button does."],
      ["onVote", "(article: string, helpful: boolean) => void", "", "Called with the answer to the question at the end."],
      ["onNavigate", "(article: string | null) => void", "", "Called with an article id, or null for the first page. Use it to change the address."],
      ["actions", "React.ReactNode", "", "Right side of the header."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The search is a combobox: arrows choose, Enter opens.", "Opening an article moves the focus to its title."],
  },
  {
    slug: "week-calendar", name: "Week calendar", description: "A week you can draw on. Drag to create, move or stretch an event. Events at the same time share the width.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["calendar", "chart-kit", "event-dialog", "page-kit", "undo-toast"],
    usage: `import { WeekCalendar } from "@/components/lambda/week-calendar";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <WeekCalendar
      today="2026-12-21"
      now={640}
      calendars={[{ id: "work", label: "Work", color: "#5b63d3" }]}
      events={[{ id: "1", calendar: "work", day: "2026-12-21", title: "Plan the week", start: 540, end: 585 }]}
      onEventsChange={(events) => post("/api/events", events)}
    />
  );
}`,
    whenToUse: ["Days with meetings and hours.", "For the big picture, use Month calendar."],
    props: [
      ["events", "CalendarEvent[]", "required", "Times are minutes since midnight. Without a start, the event lasts all day."],
      ["calendars", "CalendarSource[]", "required", "Groups of events that can be hidden."],
      ["today", "string", "required", "Written \"2026-12-21\"."],
      ["now", "number", "", "Minutes since midnight, for the line of the current time."],
      ["onEventsChange", "(events: CalendarEvent[]) => void", "", "Called with every event after each change."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Cadence Cal\"", "App name and logo at the top of the menu."],
      ["user", "{ name: string; email: string }", "{ name: \"Ana Silva\"", "Who is signed in."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Arrows move the focused event, Shift and the arrows change its end.", "J, K and T change the week, N adds an event.", "Shows three days on phones, where a tap creates an event."],
  },
  {
    slug: "month-calendar", name: "Month calendar", description: "A month at a glance, with events of several days. Drag one to another day, or read the day below on a phone.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "event-dialog", "page-kit", "popover", "undo-toast"],
    usage: `import { MonthCalendar } from "@/components/lambda/month-calendar";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <MonthCalendar
      today="2026-12-21"
      calendars={[{ id: "work", label: "Work", color: "#5b63d3" }]}
      events={[{ id: "1", calendar: "work", day: "2026-12-07", until: "2026-12-09", title: "Team offsite" }]}
      onEventsChange={(events) => post("/api/events", events)}
    />
  );
}`,
    whenToUse: ["Plans, launches and time off.", "For hours, use Week calendar."],
    props: [
      ["events", "CalendarEvent[]", "required", "Same shape as Week calendar."],
      ["calendars", "CalendarSource[]", "required", "Groups of events, one color each."],
      ["today", "string", "required", "Written \"2026-12-21\"."],
      ["onEventsChange", "(events: CalendarEvent[]) => void", "", "Called with every event after each change."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Cadence Cal\"", "App name and logo at the top of the menu."],
      ["user", "{ name: string; email: string }", "{ name: \"Ana Silva\"", "Who is signed in."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Arrows move the focused event by one day or one week.", "Each day says how many events it has."],
  },
  {
    slug: "crm-contacts", name: "CRM contacts", description: "A CRM on the app shell: contacts, companies, a deal board you drag across stages, and tasks. Filter, sort, star and select many, then open one to log a call or an email.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "avatar-group", "dialog", "input", "page-kit", "popover", "select", "selection-toolbar", "switch", "timeline", "toast", "undo-toast"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import type { CrmPerson } from "@/components/lambda/crm-contacts";
import { CrmContacts } from "@/components/lambda/crm-contacts";

const people: CrmPerson[] = [
  { id: "1", name: "Nora Blum", role: "Head of growth", email: "nora@stripe.com", phone: "+1 415 555 0134", company: "Stripe", status: "Lead", owner: "Ana Silva", touched: 2, timeline: [] },
];

export function Example() {
  return (
    <CrmContacts
      brand={{ name: "Vela", logo: <BrandLogo brand="hubspot" /> }}
      me={{ name: "Ana Silva", email: "ana@vela.app" }}
      owners={["Ana Silva", "Leo Park"]}
      people={people}
      companies={[{ name: "Stripe", logo: <BrandLogo brand="stripe" />, domain: "stripe.com", industry: "Payments", size: "5,000+" }]}
      deals={[{ id: "d1", title: "Team plan", company: "Stripe", person: "1", value: 24000, stage: "Demo", close: "Jan 12" }]}
      tasks={[{ id: "t1", title: "Send the proposal", person: "1", due: "Today" }]}
    />
  );
}`,
    whenToUse: ["Sales or partners followed by a few people.", "For your own team, use Team directory."],
    props: [
      ["brand", "{ name: string; logo: React.ReactNode }", "required", "App name and logo at the top of the menu."],
      ["me", "{ name: string; email: string }", "required", "Who is signed in. New contacts are theirs."],
      ["owners", "string[]", "required", "People who can own a contact."],
      ["people", "CrmPerson[]", "required", "Contacts, with their company and their story."],
      ["companies", "CrmCompany[]", "required", "Companies, with their logo."],
      ["deals", "CrmDeal[]", "required", "Deals on the board, by stage."],
      ["tasks", "CrmTask[]", "required", "Follow ups, also shown in the menu."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The table is a real table, with headers that sort and rows you move through with J and K.", "The record panel closes with Escape and gives the focus back to the row."],
  },
  {
    slug: "team-directory", name: "Team directory", description: "Everyone in the company, as cards, as a list or as a chart. Shows what time it is for them.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "copy-button", "data-table", "dialog", "invite-people", "page-kit", "presence-stack", "team-members", "toast", "undo-toast"],
    usage: `import { TeamDirectory } from "@/components/lambda/team-directory";

export function Example() {
  return (
    <TeamDirectory
      people={[
        { id: "ana", name: "Ana Silva", role: "Founder", team: "Product", city: "Lisbon", zone: "Europe/Lisbon", email: "ana@acme.example" },
        { id: "leo", name: "Leo Park", role: "Head of mobile", team: "Mobile", city: "Seoul", zone: "Asia/Seoul", email: "leo@acme.example", manager: "ana" },
      ]}
      onMessage={(id) => location.assign("/chat/" + id)}
    />
  );
}`,
    whenToUse: ["Teams in several cities.", "To change roles and seats, use Team members."],
    props: [
      ["people", "Teammate[]", "required", "Your team. The manager makes the chart."],
      ["now", "Date", "", "Used for the local times. Leave it out for the real time."],
      ["onMessage", "(id: string) => void", "required", "Called with the id of the person."],
      ["brand", "{ name: string; logo: React.ReactNode }", "{ name: \"Northwind\"", "App name and logo at the top of the menu."],
      ["me", "string", "\"Ana Silva\"", "Who is signed in."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The chart is made of nested lists, so its levels are announced.", "People outside working hours are described in words in their panel."],
  },
  {
    slug: "product-listing", name: "Product listing", description: "A shop page with filters that count, colors to try on each card, and a cart on the side.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button", "drawer", "page-kit", "range-histogram", "select", "sliding-highlight", "switch", "undo-toast"],
    usage: `import type { ShopProduct } from "@/components/lambda/product-listing";
import { ProductListing } from "@/components/lambda/product-listing";

const products: ShopProduct[] = [
  {
    id: "lamp", name: "Dune lamp", detail: "Linen and oak", category: "Lighting", price: 128, stock: 14,
    colors: [{ name: "Clay", hex: "#c0694a" }, { name: "Moss", hex: "#7a8b5c" }],
    image: (color) => <img src={\`/lamp-\${color.name}.jpg\`} alt="" />,
  },
];

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <ProductListing
      title="For the home"
      freeShipping={150}
      products={products}
      onCheckout={(cart) => post("/api/checkout", cart)}
    />
  );
}`,
    whenToUse: ["Shops with ten to a few hundred products.", "For one product, use Product detail."],
    props: [
      ["title", "string", "required", "Name of the collection."],
      ["text", "string", "", "One line under the title."],
      ["products", "ShopProduct[]", "required", "Products, in the order of Featured."],
      ["currency", "string", "\"USD\"", "Currency of all prices."],
      ["freeShipping", "number", "", "Orders above this amount ship for free."],
      ["defaultCart", "CartLine[]", "[]", "What is already in the cart."],
      ["onOpen", "(id: string, color: string) => void", "", "Called with the product and the color shown."],
      ["onCheckout", "(cart: CartLine[]) => Promise<void>", "required", "Go to your payment page."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every filter works with the keyboard, and the counts follow.", "The number in the cart is part of the name of its button."],
  },
  {
    slug: "product-detail", name: "Product detail", description: "Pictures that follow the color, sizes with their own price and stock, reviews to filter, and a button that stays in reach.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["accordion", "animated-counter", "avatar", "breadcrumb", "button", "number-field", "page-kit", "toast"],
    usage: `import { ProductDetail } from "@/components/lambda/product-detail";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <ProductDetail
      name="Dune lamp"
      text="A soft light for the end of the day."
      colors={[{ name: "Clay", hex: "#c0694a" }]}
      sizes={[{ name: "Small", detail: "28 cm", price: 96, stock: 21 }]}
      views={[{ label: "on a table", image: (color) => <img src={\`/lamp-\${color.name}.jpg\`} alt="" /> }]}
      rating={4.8}
      ratings={[178, 24, 6, 3, 1]}
      reviews={[]}
      onAdd={(item) => post("/api/cart", item)}
    />
  );
}`,
    whenToUse: ["One product with choices.", "For the whole shop, use Product listing."],
    props: [
      ["name", "string", "required", "Name of the product."],
      ["text", "string", "required", "What it is, in two sentences."],
      ["breadcrumb", "{ label: string; href?: string }[]", "", "Pages above this one."],
      ["colors", "DetailColor[]", "required", "First one is chosen."],
      ["sizes", "DetailSize[]", "required", "Each has its own price and stock."],
      ["views", "{ label, image }[]", "required", "Draws or loads each view in the chosen color."],
      ["facts", "{ icon: IconSvgElement; text: string }[]", "[]", "Short promises, with an icon."],
      ["details", "{ title: string; content: React.ReactNode }[]", "[]", "Longer texts, folded."],
      ["rating", "number", "required", "Average, out of 5."],
      ["ratings", "[number, number, number, number, number]", "required", "How many people gave 5, 4, 3, 2 and 1 stars."],
      ["reviews", "DetailReview[]", "required", "Written reviews."],
      ["related", "{ name, price, href, image }[]", "[]", "Other products to show below."],
      ["currency", "string", "\"USD\"", "Currency of all prices."],
      ["onAdd", "(item: { color: string; size: string; quantity: number }) => Promise<void>", "required", "Add to the cart. Throw to show an error."],
      ["onSave", "(saved: boolean) => void", "", "Shows a heart. Called when it changes."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Colors and sizes are radio groups.", "The pictures move with the arrows, and each one has a description."],
  },
  {
    slug: "invoice-studio", name: "Invoice studio", description: "Write an invoice on the left, see the page your customer gets on the right. Counted in cents, so it always adds up.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons", "motion"],
    requires: ["ai-kit", "animated-counter", "button", "date-picker", "input", "page-kit", "select", "textarea", "toast", "undo-toast"],
    usage: `import { InvoiceStudio } from "@/components/lambda/invoice-studio";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
}

export function Example() {
  return (
    <InvoiceStudio
      from={{ name: "Acme", logo: "Acme", address: ["12 Main Street", "Boston"] }}
      customers={[{ id: "northwind", name: "Northwind", email: "nora@northwind.example", address: ["400 Harbor Street", "Boston"] }]}
      defaultValue={{
        number: "INV-0219", customer: "northwind", day: "2026-12-21", terms: 30, currency: "USD",
        lines: [{ id: "1", text: "Team plan", quantity: 20, price: 129 }],
        discount: 0, tax: 8, note: "Thank you.", color: "#5b63d3",
      }}
      onSend={(invoice) => post("/api/invoices", invoice)}
    />
  );
}`,
    whenToUse: ["People who send a few invoices a month."],
    props: [
      ["from", "{ name: string; logo: React.ReactNode; address: string[] }", "required", "Your company, as printed."],
      ["customers", "InvoiceCustomer[]", "required", "Who can receive an invoice."],
      ["defaultValue", "InvoiceData", "required", "The invoice to start from."],
      ["today", "string", "", "Written \"2026-12-21\". Marked in the date picker."],
      ["onSend", "(invoice: InvoiceData) => Promise<void>", "required", "Send it. Throw to go back to the draft."],
      ["onDownload", "(invoice: InvoiceData) => void", "", "Shows a Download button. Make the file on your server."],
      ["onChange", "(invoice: InvoiceData) => void", "", "Called after each change, to save the draft."],
      ["history", "{ number, customer, amount, day, status }[]", "", "Invoices sent before, for the list views."],
      ["user", "{ name: string; email: string }", "{ name: \"Ana Silva\"", "Who is signed in."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each field says which line it belongs to.", "What is missing is said before anything is sent."],
  },
  {
    slug: "docs-site", name: "Docs site", description: "Pages, a table of contents, ⌘K, code in several languages and a button that copies the page for an assistant.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["code-block", "command-palette", "drawer", "kbd", "page-kit", "sliding-highlight", "table-of-contents", "toast"],
    usage: `import { DocsSite } from "@/components/lambda/docs-site";

export function Example() {
  return (
    <DocsSite
      logo="Acme"
      groups={[{ label: "Start", pages: [{
        id: "install", title: "Install", text: "Add the package.",
        sections: [{ title: "Add the package", text: ["Run this in **your project**."], code: [{ label: "npm", code: "npm install acme" }, { label: "pnpm", code: "pnpm add acme" }] }],
      }] }]}
      onNavigate={(page) => history.pushState(null, "", "/docs/" + page)}
    />
  );
}`,
    whenToUse: ["Developers who read, copy and go back to work.", "For short answers, use Help center."],
    props: [
      ["logo", "React.ReactNode", "required", "Goes back to the first page."],
      ["groups", "{ label: string; pages: DocPage[] }[]", "required", "Pages, by theme. **bold** and `code` work in texts."],
      ["defaultPage", "string", "", "Id of the page shown first."],
      ["onNavigate", "(page: string) => void", "", "Called with the id of the page. Use it to change the address."],
      ["actions", "React.ReactNode", "", "For example a version, a link to GitHub or a theme button."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["A page change moves the focus to the new title.", "The current page and the current section are announced."],
  },
];
