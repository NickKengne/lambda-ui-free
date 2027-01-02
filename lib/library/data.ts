import { AI } from "./data-ai";
import { BLOCKS } from "./data-blocks";
import { CHARTS } from "./data-charts";
import { ARC } from "./data-arc";
import { LANDINGS } from "./data-landings";
import { MARKETING } from "./data-marketing";
import { MOTION } from "./data-motion";
import { MORE } from "./data-more";
import { NAVBARS } from "./data-navbars";
import { PAGES } from "./data-pages";
import { REST } from "./data-rest";
import { STUDIO } from "./data-studio";
import { TABLES } from "./data-tables";
import { TEMPLATES } from "./data-templates";
import { THREE_D } from "./data-three";
import { KIT, KIT2, KIT3, KIT4, KIT5 } from "./data-kit";

export { SITE_URL } from "@/lib/site";
import { SITE_URL } from "@/lib/site";

/** [name, type, default, description] */
export type PropRow = [name: string, type: string, fallback: string, description: string];

export interface LibraryItem {
  slug: string;
  name: string;
  description: string;
  dependencies: string[];
  /** Other Lambda UI components this one imports. */
  requires?: string[];
  /** Shared code: installable, but without its own page. */
  internal?: boolean;
  usage: string;
  whenToUse: string[];
  props: PropRow[];
  a11y: string[];
}

const RADIX = (name: string) => `@radix-ui/react-${name}`;

