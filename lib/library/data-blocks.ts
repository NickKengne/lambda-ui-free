import type { LibraryItem } from "./data";

export const BLOCKS: LibraryItem[] = [
  {
    slug: "sidebar", name: "Sidebar", description: "The main menu of an app, with groups, counters and nested pages. It folds down to icons.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "sliding-highlight"],
    usage: `import { useState } from "react";
import { Folder01Icon, InboxIcon } from "@hugeicons/core-free-icons";
import { Sidebar } from "@/components/lambda/sidebar";

export function Example() {
  const [page, setPage] = useState("inbox");

  return (
    <Sidebar
      workspace={{ name: "Lambda" }}
      groups={[{ items: [
        { id: "inbox", label: "Inbox", icon: InboxIcon, count: 3 },
        { id: "projects", label: "Projects", icon: Folder01Icon, children: [{ id: "mobile", label: "Mobile" }] },
      ] }]}
      value={page}
      onValueChange={setPage}
    />
  );
}`,
    whenToUse: ["Apps with more than five pages.", "For a site, use a Site header."],
    props: [
      ["workspace", "{ name: string; logo?: React.ReactNode }", "required", "Name and logo at the top."],
      ["groups", "{ label?: string; items: SidebarItem[] }[]", "required", "Pages, in groups that can have a title."],
      ["value", "string", "required", "Page shown now."],
      ["onValueChange", "(id: string) => void", "required", "Called with the page to open."],
      ["footer", "(collapsed: boolean) => React.ReactNode", "", "Stays at the bottom, for example a User menu."],
      ["defaultCollapsed", "boolean", "false", "Starts folded."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The current page is announced, and folded icons keep their names."],
  },
  {
    slug: "page-header", name: "Page header", description: "Title, status, facts, actions and tabs at the top of a page. The title can be renamed in place.", dependencies: [],
    requires: ["animated-counter", "breadcrumb", "sliding-highlight"],
    usage: `import { useState } from "react";
import { PageHeader } from "@/components/lambda/page-header";

export function Example() {
  const [title, setTitle] = useState("Offline mode");

  return (
    <PageHeader
      title={title}
      onRename={setTitle}
      breadcrumb={[{ label: "Projects", href: "/projects" }]}
      meta={["Due Jan 15", "12 issues"]}
    />
  );
}`,
    whenToUse: ["The top of a project, a customer or a document."],
    props: [
      ["title", "string", "required", "Name of the page."],
      ["onRename", "(title: string) => void", "", "Lets people rename the page in place."],
      ["breadcrumb", "{ label: string; href?: string }[]", "", "Pages above this one."],
      ["status", "React.ReactNode", "", "Next to the title, for example a Badge."],
      ["meta", "React.ReactNode[]", "", "Short facts under the title."],
      ["actions", "React.ReactNode", "", "Buttons on the right."],
      ["tabs", "{ value: string; label: string; count?: number }[]", "", "Sections of the page."],
      ["tab", "string", "", "Section shown now."],
      ["onTabChange", "(value: string) => void", "", "Called with the section to show."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The title is a real heading. Enter saves the new name, Escape leaves it."],
  },
  {
    slug: "selection-toolbar", name: "Selection toolbar", description: "Actions for the selected rows, in a bar that comes up when there is at least one.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons", "motion"],
    requires: ["animated-counter"],
    usage: `import { useState } from "react";
import { Archive02Icon } from "@hugeicons/core-free-icons";
import { SelectionToolbar } from "@/components/lambda/selection-toolbar";
import { undoToast } from "@/components/lambda/undo-toast";

export function Example() {
  const [ids, setIds] = useState(["1", "2"]);

  function archive() {
    undoToast({ title: \`\${ids.length} issues archived\`, onUndo: () => setIds(ids) });
    setIds([]);
  }

  return (
    <div className="relative">
      {/* Your list */}
      <SelectionToolbar
        count={ids.length}
        noun={["issue", "issues"]}
        actions={[{ label: "Archive", icon: Archive02Icon, onSelect: archive }]}
        onClear={() => setIds([])}
      />
    </div>
  );
}`,
    whenToUse: ["Lists and tables where people act on many rows.", "Follow each action with an Undo toast instead of asking first."],
    props: [
      ["count", "number", "required", "The bar shows from one."],
      ["noun", "[one: string, many: string]", "[\"selected\", \"selected\"]", "Word for one, and for many."],
      ["actions", "{ label, icon, danger?, onSelect }[]", "required", "Buttons, with an icon."],
      ["onClear", "() => void", "required", "Empties the selection."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The number of selected rows is announced. Escape clears the selection."],
  },
  {
    slug: "search-results", name: "Search results", description: "A results page: counts by type, and the searched words marked in each result.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "sliding-highlight"],
    usage: `import { useState } from "react";
import { SearchResults } from "@/components/lambda/search-results";

export function Example() {
  const [query, setQuery] = useState("restore");

  return (
    <SearchResults
      query={query}
      onQueryChange={setQuery}
      results={[{ id: "1", type: "Docs", title: "Restore a purchase", excerpt: "Call restore from a button.", href: "/docs/restore" }]}
    />
  );
}`,
    whenToUse: ["The page after a search.", "To jump somewhere fast, use a Command palette."],
    props: [
      ["query", "string", "required", "Words searched for."],
      ["results", "ResultItem[]", "required", "What can be found."],
      ["onQueryChange", "(query: string) => void", "required", "Called while people type."],
      ["onOpen", "(result: ResultItem) => void", "", "Called with the result that is opened."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The number of results is announced, and marked words use the mark element."],
  },
  {
    slug: "task-breakdown", name: "Task breakdown", description: "A task cut into steps, with hours that add up and boxes that follow their parent.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "checkbox"],
    usage: `import { useState } from "react";
import { TaskBreakdown, type Task } from "@/components/lambda/task-breakdown";

export function Example() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", title: "Save templates", hours: 0, children: [{ id: "2", title: "Local storage", hours: 4, done: true }, { id: "3", title: "Sync when back online", hours: 6 }] },
  ]);

  return (
    <TaskBreakdown title="Offline mode" tasks={tasks} onTasksChange={setTasks} />
  );
}`,
    whenToUse: ["Planning a feature, then following it."],
    props: [
      ["title", "string", "required", "Name of the whole."],
      ["tasks", "Task[]", "required", "Tasks, with their steps in children."],
      ["onTasksChange", "(tasks: Task[]) => void", "required", "Called with the new list."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["A parent with some steps done is announced as partly checked."],
  },
  {
    slug: "goal-tracker", name: "Goal tracker", description: "Goals judged against time: each bar shows where it should be today.", dependencies: [],
    requires: ["animated-counter", "avatar"],
    usage: `import { GoalTracker } from "@/components/lambda/goal-tracker";

export function Example() {
  return (
    <GoalTracker
      period="First quarter"
      elapsed={0.4}
      goals={[{ id: "1", title: "Paid teams", owner: "Ana Silva", start: 120, current: 168, target: 240 }]}
    />
  );
}`,
    whenToUse: ["Quarterly goals and key results."],
    props: [
      ["period", "string", "required", "Title, for example the quarter."],
      ["elapsed", "number", "required", "How much of the period is over, from 0 to 1."],
      ["goals", "Goal[]", "required", "Goals, with a start, a value now and a target."],
      ["onOpen", "(id: string) => void", "", "Called with the goal to open."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The state is written in words, not only shown by a color."],
  },
  {
    slug: "feedback-board", name: "Feedback board", description: "Customer feedback in columns, sorted by votes. Drag a card, or move it from its menu.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["ai-kit", "animated-counter", "avatar", "dropdown-menu"],
    usage: `import { useState } from "react";
import { FeedbackBoard } from "@/components/lambda/feedback-board";

export function Example() {
  const [items, setItems] = useState([{ id: "1", column: "new", title: "Dark receipts", person: "Ana Silva", votes: 12 }]);

  return (
    <FeedbackBoard
      columns={[{ id: "new", label: "New", color: "#8a8f98" }, { id: "planned", label: "Planned", color: "#7c78e0" }]}
      items={items}
      onMove={(id, column) => setItems(items.map((i) => (i.id === id ? { ...i, column } : i)))}
    />
  );
}`,
    whenToUse: ["Sorting what customers ask for.", "To let customers vote, use Feature voting."],
    props: [
      ["columns", "{ id: string; label: string; color: string }[]", "required", "Steps, with a name and a color."],
      ["items", "Feedback[]", "required", "Feedback, with the id of its column."],
      ["onMove", "(id: string, column: string) => void", "required", "Called when a card changes column."],
      ["onOpen", "(id: string) => void", "", "Called with the card to open."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every card has a menu that does the same as dragging, and moves are announced."],
  },
  {
    slug: "release-readiness", name: "Release readiness", description: "What must be true before a release. The button stays off until the required checks pass.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "button"],
    usage: `import { ReleaseReadiness } from "@/components/lambda/release-readiness";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <ReleaseReadiness
      version="2.4"
      checks={[{ id: "tests", label: "Tests", detail: "412 passed", state: "passed", required: true }]}
      onShip={() => post("/api/release", { version: "2.4" })}
    />
  );
}`,
    whenToUse: ["Releasing an app or a big change."],
    props: [
      ["version", "string", "required", "Name of the release."],
      ["checks", "ReleaseCheck[]", "required", "Checks, with their state. Only required ones block."],
      ["onShip", "() => Promise<void>", "required", "Starts the release."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["What holds the release back is announced as text."],
  },
  {
    slug: "sign-up-form", name: "Sign up form", description: "Create an account, with password rules that tick while people type.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "input"],
    usage: `import { SignUpForm } from "@/components/lambda/sign-up-form";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <SignUpForm title="Create your account" onSubmit={(values) => post("/api/sign-up", values)} />
  );
}`,
    whenToUse: ["The first page of an app.", "For people who have an account, use a Login form."],
    props: [
      ["logo", "React.ReactNode", "", "Above the title."],
      ["title", "string", "required", "What this form is for."],
      ["providers", "{ name: string; icon?: React.ReactNode; onSelect: () => void }[]", "[]", "Google, GitHub, and others."],
      ["onSubmit", "(values: { name: string; email: string; password: string }) => Promise<void>", "required", "Throw an Error to show its message."],
      ["terms", "React.ReactNode", "", "Links to your terms."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The first wrong field gets the focus, and each rule says if it is met."],
  },
  {
    slug: "otp-input", name: "OTP input", description: "A one-time code in separate boxes. Pasting, autofill and screen readers work as in one field.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter"],
    usage: `import { OtpInput } from "@/components/lambda/otp-input";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <OtpInput label="Code we sent you" onComplete={(code) => post("/api/verify", { code })} />
  );
}`,
    whenToUse: ["Codes sent by email, message or an authenticator app."],
    props: [
      ["label", "string", "\"Code\"", "Above the boxes."],
      ["length", "number", "6", "Number of digits."],
      ["onComplete", "(code: string) => Promise<void> | void", "required", "Called with the last digit. Throw an Error to refuse the code."],
      ["onResend", "() => void", "", "Shows a link to ask for another code, after a wait."],
      ["resendAfter", "number", "30", "Seconds before people can ask again."],
      ["autoFocus", "boolean", "", "Ready to type on first render."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["It is one real field, so phones can fill the code from a message."],
  },
  {
    slug: "two-factor-setup", name: "Two-factor setup", description: "Scan, type the code, then save the recovery codes. It cannot end before they are saved.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "checkbox", "copy-button", "otp-input"],
    usage: `import { TwoFactorSetup } from "@/components/lambda/two-factor-setup";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <TwoFactorSetup
      qr={<img src="/api/2fa/qr" alt="QR code" />}
      secret="K4VQ 9T2M"
      onVerify={(code) => post("/api/2fa/verify", { code })}
      recoveryCodes={["7f3k-92qd", "m4xp-81tz"]}
      onFinish={() => {}}
    />
  );
}`,
    whenToUse: ["Turning on a second step at sign in."],
    props: [
      ["qr", "React.ReactNode", "required", "The QR code of the otpauth link."],
      ["secret", "string", "required", "For people who cannot scan."],
      ["onVerify", "(code: string) => Promise<void>", "required", "Throw an Error to refuse the code."],
      ["recoveryCodes", "string[]", "required", "Shown once, after the code is right."],
      ["onFinish", "() => void", "required", "Called at the end."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The key can be copied by people who cannot scan, and each step takes the focus."],
  },
  {
    slug: "multi-step-form", name: "Multi-step form", description: "A long form in short steps. People can go back, and nothing is lost.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "sliding-highlight"],
    usage: `import { MultiStepForm } from "@/components/lambda/multi-step-form";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <MultiStepForm
      label="New project"
      steps={[
        { id: "name", title: "Name", content: <input aria-label="Name" />, check: () => undefined },
        { id: "team", title: "Team", content: <p>Who works on it?</p> },
      ]}
      onSubmit={() => post("/api/projects", {})}
    />
  );
}`,
    whenToUse: ["Forms with more than six fields.", "For short forms, keep everything on one page."],
    props: [
      ["label", "string", "required", "What the form is for."],
      ["steps", "FormStep[]", "required", "Steps, each with its own fields and check."],
      ["submitLabel", "string", "\"Send\"", "Text of the last button."],
      ["onSubmit", "() => Promise<void>", "required", "Called at the end."],
      ["done", "React.ReactNode", "", "Shown when it is sent."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each new step takes the focus, and the current one is announced."],
  },
  {
    slug: "settings-page", name: "Settings page", description: "Sections of settings, with one bar to save or discard everything that changed.", dependencies: ["@hugeicons/react"],
    requires: ["animated-counter", "button", "input", "select", "sliding-highlight", "switch"],
    usage: `import { Settings01Icon } from "@hugeicons/core-free-icons";
import { SettingsPage } from "@/components/lambda/settings-page";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <SettingsPage
      sections={[{ id: "general", title: "General", icon: Settings01Icon, rows: [
        { id: "name", label: "Workspace name", type: "text" },
        { id: "digest", label: "Weekly summary", type: "switch" },
      ] }]}
      values={{ name: "Lambda", digest: true }}
      onSave={(values) => post("/api/settings", values)}
    />
  );
}`,
    whenToUse: ["Settings of an account or a workspace."],
    props: [
      ["sections", "SettingSection[]", "required", "Groups of settings, with their rows."],
      ["values", "SettingValues", "required", "Saved values, by row id."],
      ["onSave", "(values: SettingValues) => Promise<void>", "required", "Called with every value."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The number of unsaved changes is announced."],
  },
  {
    slug: "security-settings", name: "Security settings", description: "Password, second step, and every device that is signed in.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["badge", "button"],
    usage: `import { SecuritySettings } from "@/components/lambda/security-settings";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <SecuritySettings
      passwordChanged="3 months ago"
      onChangePassword={() => {}}
      twoFactor={false}
      onTwoFactor={() => {}}
      sessions={[{ id: "1", device: "MacBook Pro", browser: "Safari", place: "Lisbon", seen: "now", current: true }]}
      onRevoke={(ids) => post("/api/sessions/revoke", { ids })}
    />
  );
}`,
    whenToUse: ["The security page of an account."],
    props: [
      ["passwordChanged", "string", "required", "When, in words."],
      ["onChangePassword", "() => void", "required", "Opens your form."],
      ["twoFactor", "boolean", "required", "Is the second step on."],
      ["onTwoFactor", "() => void", "required", "Opens the setup."],
      ["sessions", "Session[]", "required", "Devices signed in."],
      ["onRevoke", "(ids: string[]) => Promise<void>", "required", "Signs these devices out."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each button names its device."],
  },
  {
    slug: "notification-preferences", name: "Notification preferences", description: "What to be told about, and where. Security messages can stay locked on.", dependencies: [],
    requires: ["switch"],
    usage: `import { useState } from "react";
import { NotificationPreferences } from "@/components/lambda/notification-preferences";

export function Example() {
  const [value, setValue] = useState(["assigned:email"]);

  return (
    <NotificationPreferences
      channels={[{ id: "email", label: "Email" }, { id: "push", label: "Push" }]}
      groups={[{ label: "Issues", events: [{ id: "assigned", label: "Assigned to me" }] }]}
      value={value}
      onValueChange={setValue}
    />
  );
}`,
    whenToUse: ["Apps that write to people in more than one place."],
    props: [
      ["channels", "{ id: string; label: string; icon?: React.ReactNode }[]", "required", "Columns, for example email and push."],
      ["groups", "{ label, events }[]", "required", "Rows, in groups."],
      ["value", "string[]", "required", "\"event:channel\" for each one that is on."],
      ["onValueChange", "(value: string[]) => void", "required", "Called with the new list."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every switch is named by its row and its column."],
  },
  {
    slug: "billing-overview", name: "Billing overview", description: "Plan, card, usage and invoices on one page.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "badge", "button"],
    usage: `import { BillingOverview } from "@/components/lambda/billing-overview";

export function Example() {
  return (
    <BillingOverview
      plan={{ name: "Team", price: "$48 per month", renews: "Jan 12" }}
      usage={[{ label: "Seats", used: 8, limit: 10 }]}
      card={{ brand: "Visa", last4: "4242", expires: "08/28" }}
      invoices={[{ id: "INV-0218", date: "Dec 12", amount: "$48.00", status: "Paid" }]}
      onChangePlan={() => {}}
      onChangeCard={() => {}}
      onDownload={(id) => window.open(\`/api/invoices/\${id}\`)}
    />
  );
}`,
    whenToUse: ["The billing page of a subscription."],
    props: [
      ["plan", "{ name: string; price: string; renews: string }", "required", "Name, price and next date."],
      ["usage", "{ label, used, limit, format? }[]", "required", "What is used, and the limit."],
      ["card", "{ brand, last4, expires, logo? }", "required", "Card that pays. Never the full number."],
      ["invoices", "BillingInvoice[]", "required", "Latest invoices."],
      ["onChangePlan", "() => void", "required", "Opens your plans."],
      ["onChangeCard", "() => void", "required", "Opens your payment form."],
      ["onDownload", "(id: string) => void", "required", "Called with the invoice number."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Invoices are a real table, and each download names its invoice."],
  },
  {
    slug: "cancel-flow", name: "Cancel flow", description: "Leaving a plan: a reason, an offer when one can help, then a clear confirmation.", dependencies: [],
    requires: ["button", "input", "radio-cards"],
    usage: `import { CancelFlow } from "@/components/lambda/cancel-flow";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <CancelFlow
      plan="Team"
      until="January 12"
      reasons={[
        { id: "price", label: "It costs too much", offer: { title: "Pay for what you use", text: "Two seats are empty. Remove them and pay $36.", action: "Remove them" } },
        { id: "done", label: "I finished my project" },
      ]}
      onAccept={(reason) => console.log(reason)}
      onCancel={(reason, comment) => post("/api/cancel", { reason, comment })}
      onKeep={() => {}}
    />
  );
}`,
    whenToUse: ["Canceling a subscription without a trap: always two or three clicks."],
    props: [
      ["plan", "string", "required", "Name of the plan."],
      ["until", "string", "required", "Last day of access."],
      ["reasons", "CancelReason[]", "required", "Reasons to choose from."],
      ["onAccept", "(reason: string) => void", "required", "Called when the offer is taken."],
      ["onCancel", "(reason: string, comment: string) => Promise<void>", "required", "Called with the reason and the comment."],
      ["onKeep", "() => void", "required", "Closes the flow."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each step takes the focus and says what happens next."],
  },
  {
    slug: "team-members", name: "Team members", description: "People of a workspace, their role, and pending invites.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["avatar", "button", "dropdown-menu"],
    usage: `import { useState } from "react";
import { TeamMembers } from "@/components/lambda/team-members";

export function Example() {
  const [members, setMembers] = useState([{ id: "1", name: "Ana Silva", email: "ana@company.com", role: "Admin" }]);

  return (
    <TeamMembers
      members={members}
      roles={["Admin", "Member"]}
      onRoleChange={(id, role) => setMembers(members.map((m) => (m.id === id ? { ...m, role } : m)))}
      onRemove={(id) => setMembers(members.filter((m) => m.id !== id))}
      onInvite={() => {}}
    />
  );
}`,
    whenToUse: ["The members page of a workspace."],
    props: [
      ["members", "Member[]", "required", "People, with their role."],
      ["roles", "string[]", "required", "Roles people can get."],
      ["ownerRole", "string", "\"Owner\"", "Cannot be changed or removed."],
      ["me", "string", "", "Your own id."],
      ["onRoleChange", "(id: string, role: string) => void", "required", "Called with the new role."],
      ["onRemove", "(id: string) => void", "required", "Called after the confirmation. Follow it with a Toast."],
      ["onInvite", "() => void", "required", "Opens your invite form."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Removing someone asks first, and each menu names its person."],
  },
  {
    slug: "invite-people", name: "Invite people", description: "Invite many people at once. A pasted list is cut into emails, and wrong ones are marked.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button", "copy-button", "select"],
    usage: `import { InvitePeople } from "@/components/lambda/invite-people";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <InvitePeople
      roles={[{ value: "member", label: "Member" }]}
      seatsLeft={4}
      onInvite={(emails, role) => post("/api/invites", { emails, role })}
    />
  );
}`,
    whenToUse: ["Adding people to a workspace."],
    props: [
      ["roles", "{ value: string; label: string; description?: string }[]", "required", "Roles people can get."],
      ["seatsLeft", "number", "required", "Free seats on the plan."],
      ["members", "string[]", "[]", "Already in the team."],
      ["link", "string", "", "Invite link to copy."],
      ["onInvite", "(emails: string[], role: string) => Promise<void>", "required", "Called with the good emails and the role."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Problems are written, and Backspace removes the last email."],
  },
  {
    slug: "roles-and-permissions", name: "Roles and permissions", description: "What each role can do, in one table. Changes stay marked until they are saved.", dependencies: [],
    requires: ["animated-counter", "button", "checkbox"],
    usage: `import { RolesAndPermissions } from "@/components/lambda/roles-and-permissions";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <RolesAndPermissions
      roles={[{ id: "admin", name: "Admin", people: 2, locked: true }, { id: "member", name: "Member", people: 9 }]}
      groups={[{ label: "Billing", permissions: [{ id: "invoices", label: "See invoices" }] }]}
      value={[]}
      onSave={(value) => post("/api/roles", { value })}
    />
  );
}`,
    whenToUse: ["Teams where not everyone can do everything."],
    props: [
      ["roles", "{ id: string; name: string; people: number; locked?: boolean }[]", "required", "Columns, with the number of people."],
      ["groups", "{ label, permissions }[]", "required", "Permissions, in groups."],
      ["value", "string[]", "required", "\"role:permission\" for each one that is granted."],
      ["onSave", "(value: string[]) => Promise<void>", "required", "Called with everything that is granted."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every box is named by its role and its permission."],
  },
  {
    slug: "profile-page", name: "Profile page", description: "A person: photo, bio, facts, numbers, and whatever they work on.", dependencies: ["@hugeicons/react"],
    requires: ["animated-counter", "avatar"],
    usage: `import { Location01Icon } from "@hugeicons/core-free-icons";
import { ProfilePage } from "@/components/lambda/profile-page";

export function Example() {
  return (
    <ProfilePage
      name="Ana Silva"
      bio="Builds the mobile app."
      facts={[{ icon: Location01Icon, label: "Lisbon" }]}
      stats={[{ label: "Issues closed", value: "128" }]}
      sections={[{ title: "Working on", content: <p>Offline mode</p> }]}
    />
  );
}`,
    whenToUse: ["Public or team profiles."],
    props: [
      ["name", "string", "required", "Name of the person."],
      ["handle", "string", "", "Short name."],
      ["bio", "string", "required", "A sentence or two."],
      ["photo", "string", "", "Address of the photo."],
      ["presence", "\"online\" | \"away\" | \"offline\"", "", "Dot on the photo."],
      ["cover", "React.ReactNode", "", "Behind the photo."],
      ["facts", "{ icon: IconSvgElement; label: string; href?: string }[]", "required", "Place, site, team."],
      ["stats", "{ label: string; value: string }[]", "required", "A few numbers."],
      ["actions", "React.ReactNode", "", "Buttons on the right."],
      ["sections", "{ title: string; content: React.ReactNode }[]", "required", "Projects, activity, anything about them."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Numbers are a description list, read with their label."],
  },
  {
    slug: "kpi-overview", name: "KPI overview", description: "The numbers that matter, each one opening its own curve against the period before.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "chart-kit", "line-chart", "sliding-highlight"],
    usage: `import { KpiOverview } from "@/components/lambda/kpi-overview";

export function Example() {
  return (
    <KpiOverview
      title="Overview"
      period="Last 7 days"
      labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      kpis={[{ id: "visits", label: "Visits", values: [320, 340, 390, 410, 380, 210, 190], previous: [300, 310, 350, 360, 340, 200, 180] }]}
    />
  );
}`,
    whenToUse: ["The first screen of a dashboard."],
    props: [
      ["title", "string", "required", "Title of the block."],
      ["period", "string", "required", "Dates, in words."],
      ["labels", "string[]", "required", "One per point."],
      ["kpis", "Kpi[]", "required", "Metrics. Set lowerIsBetter when going down is good."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Up and down are written for screen readers. The chart has a table."],
  },
  {
    slug: "metric-explorer", name: "Metric explorer", description: "Pick a metric, split it by a dimension, change the period.", dependencies: [],
    requires: ["animated-counter", "chart-kit", "line-chart", "segmented-control", "select"],
    usage: `import { MetricExplorer } from "@/components/lambda/metric-explorer";

export function Example() {
  return (
    <MetricExplorer
      labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
      metrics={[{
        id: "visits", label: "Visits", values: [320, 340, 390, 410, 380, 210, 190],
        by: { Country: [{ label: "Portugal", values: [190, 200, 220, 240, 230, 120, 100] }, { label: "France", values: [130, 140, 170, 170, 150, 90, 90] }] },
      }]}
    />
  );
}`,
    whenToUse: ["Letting people answer their own questions."],
    props: [
      ["metrics", "ExplorerMetric[]", "required", "Metrics, with their values and splits."],
      ["labels", "string[]", "required", "One per point."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The split is a real table with its values and shares."],
  },
  {
    slug: "revenue-explorer", name: "Revenue explorer", description: "Two handles choose the months. The curve and every number follow.", dependencies: ["@radix-ui/react-slider"],
    requires: ["animated-counter", "chart-kit", "line-chart"],
    usage: `import { RevenueExplorer } from "@/components/lambda/revenue-explorer";

export function Example() {
  return (
    <RevenueExplorer
      title="Revenue"
      labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
      values={[4200, 4800, 5100, 5900, 6400, 7200]}
    />
  );
}`,
    whenToUse: ["Long histories where people zoom in."],
    props: [
      ["title", "string", "required", "What is measured."],
      ["labels", "string[]", "required", "One per point."],
      ["values", "number[]", "required", "Oldest first."],
      ["unit", "\"day\" | \"week\" | \"month\"", "\"month\"", "What one value covers."],
      ["format", "(value: number) => string", "compact", "How the numbers are written."],
      ["defaultRange", "[number, number]", "", "First window, as indexes."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Both handles move with the arrow keys and read their month."],
  },
  {
    slug: "mrr-waterfall", name: "MRR waterfall", description: "From last month to this one: what came in, what grew, what left. Select a bar to see the accounts.", dependencies: [],
    requires: ["animated-counter", "chart-kit"],
    usage: `import { MrrWaterfall } from "@/components/lambda/mrr-waterfall";

export function Example() {
  return (
    <MrrWaterfall
      title="Monthly revenue"
      startLabel="Nov"
      endLabel="Dec"
      start={42000}
      moves={[{ id: "new", label: "New", amount: 5200 }, { id: "churn", label: "Churn", amount: -2100 }]}
    />
  );
}`,
    whenToUse: ["Explaining why revenue moved."],
    props: [
      ["title", "string", "required", "What is measured."],
      ["start", "number", "required", "Amount at the start."],
      ["startLabel", "string", "required", "Name of the first bar."],
      ["endLabel", "string", "required", "Name of the last bar."],
      ["moves", "MrrMove[]", "required", "What went up and down, with the largest accounts."],
      ["format", "(value: number) => string", "compact", "How the numbers are written."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each bar is a button that reads its amount with its sign."],
  },
  {
    slug: "cohort-retention", name: "Cohort retention", description: "Who stayed, month after month, by the month they joined.", dependencies: [],
    requires: ["animated-counter", "segmented-control"],
    usage: `import { CohortRetention } from "@/components/lambda/cohort-retention";

export function Example() {
  return (
    <CohortRetention
      title="Retention"
      cohorts={[{ label: "Oct", size: 420, active: [420, 310, 265] }, { label: "Nov", size: 480, active: [480, 372] }]}
    />
  );
}`,
    whenToUse: ["Seeing if the product keeps people better over time."],
    props: [
      ["title", "string", "required", "What is measured."],
      ["unit", "string", "\"Month\"", "Name of a period."],
      ["cohorts", "{ label: string; size: number; active: number[] }[]", "required", "One row per group of people."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["It is a real table: the numbers are written, the color only helps."],
  },
  {
    slug: "usage-forecast", name: "Usage forecast", description: "Usage so far, where it goes at this pace, and the day it reaches the limit.", dependencies: [],
    requires: ["animated-counter", "button", "chart-kit"],
    usage: `import { UsageForecast } from "@/components/lambda/usage-forecast";

export function Example() {
  return (
    <UsageForecast
      title="API calls"
      unit="calls"
      used={[2000, 4100, 6500, 8800]}
      days={30}
      limit={50000}
      dayLabel={(day) => \`Dec \${day + 1}\`}
    />
  );
}`,
    whenToUse: ["Plans with a limit, before people hit it."],
    props: [
      ["title", "string", "required", "What is measured."],
      ["unit", "string", "required", "Name of what is counted."],
      ["used", "number[]", "required", "Used so far, day by day, added up."],
      ["days", "number", "required", "Days in the period."],
      ["limit", "number", "required", "What the plan includes."],
      ["dayLabel", "(day: number) => string", "required", "Turns a day number, from 0, into a date."],
      ["action", "{ label: string; onSelect: () => void }", "", "Button shown when the limit is near."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The forecast is written in a sentence. Arrow keys read each day."],
  },
  {
    slug: "uptime-status", name: "Uptime status", description: "Ninety days of each service, one bar a day, and what went wrong.", dependencies: [],
    usage: `import { UptimeStatus } from "@/components/lambda/uptime-status";

export function Example() {
  return (
    <UptimeStatus
      services={[{ name: "API", uptime: "99.98%", days: ["up", "up", "slow", "up", "up"] }]}
      dayLabel={(day) => \`Dec \${day + 17}\`}
    />
  );
}`,
    whenToUse: ["A public status page."],
    props: [
      ["services", "{ name: string; days: DayState[]; uptime: string }[]", "required", "Services, with one state per day."],
      ["dayLabel", "(day: number) => string", "required", "Turns a day number into a date."],
      ["incidents", "{ title: string; date: string; text: string; over: boolean }[]", "[]", "What happened, newest first."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each service reads its number of bad days, and the state is written."],
  },
  {
    slug: "account-health", name: "Account health", description: "Accounts from the most worrying to the healthiest, with the reasons behind each score.", dependencies: [],
    requires: ["avatar", "button", "segmented-control", "sparkline"],
    usage: `import { AccountHealth } from "@/components/lambda/account-health";

export function Example() {
  return (
    <AccountHealth
      accounts={[{ id: "1", name: "Northwind", owner: "Ana Silva", revenue: "$1,290 per month", scores: [72, 68, 51, 38], signals: [{ label: "No sign in for 12 days", good: false }] }]}
    />
  );
}`,
    whenToUse: ["Teams that follow their customers."],
    props: [
      ["accounts", "Account[]", "required", "Accounts, with their scores week by week."],
      ["onOpen", "(id: string) => void", "", "Called with the account to open."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The state is written next to its color."],
  },
  {
    slug: "budget-variance", name: "Budget variance", description: "Budget against spending, with the biggest gaps first. Small gaps stay gray.", dependencies: [],
    requires: ["animated-counter", "chart-kit", "segmented-control"],
    usage: `import { BudgetVariance } from "@/components/lambda/budget-variance";

export function Example() {
  return (
    <BudgetVariance
      title="Budget"
      period="December"
      lines={[{ id: "ads", label: "Ads", budget: 11000, actual: 13200 }, { id: "tools", label: "Tools", budget: 4000, actual: 3600 }]}
    />
  );
}`,
    whenToUse: ["Monthly reviews."],
    props: [
      ["title", "string", "required", "Title of the block."],
      ["period", "string", "required", "Dates, in words."],
      ["lines", "BudgetLine[]", "required", "Lines of the budget."],
      ["format", "(value: number) => string", "compact", "How the numbers are written."],
      ["tolerance", "number", "0.05", "Under this share, a difference is normal."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every gap is written with its sign."],
  },
  {
    slug: "agent-run", name: "Agent run", description: "What an agent did, step by step, with the tool it used and what came back.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button"],
    usage: `import { AgentRun } from "@/components/lambda/agent-run";
import { BrandLogo } from "@/components/lambda/brand-logo";

export function Example() {
  return (
    <AgentRun
      title="Fix the failing test"
      agent="Repair agent"
      state="running"
      steps={[
        { id: "1", title: "Read the test", state: "done", seconds: 2, tool: { name: "GitHub", logo: <BrandLogo brand="github" /> } },
        { id: "2", title: "Find the cause", state: "running" },
      ]}
      onStop={() => {}}
    />
  );
}`,
    whenToUse: ["Watching an agent work, or reading a run afterwards."],
    props: [
      ["title", "string", "required", "What was asked."],
      ["agent", "string", "required", "Name of the agent."],
      ["steps", "RunStep[]", "required", "Steps, in order."],
      ["state", "\"running\" | \"done\" | \"stopped\" | \"failed\"", "required", "State of the whole run."],
      ["result", "React.ReactNode", "", "Shown at the end."],
      ["cost", "string", "", "What it cost, in words."],
      ["onStop", "() => void", "", "Stops the run."],
      ["onRetry", "() => void", "", "Starts again."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The step in progress is announced."],
  },
  {
    slug: "agent-tasks", name: "Agent tasks", description: "Everything agents are doing, with what waits for you first.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button"],
    usage: `import { AgentTasks } from "@/components/lambda/agent-tasks";

export function Example() {
  return (
    <AgentTasks
      tasks={[{ id: "1", title: "Sort the inbox", agent: "Mail agent", state: "running", progress: 40, note: "18 of 45 read", time: "2m" }]}
      onOpen={(id) => console.log(id)}
    />
  );
}`,
    whenToUse: ["Teams that run more than one agent."],
    props: [
      ["tasks", "AgentTask[]", "required", "Tasks, with their state."],
      ["onOpen", "(id: string) => void", "required", "Called with the task to open."],
      ["onCancel", "(id: string) => void", "", "Shows a button to cancel. Follow it with an Undo toast."],
      ["onAdd", "(title: string) => void", "", "Shows a field to add a task."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Progress is announced as a percentage."],
  },
  {
    slug: "agent-approvals", name: "Agent approvals", description: "What an agent wants to do, exactly, before it does it.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button"],
    usage: `import { useState } from "react";
import { AgentApprovals, type ApprovalRequest } from "@/components/lambda/agent-approvals";

export function Example() {
  const [requests, setRequests] = useState<ApprovalRequest[]>([
    { id: "1", agent: "Mail agent", action: "Send an email", app: { name: "Gmail" }, why: "They asked for a quote.", details: [["To", "Northwind"]], time: "1m" },
  ]);

  return (
    <AgentApprovals
      requests={requests}
      onDecide={(id) => setRequests(requests.filter((r) => r.id !== id))}
    />
  );
}`,
    whenToUse: ["Actions that send, pay or delete."],
    props: [
      ["requests", "ApprovalRequest[]", "required", "What waits. Set risk to hide the Always button."],
      ["onDecide", "(id: string, decision: \"allow\" | \"always\" | \"deny\") => void", "required", "Called with your decision."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each decision is announced, and stays readable under the list."],
  },
  {
    slug: "agent-routines", name: "Agent routines", description: "Work that agents do on a schedule, with their last runs.", dependencies: [],
    requires: ["button", "switch"],
    usage: `import { useState } from "react";
import { AgentRoutines, type Routine } from "@/components/lambda/agent-routines";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  const [routines, setRoutines] = useState<Routine[]>([{ id: "1", name: "Morning summary", when: "Every day at 8", next: "tomorrow", on: true, apps: [], runs: ["ok", "ok"] }]);

  return (
    <AgentRoutines
      routines={routines}
      onToggle={(id, on) => setRoutines(routines.map((r) => (r.id === id ? { ...r, on } : r)))}
      onRun={(id) => post("/api/routines/run", { id })}
    />
  );
}`,
    whenToUse: ["Reports, clean up and checks that come back."],
    props: [
      ["routines", "Routine[]", "required", "Routines, with their schedule in words."],
      ["onToggle", "(id: string, on: boolean) => void", "required", "Turns one on or off."],
      ["onRun", "(id: string) => Promise<void>", "required", "Runs one now."],
      ["onEdit", "(id: string) => void", "", "Makes the names open a routine."],
      ["onCreate", "() => void", "", "Shows the New routine button."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The last runs are read as a number of failures."],
  },
  {
    slug: "agent-gallery", name: "Agent gallery", description: "Ready-made agents, with the apps they need.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "sliding-highlight"],
    usage: `import { useState } from "react";
import { AgentGallery } from "@/components/lambda/agent-gallery";
import { BrandLogo } from "@/components/lambda/brand-logo";

export function Example() {
  const [added, setAdded] = useState<string[]>([]);

  return (
    <AgentGallery
      agents={[{ id: "1", name: "Bug sorter", description: "Reads new issues and finds twins.", category: "Engineering", apps: [{ name: "GitHub", logo: <BrandLogo brand="github" /> }], uses: "1,204" }]}
      added={added}
      onAdd={(id) => setAdded([...added, id])}
    />
  );
}`,
    whenToUse: ["A place to start, so nobody faces an empty page."],
    props: [
      ["agents", "GalleryAgent[]", "required", "Agents to choose from."],
      ["added", "string[]", "required", "Ids already added."],
      ["onAdd", "(id: string) => void", "required", "Called with the agent to add."],
      ["onOpen", "(id: string) => void", "", "Makes each card open its agent."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each logo is named."],
  },
  {
    slug: "mcp-servers", name: "MCP servers", description: "Servers your assistant is connected to, and which of their tools it may use.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["ai-kit", "animated-counter", "button", "input", "switch"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { McpServers } from "@/components/lambda/mcp-servers";

export function Example() {
  return (
    <McpServers
      servers={[{ id: "1", name: "GitHub", url: "https://mcp.example.com/github", logo: <BrandLogo brand="github" />, state: "connected", tools: [{ name: "list_issues", description: "Read the issues", on: true }] }]}
      onAdd={(url) => console.log(url)}
      onReconnect={() => {}}
      onToolChange={() => {}}
      onRemove={() => {}}
    />
  );
}`,
    whenToUse: ["Assistants that accept outside tools."],
    props: [
      ["servers", "McpServer[]", "required", "Servers, with their state and tools."],
      ["onAdd", "(url: string) => void", "required", "Called with a checked address."],
      ["onReconnect", "(id: string) => void", "required", "Tries again."],
      ["onToolChange", "(server: string, tool: string, on: boolean) => void", "required", "Turns one tool on or off."],
      ["onRemove", "(id: string) => void", "required", "Removes a server. Follow it with an Undo toast."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The state of each server is written. Only https addresses are accepted."],
  },
  {
    slug: "knowledge-base", name: "Knowledge base", description: "Where an agent reads, and a box to test what it would find.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["ai-kit", "animated-counter", "button", "input"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { KnowledgeBase } from "@/components/lambda/knowledge-base";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <KnowledgeBase
      sources={[{ id: "1", name: "Handbook", kind: "Notion", logo: <BrandLogo brand="notion" />, documents: 214, updated: "2 hours ago", state: "ready" }]}
      onRefresh={() => {}}
      onRemove={() => {}}
      onAdd={() => {}}
      onTest={(question) => post("/api/knowledge/test", { question })}
    />
  );
}`,
    whenToUse: ["Assistants that answer from your documents."],
    props: [
      ["sources", "KnowledgeSource[]", "required", "Places, with their number of documents."],
      ["onRefresh", "(id: string) => void", "required", "Reads a place again."],
      ["onRemove", "(id: string) => void", "required", "Removes a place. Follow it with an Undo toast."],
      ["onAdd", "() => void", "required", "Opens your list of apps."],
      ["onTest", "(question: string) => Promise<{ title: string; source: string; text: string; score: number }[]>", "", "Shows what the agent would read for a question."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Reading progress and test results are announced."],
  },
  {
    slug: "api-keys", name: "API keys", description: "Create a key, copy it once, revoke it later.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "copy-button", "input", "select"],
    usage: `import { ApiKeys } from "@/components/lambda/api-keys";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <ApiKeys
      keys={[{ id: "1", name: "Production", hint: "lk_…9f2c", access: "read", created: "Dec 2", used: "Used today" }]}
      access={[{ value: "read", label: "Read" }, { value: "write", label: "Read and write" }]}
      onCreate={(name, access) => post("/api/keys", { name, access }).then((r) => r.secret)}
      onRevoke={(id) => post("/api/keys/revoke", { id })}
    />
  );
}`,
    whenToUse: ["Any product with an API."],
    props: [
      ["keys", "ApiKey[]", "required", "Keys that work today."],
      ["access", "{ value: string; label: string; description?: string }[]", "required", "Levels to choose from."],
      ["onCreate", "(name: string, access: string) => Promise<string>", "required", "Resolve with the full key. It is shown once."],
      ["onRevoke", "(id: string) => Promise<void>", "required", "Stops a key, for good. Follow it with a Toast."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Revoking asks first and names the key."],
  },
  {
    slug: "webhooks", name: "Webhooks", description: "Endpoints, their last deliveries, and what was sent. A failed one can be sent again.", dependencies: [],
    requires: ["button", "code-block", "sliding-highlight", "switch"],
    usage: `import { Webhooks } from "@/components/lambda/webhooks";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <Webhooks
      endpoints={[{ id: "1", url: "https://example.com/hooks", events: ["order.paid"], on: true, deliveries: [{ id: "d1", event: "order.paid", status: 200, ms: 84, time: "2m ago", payload: "{}" }] }]}
      onToggle={() => {}}
      onResend={(endpoint, delivery) => post("/api/webhooks/resend", { endpoint, delivery })}
      onAdd={() => {}}
    />
  );
}`,
    whenToUse: ["Products that tell other apps what happened."],
    props: [
      ["endpoints", "WebhookEndpoint[]", "required", "Addresses, with their last deliveries."],
      ["onToggle", "(id: string, on: boolean) => void", "required", "Turns one on or off."],
      ["onResend", "(endpoint: string, delivery: string) => Promise<void>", "required", "Sends a delivery again."],
      ["onAdd", "() => void", "required", "Opens your form."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The number of failures is written."],
  },
  {
    slug: "integrations", name: "Integrations", description: "Apps to connect, with their real logos, and the account that is used.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "sliding-highlight"],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { Integrations } from "@/components/lambda/integrations";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <Integrations
      items={[{ id: "slack", name: "Slack", description: "Get a message when an issue moves.", category: "Chat", logo: <BrandLogo brand="slack" /> }]}
      onConnect={(id) => post("/api/connect", { id })}
      onManage={() => {}}
    />
  );
}`,
    whenToUse: ["The apps page of a product."],
    props: [
      ["items", "Integration[]", "required", "Apps, connected or not."],
      ["onConnect", "(id: string) => Promise<void>", "required", "Starts the connection."],
      ["onManage", "(id: string) => void", "required", "Opens the settings of an app."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each button names its app, and errors are announced."],
  },
  {
    slug: "import-wizard", name: "Import wizard", description: "A CSV file, its columns matched by name, and the wrong lines shown before anything is saved.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button", "select"],
    usage: `import { ImportWizard } from "@/components/lambda/import-wizard";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <ImportWizard
      noun={["contact", "contacts"]}
      fields={[
        { id: "name", label: "Name", required: true },
        { id: "email", label: "Email", required: true, check: (v) => (v.includes("@") ? undefined : "Not an email") },
      ]}
      onImport={(rows) => post("/api/import", { rows })}
    />
  );
}`,
    whenToUse: ["Bringing contacts, products or tasks from another app."],
    props: [
      ["noun", "[one: string, many: string]", "required", "Word for one, and for many."],
      ["fields", "ImportField[]", "required", "What you need. Aliases help match other names."],
      ["onImport", "(rows: Record<string, string>[]) => Promise<void>", "required", "Called with the good rows only."],
      ["sample", "string", "", "Offers a file to try with."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Wrong values are in red and counted in a sentence."],
  },
  {
    slug: "environment-variables", name: "Environment variables", description: "Names and values for each environment. Paste a .env file to add them all.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "checkbox", "copy-button", "input", "segmented-control"],
    usage: `import { useState } from "react";
import { EnvironmentVariables, type EnvVariable } from "@/components/lambda/environment-variables";

export function Example() {
  const [variables, setVariables] = useState<EnvVariable[]>([{ id: "1", name: "API_URL", value: "https://api.example.com", targets: ["Production"] }]);

  return (
    <EnvironmentVariables variables={variables} targets={["Production", "Preview"]} onChange={setVariables} />
  );
}`,
    whenToUse: ["Hosting, builds and anything that needs a secret."],
    props: [
      ["variables", "EnvVariable[]", "required", "Names, values and environments."],
      ["targets", "string[]", "required", "Your environments."],
      ["onChange", "(variables: EnvVariable[]) => void", "required", "Called with the new list. Show an Undo toast after a deletion."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Values stay hidden, for screen readers too, until people show them."],
  },
  {
    slug: "pricing-plans", name: "Pricing plans", description: "Plans side by side, with a monthly or yearly price.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "billing-toggle", "button"],
    usage: `import { PricingPlans } from "@/components/lambda/pricing-plans";

export function Example() {
  return (
    <PricingPlans
      plans={[
        { id: "free", name: "Free", tagline: "To try it.", price: { monthly: 0, yearly: 0 }, features: ["One project"], action: "Start" },
        { id: "team", name: "Team", tagline: "To work together.", price: { monthly: 20, yearly: 16 }, features: ["All projects"], action: "Choose Team", featured: true },
      ]}
      onChoose={(id, period) => console.log(id, period)}
    />
  );
}`,
    whenToUse: ["Two to four plans.", "For the details, add a Plan comparison."],
    props: [
      ["plans", "PricingPlan[]", "required", "Plans, from the smallest."],
      ["currency", "string", "\"USD\"", "Three letters, for example EUR."],
      ["per", "string", "\"month\"", "What the price covers."],
      ["onChoose", "(id: string, period: \"monthly\" | \"yearly\") => void", "required", "Called with the plan and the period."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Prices are real text, and the current plan is a disabled button."],
  },
  {
    slug: "plan-comparison", name: "Plan comparison", description: "Every feature, plan by plan. It can show only what differs.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "checkbox", "sliding-highlight"],
    usage: `import { PlanComparison } from "@/components/lambda/plan-comparison";

export function Example() {
  return (
    <PlanComparison
      plans={[{ id: "free", name: "Free", price: "$0", action: "Start" }, { id: "team", name: "Team", price: "$16", action: "Choose", featured: true }]}
      groups={[{ label: "Projects", rows: [{ label: "Projects", values: ["1", "No limit"] }, { label: "Shared views", values: [false, true] }] }]}
      onChoose={(id) => console.log(id)}
    />
  );
}`,
    whenToUse: ["Under the plans, for people who hesitate."],
    props: [
      ["plans", "{ id, name, price, action, featured? }[]", "required", "Columns."],
      ["groups", "{ label, rows }[]", "required", "One value per plan, in the same order."],
      ["onChoose", "(id: string) => void", "required", "Called with the plan."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Included and not included are written for screen readers."],
  },
  {
    slug: "pricing-calculator", name: "Pricing calculator", description: "Sliders for what people use, and the exact price, tier by tier.", dependencies: [],
    requires: ["animated-counter", "button", "chart-kit", "slider"],
    usage: `import { PricingCalculator } from "@/components/lambda/pricing-calculator";

export function Example() {
  return (
    <PricingCalculator
      base={{ label: "Team", price: 20 }}
      meters={[{ id: "events", label: "Events", steps: [10000, 100000, 1000000], included: 10000, tiers: [{ from: 0, price: 0.0002 }, { from: 100000, price: 0.0001 }] }]}
      onStart={(values) => console.log(values)}
    />
  );
}`,
    whenToUse: ["Prices that depend on usage."],
    props: [
      ["base", "{ label: string; price: number }", "required", "Fixed part of the price."],
      ["meters", "PriceMeter[]", "required", "What is counted, with its tiers."],
      ["currency", "string", "\"USD\"", "Three letters, for example EUR."],
      ["onStart", "(values: Record<string, number>) => void", "required", "Called with the chosen amounts."],
      ["action", "string", "\"Start\"", "Text of the button."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The total is announced when it changes."],
  },
  {
    slug: "checkout-summary", name: "Checkout summary", description: "What is bought, a discount code, tax and the total.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "button", "input"],
    usage: `import { CheckoutSummary } from "@/components/lambda/checkout-summary";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <CheckoutSummary
      lines={[{ id: "1", name: "Lifetime license", price: 129, quantity: 1 }]}
      taxRate={0.2}
      onPay={() => post("/api/checkout", {})}
    />
  );
}`,
    whenToUse: ["The last step before paying. Always check the total on your server."],
    props: [
      ["lines", "CheckoutLine[]", "required", "What is bought."],
      ["currency", "string", "\"USD\"", "Three letters, for example EUR."],
      ["taxRate", "number", "0", "0.2 for 20%."],
      ["onQuantity", "(id: string, quantity: number) => void", "", "Called with the new quantity."],
      ["onCode", "(code: string) => Promise<number>", "", "Return a share off, 0.1 for 10%. Throw an Error to refuse the code."],
      ["onPay", "() => Promise<void>", "required", "Starts the payment."],
      ["methods", "React.ReactNode", "", "Logos of the cards you accept."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Errors are announced, and buttons name their product."],
  },
  {
    slug: "credit-top-up", name: "Credit top-up", description: "Credits left, how long they last, and packs to buy more.", dependencies: [],
    requires: ["animated-counter", "button", "switch"],
    usage: `import { useState } from "react";
import { CreditTopUp } from "@/components/lambda/credit-top-up";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  const [auto, setAuto] = useState(false);

  return (
    <CreditTopUp
      balance={1840}
      perDay={210}
      packs={[{ credits: 1000, price: 10 }, { credits: 5000, price: 45 }]}
      card={{ label: "Visa 4242" }}
      onBuy={(credits) => post("/api/credits", { credits })}
      auto={auto}
      onAutoChange={setAuto}
    />
  );
}`,
    whenToUse: ["Products paid by use."],
    props: [
      ["balance", "number", "required", "Credits left."],
      ["perDay", "number", "required", "Credits used each day, on average."],
      ["packs", "{ credits: number; price: number }[]", "required", "What people can buy, smallest first."],
      ["currency", "string", "\"USD\"", "Three letters, for example EUR."],
      ["card", "{ label: string; logo?: React.ReactNode }", "required", "Card that pays."],
      ["onBuy", "(credits: number) => Promise<void>", "required", "Called with the number of credits."],
      ["auto", "boolean", "required", "Buys more without asking."],
      ["onAutoChange", "(on: boolean) => void", "required", "Turns it on or off."],
      ["autoAt", "number", "", "Balance that starts an automatic top-up."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Packs are real radio buttons."],
  },
  {
    slug: "activity-feed", name: "Activity feed", description: "What people and apps did, day by day, with a filter by type.", dependencies: [],
    requires: ["avatar", "button", "sliding-highlight"],
    usage: `import { ActivityFeed } from "@/components/lambda/activity-feed";

export function Example() {
  return (
    <ActivityFeed
      events={[{ id: "1", day: "Today", time: "9:41", person: "Ana Silva", action: "closed", subject: "Haptics on the tab bar", type: "Issues" }]}
    />
  );
}`,
    whenToUse: ["The history of a project or a customer."],
    props: [
      ["events", "FeedEvent[]", "required", "Newest first. A person, or an app with its logo."],
      ["onOpen", "(id: string) => void", "", "Makes the subjects open something."],
      ["onMore", "() => Promise<void>", "", "Shows a button to load older ones."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each day is a heading over an ordered list."],
  },
  {
    slug: "support-widget", name: "Support widget", description: "A help button in the corner: articles first, then a conversation with a person.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons", "motion"],
    requires: ["avatar", "button"],
    usage: `import { useState } from "react";
import { SupportWidget, type SupportMessage } from "@/components/lambda/support-widget";

export function Example() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);

  return (
    <SupportWidget
      className="fixed"
      team={["Ana Silva", "Leo Park"]}
      replyTime="Usually under an hour"
      articles={[{ id: "1", title: "Restore a purchase", text: "Open the paywall and tap Restore." }]}
      messages={messages}
      onSend={(text) => setMessages([...messages, { id: String(messages.length), from: "me", text, time: "now" }])}
    />
  );
}`,
    whenToUse: ["Sites and apps with a support team."],
    props: [
      ["team", "string[]", "required", "Names of the people who answer."],
      ["replyTime", "string", "required", "What to expect, in words."],
      ["articles", "{ id: string; title: string; text: string }[]", "required", "Help people can search."],
      ["messages", "SupportMessage[]", "required", "The conversation. Yours are from me."],
      ["typing", "string", "", "Name of the person who is writing back."],
      ["onSend", "(text: string) => void", "required", "Called with the message."],
      ["defaultOpen", "boolean", "false", "Starts open."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Escape closes it and gives the focus back. New messages are announced."],
  },
  {
    slug: "feature-voting", name: "Feature voting", description: "Ideas from customers, with votes. It looks for the same idea while people write.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "badge", "button", "segmented-control"],
    usage: `import { useState } from "react";
import { FeatureVoting, type FeatureIdea } from "@/components/lambda/feature-voting";

export function Example() {
  const [ideas, setIdeas] = useState<FeatureIdea[]>([{ id: "1", title: "Offline mode", text: "Open templates on a plane.", votes: 84, comments: 6, added: 1 }]);

  return (
    <FeatureVoting
      ideas={ideas}
      onVote={(id, on) => setIdeas(ideas.map((i) => (i.id === id ? { ...i, voted: on, votes: i.votes + (on ? 1 : -1) } : i)))}
      onSuggest={(title) => console.log(title)}
    />
  );
}`,
    whenToUse: ["A public list of requests.", "For your own sorting, use a Feedback board."],
    props: [
      ["ideas", "FeatureIdea[]", "required", "Ideas, with their votes."],
      ["onVote", "(id: string, on: boolean) => void", "required", "Called when a vote is given or taken back."],
      ["onSuggest", "(title: string) => void", "required", "Called with a new idea."],
      ["onOpen", "(id: string) => void", "", "Makes the titles open an idea."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each vote button names its idea and its number of votes."],
  },
  {
    slug: "site-header", name: "Site header", description: "The top of a site: logo, links, a panel for the big ones, and a phone menu.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Button } from "@/components/lambda/button";
import { SiteHeader } from "@/components/lambda/site-header";

export function Example() {
  return (
    <SiteHeader
      logo="Lambda"
      links={[
        { label: "Product", href: "#", children: [{ label: "Paywalls", href: "/paywalls", text: "Sell inside your app." }] },
        { label: "Pricing", href: "/pricing" },
      ]}
      actions={<Button>Start</Button>}
    />
  );
}`,
    whenToUse: ["Landing pages and marketing sites.", "Inside an app, use a Sidebar."],
    props: [
      ["logo", "React.ReactNode", "required", "Your logo."],
      ["homeHref", "string", "\"/\"", "Where the logo goes."],
      ["links", "SiteLink[]", "required", "Links, some with a panel."],
      ["actions", "React.ReactNode", "", "Buttons on the right."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Panels open with a click or the keyboard, and Escape closes them."],
  },
  {
    slug: "hero-section", name: "Hero section", description: "The first thing people read: one promise, two buttons, and your real product.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Button } from "@/components/lambda/button";
import { HeroSection } from "@/components/lambda/hero-section";

export function Example() {
  return (
    <HeroSection
      title="Ship the app, not the screens"
      text="Ready screens for Expo. Copy one and make it yours."
      actions={<Button size="lg">Browse the screens</Button>}
    />
  );
}`,
    whenToUse: ["The top of a landing page."],
    props: [
      ["note", "{ text: string; href: string }", "", "A small link above the title."],
      ["title", "string", "required", "One promise, in a few words."],
      ["text", "string", "required", "What it is, and for whom."],
      ["actions", "React.ReactNode", "required", "One main button, one other."],
      ["hint", "React.ReactNode", "", "Small print under the buttons."],
      ["media", "React.ReactNode", "", "Your product, for real."],
      ["align", "\"center\" | \"left\"", "\"center\"", "Text in the middle or on the left."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The title is the only first level heading."],
  },
  {
    slug: "feature-grid", name: "Feature grid", description: "What the product does, in a grid of cells that can hold a piece of it.", dependencies: ["@hugeicons/react"],
    usage: `import { WifiOff01Icon } from "@hugeicons/core-free-icons";
import { FeatureGrid } from "@/components/lambda/feature-grid";

export function Example() {
  return (
    <FeatureGrid
      title="Everything after the idea"
      features={[{ title: "Works offline", text: "Templates open on a plane.", icon: WifiOff01Icon }]}
    />
  );
}`,
    whenToUse: ["Three to seven features."],
    props: [
      ["title", "string", "required", "Title of the section."],
      ["text", "string", "", "A sentence under the title."],
      ["features", "GridFeature[]", "required", "What to show. Fill each row, a wide cell counts for two."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Cells are a list, read in order."],
  },
  {
    slug: "logo-marquee", name: "Logo marquee", description: "Customer logos on a slow loop. It stops under the pointer.", dependencies: [],
    usage: `import { LogoMarquee } from "@/components/lambda/logo-marquee";

export function Example() {
  return (
    <LogoMarquee title="Used by" logos={[{ name: "Northwind", logo: <svg viewBox="0 0 20 20" /> }]} />
  );
}`,
    whenToUse: ["Six logos or more. Ask before you show a customer."],
    props: [
      ["title", "string", "", "A line above."],
      ["logos", "{ name: string; logo: React.ReactNode }[]", "required", "Names and logos."],
      ["speed", "number", "40", "Pixels per second."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each name is read once. It stands still for people who ask for less motion, and it can be paused with the keyboard."],
  },
  {
    slug: "stats-band", name: "Stats band", description: "A few numbers that count up when they come into view.", dependencies: [],
    requires: ["animated-counter"],
    usage: `import { StatsBand } from "@/components/lambda/stats-band";

export function Example() {
  return (
    <StatsBand stats={[{ value: 1200, label: "Teams" }, { value: 0.999, format: { style: "percent", maximumFractionDigits: 1 }, label: "Uptime" }]} />
  );
}`,
    whenToUse: ["Three or four true numbers, with their source."],
    props: [
      ["title", "string", "", "A line above."],
      ["stats", "{ value, format?, label, source? }[]", "required", "Values, with the Intl format to write them."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The final value is read, not the counting."],
  },
  {
    slug: "faq-section", name: "FAQ section", description: "Questions and answers, by subject.", dependencies: [],
    requires: ["accordion", "sliding-highlight"],
    usage: `import { FaqSection } from "@/components/lambda/faq-section";

export function Example() {
  return (
    <FaqSection groups={[{ label: "Buying", items: [{ title: "Can I pay once?", content: "Yes, the license never ends." }] }]} />
  );
}`,
    whenToUse: ["The end of a landing or a pricing page."],
    props: [
      ["title", "string", "\"Questions\"", "Title of the section."],
      ["text", "React.ReactNode", "", "Under the title, for example a link to write to you."],
      ["groups", "{ label, items }[]", "required", "Questions, in groups when there are many."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each question is a heading with a button."],
  },
  {
    slug: "changelog-feed", name: "Changelog feed", description: "Versions, newest first, with what is new, better and fixed.", dependencies: [],
    requires: ["sliding-highlight"],
    usage: `import { ChangelogFeed } from "@/components/lambda/changelog-feed";

export function Example() {
  return (
    <ChangelogFeed
      entries={[{ version: "2.4", date: "Dec 18", title: "Offline mode", text: "Saved templates open without a network.", changes: [{ type: "New", text: "Offline library" }] }]}
    />
  );
}`,
    whenToUse: ["Telling people what changed."],
    props: [
      ["entries", "ChangelogEntry[]", "required", "Versions, newest first."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each version has its own link."],
  },
  {
    slug: "blog-grid", name: "Blog grid", description: "Articles with a cover, the first one bigger.", dependencies: [],
    requires: ["avatar", "sliding-highlight"],
    usage: `import { BlogGrid } from "@/components/lambda/blog-grid";

export function Example() {
  return (
    <BlogGrid
      posts={[{ title: "How we cut cold start", text: "Two libraries, gone.", href: "/blog/cold-start", category: "Engineering", date: "Dec 12", minutes: 6, author: "Tom Reed", cover: <img src="/covers/cold-start.jpg" alt="" /> }]}
    />
  );
}`,
    whenToUse: ["The home of a blog."],
    props: [
      ["posts", "BlogPost[]", "required", "Articles, newest first."],
      ["featured", "boolean", "true", "Makes the first post bigger."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["One link per article, on its title."],
  },
  {
    slug: "newsletter-signup", name: "Newsletter signup", description: "One field, one button, and what people will get.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["button", "input"],
    usage: `import { NewsletterSignup } from "@/components/lambda/newsletter-signup";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) throw new Error("It did not go through. Try again.");
  return res.json();
}

export function Example() {
  return (
    <NewsletterSignup
      title="One letter a month"
      text="What we built and what we learned."
      onSubmit={(email) => post("/api/newsletter", { email })}
    />
  );
}`,
    whenToUse: ["The end of an article or a page."],
    props: [
      ["title", "string", "required", "What it is."],
      ["text", "string", "required", "What people get, and how often."],
      ["onSubmit", "(email: string) => Promise<void>", "required", "Throw an Error to show its message."],
      ["action", "string", "\"Subscribe\"", "Text of the button."],
      ["note", "string", "", "Small print under the field."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The error is linked to the field, and the field gets the focus."],
  },
  {
    slug: "cta-section", name: "CTA section", description: "The last word of a page: one sentence, one button.", dependencies: [],
    usage: `import { Button } from "@/components/lambda/button";
import { CtaSection } from "@/components/lambda/cta-section";

export function Example() {
  return (
    <CtaSection title="Start with one screen" text="It takes a minute." actions={<Button size="lg">Get started</Button>} />
  );
}`,
    whenToUse: ["The bottom of a landing page, once."],
    props: [
      ["title", "string", "required", "One sentence."],
      ["text", "string", "", "A little more."],
      ["actions", "React.ReactNode", "required", "One main button, one other."],
      ["media", "React.ReactNode", "", "Bottom right, cut by the edge."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The picture is decorative and stays silent."],
  },
  {
    slug: "site-footer", name: "Site footer", description: "Links, social accounts, the state of your service and the legal line.", dependencies: [],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { SiteFooter } from "@/components/lambda/site-footer";

export function Example() {
  return (
    <SiteFooter
      logo="Lambda"
      columns={[{ label: "Product", links: [{ label: "Pricing", href: "/pricing" }] }]}
      social={[{ label: "GitHub", href: "https://github.com", logo: <BrandLogo brand="github" mono /> }]}
      legal="© 2026 Lambda"
    />
  );
}`,
    whenToUse: ["The end of every page of a site."],
    props: [
      ["logo", "React.ReactNode", "required", "Your logo."],
      ["text", "string", "", "One sentence about you."],
      ["columns", "{ label: string; links: { label: string; href: string }[] }[]", "required", "Links, by subject."],
      ["social", "{ label: string; href: string; logo: React.ReactNode }[]", "[]", "Accounts, with their logo."],
      ["legal", "React.ReactNode", "required", "Left side of the last line."],
      ["status", "{ label: string; href: string; ok: boolean }", "", "Link to your status page."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each column is a named navigation, and logos have names."],
  },
];