const CORE: LibraryItem[] = [
  {
    slug: "button", name: "Button",
    description: "A clear action in four weights and three sizes, with a loading state.",
    dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Button } from "@/components/lambda/button";

export function SaveBar() {
  return (
    <div className="flex gap-3">
      <Button variant="secondary">Cancel</Button>
      <Button>Save changes</Button>
    </div>
  );
}`,
    whenToUse: ["Any single action: save, continue, cancel.", "Use primary once per view, secondary for the rest.", "For destructive actions that cannot be undone, prefer Hold to confirm."],
    props: [["variant", '"primary" | "secondary" | "ghost" | "danger"', '"primary"', "Visual weight."], ["size", '"sm" | "md" | "lg" | "icon"', '"md"', "Height and padding. Icon is square."], ["loading", "boolean", "false", "Shows a spinner and disables the button."], ["...props", "ButtonHTMLAttributes", "", "Forwarded to the native button."]],
    a11y: ["Native button, with type=\"button\" by default.", "aria-busy is set while loading.", "Icon-only buttons need an aria-label."],
  },
  {
    slug: "action-button", name: "Action button",
    description: "Give it a promise. The label rolls from idle to pending, then to success or error.",
    dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"], requires: ["button"],
    usage: `import { ActionButton } from "@/components/lambda/action-button";

export function Publish() {
  return (
    <ActionButton
      action={() => fetch("/api/publish", { method: "POST" })}
      pendingLabel="Publishing"
      successLabel="Published"
    >
      Publish
    </ActionButton>
  );
}`,
    whenToUse: ["Async work whose result fits on the button itself.", "If the result needs an explanation, pair a Button with a Toast."],
    props: [["action", "() => Promise<unknown>", "required", "Runs on click. A rejection shows the error label."], ["pendingLabel", "string", '"Working"', "Label while the promise runs."], ["successLabel", "string", '"Done"', "Label once it resolves."], ["errorLabel", "string", '"Try again"', "Label once it rejects."], ["resetAfter", "number", "1800", "How long the result stays, in ms."]],
    a11y: ["Label changes are announced politely.", "With reduced motion, labels fade instead of rolling."],
  },
  {
    slug: "copy-button", name: "Copy button",
    description: "Copies a value to the clipboard and confirms it in place.",
    dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { CopyButton } from "@/components/lambda/copy-button";

export function InviteLink() {
  return <CopyButton value="https://example.com/invite" label="Copy link" />;
}`,
    whenToUse: ["Links, commands, tokens and code.", "Leave out the label when the button sits next to the value."],
    props: [["value", "string", "required", "Text written to the clipboard."], ["label", "string", "", "Visible label. Icon only without it."]],
    a11y: ["The accessible name changes to Copied after a successful copy."],
  },
  {
    slug: "hold-to-confirm", name: "Hold to confirm",
    description: "A destructive action that only fires after a deliberate press and hold.",
    dependencies: [],
    usage: `import { HoldToConfirm } from "@/components/lambda/hold-to-confirm";

export function DeleteProject() {
  return (
    <HoldToConfirm onConfirm={() => console.log("deleted")}>
      Hold to delete
    </HoldToConfirm>
  );
}`,
    whenToUse: ["Irreversible actions, instead of an extra confirmation dialog.", "Say what happens in the label: Hold to delete."],
    props: [["onConfirm", "() => void", "required", "Called once the hold completes."], ["duration", "number", "1200", "Hold time in ms."], ["confirmedLabel", "string", '"Deleted"', "Label after confirmation."]],
    a11y: ["Works by holding Space or Enter.", "Releasing, leaving or blurring the button cancels."],
  },
  {
    slug: "input", name: "Input",
    description: "A text field with its label, hint, error and icon already wired together.",
    dependencies: [],
    usage: `import { Input } from "@/components/lambda/input";

export function EmailField() {
  return (
    <Input
      label="Email"
      type="email"
      placeholder="you@example.com"
      hint="We only use it for receipts."
    />
  );
}`,
    whenToUse: ["Any single-line text.", "Use Password field for secrets and Textarea for longer text."],
    props: [["label", "string", "", "Visible label, linked to the field."], ["hint", "string", "", "Help text below the field."], ["error", "string", "", "Replaces the hint and marks the field invalid."], ["icon", "ReactNode", "", "Icon shown on the left."]],
    a11y: ["Hint and error are linked with aria-describedby.", "aria-invalid is set when there is an error.", "Without a label, pass an aria-label."],
  },
  {
    slug: "password-field", name: "Password field",
    description: "Show or hide the password, with a strength meter that fills as you type.",
    dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"], requires: ["input"],
    usage: `import { PasswordField } from "@/components/lambda/password-field";

export function NewPassword() {
  return <PasswordField label="New password" placeholder="At least 8 characters" />;
}`,
    whenToUse: ["Sign-up and password change forms.", "On sign-in, set showStrength to false and autoComplete to current-password."],
    props: [["showStrength", "boolean", "true", "Shows the strength meter."], ["...props", "InputProps", "", "Everything Input accepts except type and value."]],
    a11y: ["The toggle is a real button with a pressed state.", "Strength is also written out as text, not only as color.", "The meter is a hint. Enforce the real rules on the server."],
  },
  {
    slug: "textarea", name: "Textarea",
    description: "Grows with its content and counts characters when you set a limit.",
    dependencies: [], requires: ["input"],
    usage: `import { Textarea } from "@/components/lambda/textarea";

export function Bio() {
  return <Textarea label="Bio" maxLength={160} placeholder="A few words about you" />;
}`,
    whenToUse: ["Messages, notes and descriptions."],
    props: [["label", "string", "", "Visible label."], ["maxLength", "number", "", "Limits the text and shows a counter."], ["rows", "number", "3", "Minimum height, in lines."]],
    a11y: ["The label is linked to the field."],
  },
  {
    slug: "select", name: "Select",
    description: "Pick one option from a list, with an optional description per option.",
    dependencies: [RADIX("select"), "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Select } from "@/components/lambda/select";

export function Role() {
  return (
    <Select
      aria-label="Role"
      defaultValue="editor"
      options={[
        { value: "viewer", label: "Viewer" },
        { value: "editor", label: "Editor" },
      ]}
    />
  );
}`,
    whenToUse: ["Five options or more.", "For two to four options, use Segmented control or Radio cards."],
    props: [["options", "{ value, label, description?, disabled? }[]", "required", "Choices, in order."], ["placeholder", "string", '"Select"', "Shown before a choice is made."], ["value / defaultValue", "string", "", "Controlled or initial value."], ["onValueChange", "(value: string) => void", "", "Called on selection."]],
    a11y: ["Arrow keys, Home, End and type-ahead work.", "Pass an aria-label when there is no visible label."],
  },
  {
    slug: "checkbox", name: "Checkbox",
    description: "A small checkbox whose tick draws itself, with an optional label and description.",
    dependencies: [RADIX("checkbox")],
    usage: `import { Checkbox } from "@/components/lambda/checkbox";

export function Updates() {
  return <Checkbox label="Product updates" description="One email a month." />;
}`,
    whenToUse: ["Independent choices, or accepting terms.", "Use Switch when the change applies immediately."],
    props: [["label", "ReactNode", "", "Clickable label."], ["description", "string", "", "Help text below the label."], ["checked", 'boolean | "indeterminate"', "", "Controlled state."], ["onCheckedChange", "(checked) => void", "", "Called on change."]],
    a11y: ["Space toggles it.", "Supports the indeterminate state for parent checkboxes."],
  },
  {
    slug: "radio-cards", name: "Radio cards",
    description: "One choice among a few, each with room for a description and a price.",
    dependencies: [RADIX("radio-group")],
    usage: `import { RadioCards } from "@/components/lambda/radio-cards";

export function Shipping() {
  return (
    <RadioCards
      aria-label="Shipping"
      defaultValue="standard"
      options={[
        { value: "standard", label: "Standard", description: "3 to 5 days", meta: "$0" },
        { value: "express", label: "Express", description: "Tomorrow", meta: "$12" },
      ]}
    />
  );
}`,
    whenToUse: ["Plans, shipping and any choice that needs explaining."],
    props: [["options", "{ value, label, description?, meta?, disabled? }[]", "required", "Cards, in order."], ["value / defaultValue", "string", "", "Controlled or initial value."], ["onValueChange", "(value: string) => void", "", "Called on selection."]],
    a11y: ["A real radio group: arrow keys move the selection.", "Pass an aria-label that names the choice."],
  },
  {
    slug: "switch", name: "Switch",
    description: "On or off, applied right away.",
    dependencies: [RADIX("switch")],
    usage: `import { Switch } from "@/components/lambda/switch";

export function Notifications() {
  return <Switch aria-label="Notifications" defaultChecked />;
}`,
    whenToUse: ["Settings that apply immediately.", "Use Checkbox inside a form with a submit button."],
    props: [["checked / defaultChecked", "boolean", "false", "Controlled or initial state."], ["onCheckedChange", "(checked: boolean) => void", "", "Called on change."], ["disabled", "boolean", "false", "Prevents interaction."]],
    a11y: ["Exposed as a switch. Space and Enter toggle it.", "Needs a label or an aria-label."],
  },
  {
    slug: "segmented-control", name: "Segmented control",
    description: "Two to four options side by side, with a marker that slides to the selection.",
    dependencies: [RADIX("radio-group")], requires: ["sliding-highlight"],
    usage: `import { SegmentedControl } from "@/components/lambda/segmented-control";

export function Period() {
  return (
    <SegmentedControl
      aria-label="Period"
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  );
}`,
    whenToUse: ["Switching a view or a filter.", "Use Tabs when each option has its own panel."],
    props: [["options", "{ value, label }[]", "required", "Segments, in order."], ["value / defaultValue", "string", "first option", "Controlled or initial value."], ["onValueChange", "(value: string) => void", "", "Called on selection."]],
    a11y: ["A radio group: arrow keys move the selection.", "With reduced motion the key jumps instead of sliding."],
  },
  {
    slug: "slider", name: "Slider",
    description: "A thin track for one value or a range, with the value shown while you drag.",
    dependencies: [RADIX("slider")],
    usage: `import { Slider } from "@/components/lambda/slider";

export function Volume() {
  return <Slider aria-label="Volume" defaultValue={[60]} format={(v) => \`\${v}%\`} />;
}`,
    whenToUse: ["Approximate values where the exact number matters less.", "Pass two values for a range."],
    props: [["value / defaultValue", "number[]", "[50]", "One value, or two for a range."], ["format", "(value: number) => string", "String", "Text in the bubble, also read aloud."], ["bubble", "boolean", "true", "Turn off when the value is already written next to the slider."], ["min / max / step", "number", "0 / 100 / 1", "Bounds and increment."], ["onValueChange", "(value: number[]) => void", "", "Called while dragging."]],
    a11y: ["Arrow keys step, Page Up and Page Down take larger steps.", "The formatted value is exposed as aria-valuetext."],
  },
  {
    slug: "tabs", name: "Tabs",
    description: "Panels behind a tab strip, with a fine line that follows the active tab.",
    dependencies: [RADIX("tabs")], requires: ["sliding-highlight"],
    usage: `import { Tabs } from "@/components/lambda/tabs";

export function Project() {
  return (
    <Tabs
      aria-label="Project"
      tabs={[
        { value: "overview", label: "Overview", content: "Summary" },
        { value: "activity", label: "Activity", content: "Recent events" },
      ]}
    />
  );
}`,
    whenToUse: ["Several views of the same object.", "Use links, not tabs, to move between pages."],
    props: [["tabs", "{ value, label, content }[]", "required", "Tabs and their panels."], ["value / defaultValue", "string", "first tab", "Controlled or initial tab."], ["onValueChange", "(value: string) => void", "", "Called when the tab changes."]],
    a11y: ["Arrow keys, Home and End move between tabs."],
  },
  {
    slug: "dropdown-menu", name: "Dropdown menu",
    description: "A list of actions with icons, shortcuts and a clear destructive style.",
    dependencies: [RADIX("dropdown-menu")],
    usage: `import { Button } from "@/components/lambda/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/lambda/dropdown-menu";

export function ProjectMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
        <DropdownMenuItem danger>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
    whenToUse: ["Secondary actions on an object.", "Use Select to choose a value."],
    props: [["icon", "ReactNode", "", "Icon before the item label."], ["shortcut", "string", "", "Shortcut hint. Display only."], ["danger", "boolean", "false", "Destructive style."], ["onSelect", "(event: Event) => void", "", "Called when the item is chosen."]],
    a11y: ["Arrow keys, type-ahead and Escape work.", "Focus returns to the trigger on close."],
  },
  {
    slug: "accordion", name: "Accordion",
    description: "Questions separated by hairlines, one open at a time.",
    dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Accordion } from "@/components/lambda/accordion";

export function Faq() {
  return (
    <Accordion
      defaultOpen={0}
      items={[
        { title: "Can I cancel?", content: "Yes, at any time." },
        { title: "Do you offer refunds?", content: "Within 14 days." },
      ]}
    />
  );
}`,
    whenToUse: ["FAQs and optional details.", "Do not hide information that everyone needs."],
    props: [["items", "{ title, content }[]", "required", "Sections, in order. Titles must be unique."], ["defaultOpen", "number", "", "Index open on first render."]],
    a11y: ["Headings contain real buttons with aria-expanded."],
  },
  {
    slug: "progress", name: "Progress",
    description: "A labelled hairline bar for a task with a known or unknown length.",
    dependencies: [RADIX("progress")], requires: ["animated-counter"],
    usage: `import { Progress } from "@/components/lambda/progress";

export function Upload() {
  return <Progress label="Uploading" value={64} />;
}`,
    whenToUse: ["Work you can measure.", "Leave value empty when the duration is unknown."],
    props: [["label", "string", "required", "Names the task."], ["value", "number", "", "From 0 to 100. Empty means unknown."]],
    a11y: ["Exposed as a progressbar with its current value."],
  },
  {
    slug: "badge", name: "Badge",
    description: "A small outlined label with a colored dot.",
    dependencies: [],
    usage: `import { Badge } from "@/components/lambda/badge";

export function Status() {
  return <Badge tone="success">Live</Badge>;
}`,
    whenToUse: ["Statuses, counts and categories."],
    props: [["tone", '"neutral" | "info" | "success" | "warning" | "danger" | "violet"', '"neutral"', "Color of the dot."], ["dot", "boolean", "true", "Dot before the label."]],
    a11y: ["Always write the status out. Color alone is not enough."],
  },
  {
    slug: "avatar-group", name: "Avatar group",
    description: "Overlapping avatars with a counter for the rest.",
    dependencies: [],
    requires: ["avatar"],
    usage: `import { AvatarGroup } from "@/components/lambda/avatar-group";

export function Team() {
  return <AvatarGroup max={3} people={[{ name: "Ana Silva" }, { name: "Leo Park" }]} />;
}`,
    whenToUse: ["Showing who is part of something, at a glance."],
    props: [["people", "{ name, src? }[]", "required", "A photo comes from src, or from AvatarPhotos. Initials are the last resort."], ["max", "number", "4", "Avatars shown before the counter."]],
    a11y: ["A real list. Each avatar is named after the person."],
  },
  {
    slug: "dialog", name: "Dialog",
    description: "A focused card on desktop that becomes a bottom sheet on phones.",
    dependencies: [RADIX("dialog"), "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Button } from "@/components/lambda/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/lambda/dialog";

export function Rename() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Rename</Button>
      </DialogTrigger>
      <DialogContent
        title="Rename project"
        description="Everyone on the team will see the new name."
        footer={<DialogClose asChild><Button>Save</Button></DialogClose>}
      />
    </Dialog>
  );
}`,
    whenToUse: ["A short task that must be finished or dismissed.", "Longer flows deserve their own page."],
    props: [["title", "string", "required", "Names the dialog."], ["description", "string", "", "Text under the title."], ["footer", "ReactNode", "", "Actions, right aligned."]],
    a11y: ["Focus is trapped, and returns to the trigger on close.", "Escape and a click outside close it."],
  },
  {
    slug: "tooltip", name: "Tooltip",
    description: "A short hint on hover or focus, with room for a shortcut.",
    dependencies: [RADIX("tooltip")],
    usage: `import { Button } from "@/components/lambda/button";
import { Tooltip } from "@/components/lambda/tooltip";

export function Search() {
  return (
    <Tooltip content="Search" shortcut="⌘K">
      <Button variant="secondary">Find</Button>
    </Tooltip>
  );
}`,
    whenToUse: ["Naming an icon button or showing a shortcut.", "Never put essential information in it: touch screens have no hover."],
    props: [["content", "ReactNode", "required", "The hint."], ["shortcut", "string", "", "Shortcut hint. Display only."], ["side", '"top" | "right" | "bottom" | "left"', '"top"', "Preferred side."], ["delay", "number", "250", "Delay before opening, in ms."]],
    a11y: ["Opens on keyboard focus, closes on Escape.", "The child must be focusable."],
  },
  {
    slug: "toast", name: "Toast",
    description: "A brief message in the corner, with a tone and an optional action such as Undo.",
    dependencies: ["sonner", "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { Button } from "@/components/lambda/button";
import { Toaster, toast } from "@/components/lambda/toast";

export function Archive() {
  return (
    <>
      <Button
        onClick={() =>
          toast({
            title: "Project archived",
            tone: "success",
            action: { label: "Undo", onClick: () => {} },
          })
        }
      >
        Archive
      </Button>
      <Toaster />
    </>
  );
}`,
    whenToUse: ["Confirming something that just happened.", "Errors people must fix belong next to the field."],
    props: [["title", "string", "required", "The message."], ["description", "string", "", "A second line."], ["tone", '"info" | "success" | "error"', '"info"', "Icon and color."], ["action", "{ label, onClick }", "", "One button."], ["duration", "number", "4000", "Time on screen, in ms."]],
    a11y: ["Toasts are announced politely.", "The timer pauses on hover."],
  },
];

export const LIBRARY: LibraryItem[] = [...CORE, ...MORE, ...CHARTS, ...TABLES, ...REST, ...AI, ...BLOCKS, ...MOTION, ...ARC, ...MARKETING, ...STUDIO, ...PAGES, ...TEMPLATES, ...KIT, ...KIT2, ...KIT3, ...KIT4, ...KIT5, ...NAVBARS, ...LANDINGS, ...THREE_D];

export const getItem = (slug: string) => LIBRARY.find((item) => item.slug === slug);

export const registryUrl = (slug: string) => `${SITE_URL}/r/${slug}.json`;
