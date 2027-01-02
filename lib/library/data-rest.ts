import type { LibraryItem, PropRow } from "./data";

const HUGE = ["@hugeicons/react", "@hugeicons/core-free-icons"];
const R = (name: string) => `@radix-ui/react-${name}`;
const CLASS: PropRow = ["className", "string", "", "Extra classes on the root."];
const LABEL: PropRow = ["label", "string", "required", "Names it, on screen or for screen readers."];
const change = (value: string, note = "Called on every change."): PropRow => ["onValueChange", `(${value}) => void`, "", note];

const indent = (code: string, by: string) => code.split("\n").map((line) => (line ? by + line : line)).join("\n");
const use = (slug: string, names: string, jsx: string, before = "", inside = "") =>
  `import { ${names} } from "@/components/lambda/${slug}";\n${before ? `${/^import/.test(before) ? "" : "\n"}${before}\n` : ""}\nexport function Example() {\n${inside ? `${indent(inside, "  ")}\n\n` : ""}  return (\n${indent(jsx, "    ")}\n  );\n}`;
const ICON = (name: string) => `import { HugeiconsIcon } from "@hugeicons/react";\nimport { ${name} } from "@hugeicons/core-free-icons";`;
const icon = (name: string) => `<HugeiconsIcon icon={${name}} />`;

export const REST: LibraryItem[] = [
  // Buttons
  {
    slug: "button-group", name: "Button group", description: "Related buttons joined into one shape.", dependencies: [],
    usage: use("button-group", "ButtonGroup", `<ButtonGroup aria-label="Zoom">\n  <Button variant="secondary">Out</Button>\n  <Button variant="secondary">In</Button>\n</ButtonGroup>`, 'import { Button } from "@/components/lambda/button";'),
    whenToUse: ["Two to four actions on the same thing.", "To choose one option among several, use a Segmented control."],
    props: [["aria-label", "string", "required", "What the buttons act on."], ["children", "ReactNode", "required", "Buttons or menu triggers."], CLASS],
    a11y: ["A named group. Each button keeps its own Tab stop."],
  },
  {
    slug: "floating-button-group", name: "Floating button group", description: "A tool palette that floats above a canvas.", dependencies: [R("toggle-group")], requires: ["sliding-highlight"],
    usage: use("floating-button-group", "FloatingButtonGroup", `<FloatingButtonGroup\n  aria-label="Tools"\n  defaultValue="edit"\n  items={[\n    { value: "edit", label: "Edit", icon: ${icon("PencilEdit02Icon")} },\n    { value: "comment", label: "Comment", icon: ${icon("Comment01Icon")} },\n  ]}\n/>`, ICON("Comment01Icon, PencilEdit02Icon")),
    whenToUse: ["Editors, maps, whiteboards.", "Place it with className: it has no position of its own."],
    props: [["items", '({ value, label, icon } | "separator")[]', "required", "The tools."], ["value / defaultValue", "string", "", "Active tool."], change("value: string"), ["aria-label", "string", "required", "Names the palette."], CLASS],
    a11y: ["One Tab stop, then arrow keys.", "Every icon has a name."],
  },
  {
    slug: "expanding-button-group", name: "Expanding button group", description: "One round button that opens into a row of actions.", dependencies: ["motion", ...HUGE],
    usage: use("expanding-button-group", "ExpandingButtonGroup", `<ExpandingButtonGroup\n  label="Create"\n  actions={[{ label: "Image", icon: ${icon("Image01Icon")}, onSelect: () => addImage() }]}\n/>`, ICON("Image01Icon")),
    whenToUse: ["Quick creation, where space is short.", "Beyond five actions, use a Dropdown menu."],
    props: [LABEL, ["actions", "{ label, icon, onSelect? }[]", "required", "Up to five."], CLASS],
    a11y: ["The button says whether it is open.", "Escape closes and gives focus back."],
  },
  {
    slug: "action-swap", name: "Action swap", description: "The button gives way to its result, with a way back.", dependencies: ["motion", ...HUGE],
    usage: use("action-swap", "ActionSwap", `<ActionSwap done="Invited" onAction={() => invite()} onUndo={() => cancel()}>\n  Invite\n</ActionSwap>`),
    whenToUse: ["Small actions people may take back: follow, invite, archive.", "If the action takes time, use an Action button."],
    props: [["children", "ReactNode", "required", "Label of the button."], ["done", "string", "required", "What replaces it."], ["undoLabel", "string", '"Undo"', "Way back."], ["onAction / onUndo", "() => void", "", "What really happens."], CLASS],
    a11y: ["Focus follows to the button that replaces the first one.", "The result is announced."],
  },
  {
    slug: "icon-morph", name: "Icon morph", description: "An icon button whose icon turns into the other one.", dependencies: [],
    usage: use("icon-morph", "IconMorph", `<IconMorph\n  labels={["Play", "Pause"]}\n  icons={[${icon("PlayIcon")}, ${icon("PauseIcon")}]}\n  onChange={(playing) => setPlaying(playing)}\n/>`, ICON("PauseIcon, PlayIcon")),
    whenToUse: ["Two opposite states: play and pause, menu and close."],
    props: [["icons", "[ReactNode, ReactNode]", "required", "Off, then on."], ["labels", "[string, string]", "required", "What a click does in each state."], ["on / defaultOn", "boolean", "false", "Current state."], ["onChange", "(on: boolean) => void", "", "Called on every click."], CLASS],
    a11y: ["The name changes with the icon, so it always says what will happen."],
  },
  {
    slug: "confirm-morph", name: "Confirm morph", description: "The button asks once more, in place, before it acts.", dependencies: ["motion", ...HUGE],
    usage: use("confirm-morph", "ConfirmMorph", `<ConfirmMorph confirmLabel="Remove for good?" onConfirm={() => remove()}>\n  Remove\n</ConfirmMorph>`),
    whenToUse: ["Light deletions in a list or a toolbar.", "If people need details before they decide, use a Confirm popover or a Dialog."],
    props: [["children", "ReactNode", "required", "First label."], ["confirmLabel", "string", '"Are you sure?"', "Second label."], ["onConfirm", "() => void", "required", "Runs on the second click."], ["timeout", "number", "4000", "Goes back by itself, in ms."], CLASS],
    a11y: ["The question is announced.", "Escape, or leaving the button, cancels."],
  },
  {
    slug: "theme-switcher", name: "Theme switcher", description: "System, light or dark, in one small pill.", dependencies: [...HUGE, R("radio-group")], requires: ["sliding-highlight"],
    usage: use("theme-switcher", "ThemeSwitcher", `<ThemeSwitcher value={theme} onValueChange={setTheme} />`, 'import { useTheme } from "next-themes";', "const { theme, setTheme } = useTheme();"),
    whenToUse: ["Footers and settings.", "With next-themes, render it after the page has mounted: the theme is unknown on the server."],
    props: [["value", '"system" | "light" | "dark"', "", "Current choice."], ["onValueChange", "(theme: string) => void", "required", "Apply the theme here."], CLASS],
    a11y: ["A radio group: arrow keys move between themes."],
  },
  // Menus
  {
    slug: "user-menu", name: "User menu", description: "Who is signed in, their shortcuts and the way out.", dependencies: HUGE, requires: ["avatar", "dropdown-menu"],
    usage: use("user-menu", "UserMenu", `<UserMenu\n  user={{ name: "Ana Silva", email: "ana@example.com" }}\n  detail="Lifetime plan"\n  items={[{ label: "Settings", onSelect: () => openSettings() }]}\n  onSignOut={() => signOut()}\n/>`),
    whenToUse: ["The bottom of a sidebar or the corner of a navbar."],
    props: [["user", "{ name, email, src? }", "required", "Person signed in."], ["detail", "string", "", "Second line, for example the plan."], ["items", '({ label, icon?, shortcut?, onSelect? } | "separator")[]', "required", "Entries of the menu."], ["onSignOut", "() => void", "required", "Last entry."], CLASS],
    a11y: ["Follows the menu pattern: arrows, letters, Escape."],
  },
  // Text fields
  {
    slug: "expanding-search", name: "Expanding search", description: "A search icon until it is needed.", dependencies: HUGE,
    usage: use("expanding-search", "ExpandingSearch", `<ExpandingSearch placeholder="Search invoices" onSearch={(query) => filter(query)} />`),
    whenToUse: ["Toolbars where search is secondary.", "If people search all the time, keep a Search field visible."],
    props: [["placeholder", "string", '"Search"', "Also names the field."], ["onSearch", "(query: string) => void", "", "Called on every change."], ["width", "number", "220", "Open width, in pixels."], CLASS],
    a11y: ["Opening moves focus to the field.", "Escape clears, closes and gives focus back to the icon."],
  },
  {
    slug: "form-field", name: "Form field", description: "Ties a label, a hint and an error to any control.", dependencies: [],
    usage: use("form-field", "FormField", `<FormField label="Bundle ID" hint="Same as in App Store Connect.">\n  <input className="h-8 rounded-lg border px-2.5" />\n</FormField>`),
    whenToUse: ["Controls without their own label, from here or from another library.", "Input and Textarea already have a label."],
    props: [LABEL, ["hint", "string", "", "Help under the control."], ["error", "string", "", "Replaces the hint."], ["optional", "boolean", "false", "Written next to the label."], ["children", "ReactElement", "required", "Must accept id and aria attributes."], CLASS],
    a11y: ["Sets id, aria-describedby and aria-invalid on the control.", "Errors are announced when they appear."],
  },
  // Special inputs
  {
    slug: "money-input", name: "Money input", description: "An amount that groups its thousands while you type.", dependencies: [], requires: ["input"],
    usage: use("money-input", "MoneyInput", `<MoneyInput label="Price" currency="EUR" defaultValue={129} onValueChange={(value) => setPrice(value)} />`),
    whenToUse: ["Prices, budgets, invoices.", "Store the amount in cents: the value here is a plain number."],
    props: [LABEL, ["currency", "string", '"USD"', "ISO code. Sets the symbol and the decimals."], ["defaultValue", "number", "", "Starting amount."], change("value: number | null"), CLASS],
    a11y: ["Opens the number keyboard on phones.", "The currency is read with the field."],
  },
  {
    slug: "phone-input", name: "Phone input", description: "A phone number, grouped the way each country writes it.", dependencies: [], requires: ["input", "select"],
    usage: use("phone-input", "PhoneInput", `<PhoneInput label="Phone" defaultCountry="FR" onValueChange={(phone, complete) => setPhone(phone)} />`),
    whenToUse: ["Sign up, delivery, two-factor setup.", "It checks the length only. Send a code to be sure the number is real.", "Twelve countries are included. Add yours to the list in the file."],
    props: [LABEL, ["defaultCountry", "string", '"US"', "Country code."], change("value: string, complete: boolean", "International form, for example +33612345678."), CLASS],
    a11y: ["The country list is native, so phones show their own picker.", "Works with the browser's autofill."],
  },
  // Toggles
  {
    slug: "billing-toggle", name: "Billing toggle", description: "Monthly or yearly, with what people save.", dependencies: [], requires: ["segmented-control"],
    usage: use("billing-toggle", "BillingToggle", `<BillingToggle saving="Save 20%" onValueChange={(period) => setPeriod(period)} />`),
    whenToUse: ["Above the plans of a pricing page."],
    props: [["value / defaultValue", '"monthly" | "yearly"', '"monthly"', "Selected period."], ["saving", "string", "", "Next to Yearly."], change('period: "monthly" | "yearly"'), CLASS],
    a11y: ["A radio group: arrow keys switch."],
  },
  {
    slug: "rating", name: "Rating", description: "Stars to give a score, or to show an average.", dependencies: [],
    usage: use("rating", "Rating", `<Rating label="Your rating" onValueChange={(stars) => save(stars)} />`),
    whenToUse: ["Reviews and quick feedback.", "Use readOnly for averages such as 4.6."],
    props: [LABEL, ["defaultValue", "number", "0", "Starting score."], ["max", "number", "5", "Number of stars."], ["readOnly", "boolean", "false", "Shows decimals, takes no input."], change("value: number"), CLASS],
    a11y: ["Real radio buttons: arrows choose, each star has a name.", "Read only, it is announced as one score."],
  },
  // Sliders
  {
    slug: "elastic-slider", name: "Elastic slider", description: "Pull past the end and the track stretches, then springs back.", dependencies: ["motion", R("slider")],
    usage: use("elastic-slider", "ElasticSlider", `<ElasticSlider aria-label="Volume" defaultValue={60} onValueChange={(volume) => setVolume(volume)} />`),
    whenToUse: ["Volume, brightness, anything people adjust by feel."],
    props: [["aria-label", "string", "required", "Names the slider."], ["min / max", "number", "0 / 100", "Limits."], ["start / end", "ReactNode", "", "Icons at both ends."], ["defaultValue", "number", "50", "Starting value."], change("value: number"), CLASS],
    a11y: ["Arrow keys, Home and End work.", "No stretch with reduced motion."],
  },
  {
    slug: "range-histogram", name: "Range histogram", description: "A range filter that shows where the results are.", dependencies: [R("slider")], requires: ["animated-counter"],
    usage: use("range-histogram", "RangeHistogram", `<RangeHistogram\n  label="Price"\n  min={0}\n  max={200}\n  counts={[4, 12, 28, 40, 22, 9, 3, 1]}\n  format={(value) => \`$\${value}\`}\n/>`),
    whenToUse: ["Price, date or size filters over many results."],
    props: [LABEL, ["counts", "number[]", "required", "Results in each equal slice."], ["min / max / step", "number", "step 1", "Limits and precision."], ["defaultValue", "[number, number]", "[min, max]", "Starting range."], ["format", "(value: number) => string", "", "How values are written."], change("range: [number, number]"), CLASS],
    a11y: ["Two named handles, driven by the arrow keys.", "The number of results is announced."],
  },
  {
    slug: "time-picker", name: "Time picker", description: "Type a time the way you say it, or pick one from the list.", dependencies: HUGE, requires: ["input"],
    usage: use("time-picker", "TimePicker", `<TimePicker label="Starts at" defaultValue="09:30" onValueChange={(time) => setStart(time)} />`),
    whenToUse: ["Meetings, reminders, opening hours.", "It understands 9, 930, 9:30pm and 21h30."],
    props: [LABEL, ["defaultValue", "string", "", 'On 24 hours, for example "09:30".'], ["step", "number", "30", "Minutes between suggestions."], ["hour12", "boolean", "true", "Shows AM and PM."], change("value: string", "Always on 24 hours."), CLASS],
    a11y: ["A combobox: arrows go through the list, Enter confirms, Escape cancels."],
  },
  {
    slug: "file-dropzone", name: "File dropzone", description: "Drop files, follow their upload, remove them.", dependencies: HUGE,
    usage: use("file-dropzone", "FileDropzone", `<FileDropzone\n  label="Add screenshots"\n  accept="image/*"\n  maxSize={5_000_000}\n  upload={(file, onProgress, signal) => send(file, onProgress, signal)}\n/>`),
    whenToUse: ["Attachments and imports.", "Check type and size again on the server."],
    props: [LABEL, ["upload", "(file, onProgress, signal) => Promise", "required", "Sends one file."], ["accept", "string", "", 'For example "image/*,.pdf".'], ["maxSize", "number", "", "In bytes."], ["onRemove", "(name: string) => void", "", "Delete the file here."], CLASS],
    a11y: ["A real file input: Tab, then Space or Enter.", "Errors and progress are announced."],
  },
  {
    slug: "mega-menu", name: "Mega menu", description: "Navigation whose panel slides from one section to the next.", dependencies: [R("navigation-menu"), ...HUGE],
    usage: use("mega-menu", "MegaMenu", `<MegaMenu\n  items={[\n    { label: "Product", links: [{ label: "Inbox", href: "/inbox", description: "Everything in one place." }] },\n    { label: "Pricing", href: "/pricing" },\n  ]}\n/>`),
    whenToUse: ["Marketing sites with many pages.", "On phones, show the same links in a Drawer."],
    props: [["items", "({ label, links } | { label, href })[]", "required", "A panel, or a plain link."], CLASS],
    a11y: ["Opens with hover, click or the keyboard.", "Escape closes the panel."],
  },
  {
    slug: "table-of-contents", name: "Table of contents", description: "Follows the reader and marks the current section.", dependencies: [], requires: ["sliding-highlight"],
    usage: use("table-of-contents", "TableOfContents", `<TableOfContents\n  items={[\n    { id: "install", label: "Install" },\n    { id: "usage", label: "Usage" },\n  ]}\n/>`),
    whenToUse: ["Docs, long articles, legal pages."],
    props: [["items", "{ id, label, level? }[]", "required", "Ids of the headings, in order."], ["title", "string", '"On this page"', "Above the list."], ["container", "RefObject<HTMLElement | null>", "the page", "Element that scrolls."], CLASS],
    a11y: ["A named navigation with real links.", "The current section has aria-current."],
  },
  // Expand
  {
    slug: "scroll-area", name: "Scroll area", description: "Native scrolling with a thin bar that looks the same everywhere.", dependencies: [R("scroll-area")],
    usage: use("scroll-area", "ScrollArea", `<ScrollArea aria-label="Releases" className="h-48">\n  Long content\n</ScrollArea>`),
    whenToUse: ["Panels and lists inside an app.", "Never for the whole page."],
    props: [["aria-label", "string", "required", "Names the area."], ["orientation", '"vertical" | "horizontal" | "both"', '"vertical"', "Which bars to show."], ["className", "string", "", "Give it a height or a width."]],
    a11y: ["Can be focused and scrolled with the keyboard."],
  },
  {
    slug: "expandable-text", name: "Expandable text", description: "Cuts long text after a few lines, only when needed.", dependencies: [],
    usage: use("expandable-text", "ExpandableText", `<ExpandableText lines={3}>A long description.</ExpandableText>`),
    whenToUse: ["Descriptions, reviews, release notes."],
    props: [["children", "ReactNode", "required", "The text."], ["lines", "number", "3", "Lines shown at first."], ["moreLabel / lessLabel", "string", '"Show more" / "Show less"', "The button."], CLASS],
    a11y: ["The full text is always there for screen readers."],
  },
  // Overlays
  {
    slug: "bottom-sheet", name: "Bottom sheet", description: "Slides up, follows the finger, closes with a flick.", dependencies: ["vaul"],
    usage: use("bottom-sheet", "BottomSheet, BottomSheetContent, BottomSheetTrigger", `<BottomSheet>\n  <BottomSheetTrigger>Share</BottomSheetTrigger>\n  <BottomSheetContent title="Share the project">Any content</BottomSheetContent>\n</BottomSheet>`),
    whenToUse: ["Choices and short forms on phones.", "On wide screens, a Dialog or a Drawer fits better."],
    props: [["title", "string", "required", "Names the sheet."], ["description", "string", "", "A line under the title."], ["footer", "ReactNode", "", "Buttons, always visible."], ["snapPoints", "(number | string)[]", "", "On BottomSheet, to stop halfway."]],
    a11y: ["Focus stays inside and comes back.", "Escape or a tap outside closes it."],
  },
  {
    slug: "hover-card", name: "Hover card", description: "A preview of where a link goes.", dependencies: [R("hover-card")],
    usage: use("hover-card", "HoverCard", `<HoverCard content="Designer in Lisbon">\n  <a href="/ana">Ana Silva</a>\n</HoverCard>`),
    whenToUse: ["People, issues, pages mentioned in a text.", "It does not open on touch, so never put anything there that people need."],
    props: [["children", "ReactElement", "required", "A link."], ["content", "ReactNode", "required", "The preview."], ["side", '"top" | "right" | "bottom" | "left"', '"bottom"', "Preferred side."], ["delay", "number", "300", "Before opening, in ms."], CLASS],
    a11y: ["Opens on keyboard focus too.", "The link works without the card."],
  },
  {
    slug: "confirm-popover", name: "Confirm popover", description: "A short question, right next to the button.", dependencies: [], requires: ["button", "popover"],
    usage: use("confirm-popover", "ConfirmPopover", `<ConfirmPopover danger title="Delete this key?" confirmLabel="Delete" onConfirm={() => remove()}>\n  <button>Delete</button>\n</ConfirmPopover>`),
    whenToUse: ["Small actions that cannot be undone.", "If a lot is lost, use a Dialog and make people type a name."],
    props: [["title", "string", "required", "The question."], ["description", "string", "", "What happens next."], ["confirmLabel", "string", '"Confirm"', "Use a verb."], ["danger", "boolean", "false", "Red button."], ["onConfirm", "() => void | Promise", "required", "A promise shows the wait."]],
    a11y: ["Focus starts on Cancel, the safe choice.", "A failure is announced and the popover stays open."],
  },
  // Messages
  {
    slug: "announcement-bar", name: "Announcement bar", description: "One line of news at the top of the page.", dependencies: HUGE,
    usage: use("announcement-bar", "AnnouncementBar", `<AnnouncementBar tag="New" storageKey="charts-2026" link={{ label: "See them", href: "/charts" }}>\n  Twelve charts have landed.\n</AnnouncementBar>`),
    whenToUse: ["A launch, an offer, planned maintenance.", "One at a time."],
    props: [["children", "ReactNode", "required", "The news."], ["tag", "string", "", "Short word before it."], ["link", "{ label, href }", "", "Where to go."], ["storageKey", "string", "", "Remembers that it was closed."], CLASS],
    a11y: ["A named region that people can skip."],
  },
  {
    slug: "cookie-consent", name: "Cookie consent", description: "Refusing is as easy as accepting.", dependencies: [], requires: ["button", "switch"],
    usage: use("cookie-consent", "CookieConsent", `<CookieConsent\n  policyHref="/privacy"\n  categories={[\n    { id: "essential", label: "Essential", description: "Sign in and security.", required: true },\n    { id: "analytics", label: "Analytics", description: "How the site is used." },\n  ]}\n  onSave={(accepted) => start(accepted)}\n/>`),
    whenToUse: ["Sites that use cookies people can refuse.", "It only collects the choice. Store it, and load scripts after it."],
    props: [["categories", "{ id, label, description, required? }[]", "required", "Kinds of cookies."], ["onSave", "(accepted: string[]) => void", "required", "The accepted ids."], ["policyHref", "string", "", "Your policy."], CLASS],
    a11y: ["It does not trap focus or block the page."],
  },
  {
    slug: "undo-toast", name: "Undo toast", description: "Act at once, and leave a few seconds to take it back.", dependencies: ["sonner"], requires: ["toast"],
    usage: use("undo-toast", "undoToast", `<>\n  <button onClick={() => undoToast({ title: "Project archived", onUndo: restore, onCommit: archive })}>Archive</button>\n  <Toaster />\n</>`, 'import { Toaster } from "@/components/lambda/toast";'),
    whenToUse: ["Archive, delete, move: instead of asking first."],
    props: [["title", "string", "required", "What just happened."], ["onUndo", "() => void", "required", "Put things back."], ["onCommit", "() => void", "", "Runs when the delay is over. Delete for real here."], ["duration", "number", "6000", "Time to change one's mind, in ms."]],
    a11y: ["The delay stops while the pointer is on the toast.", "Announced politely. Offer another way back for people who need more time."],
  },
  // Progress
  {
    slug: "countdown", name: "Countdown", description: "Days, hours, minutes and seconds to a date.", dependencies: [], requires: ["animated-counter"],
    usage: use("countdown", "Countdown", `<Countdown label="Launch offer" to={new Date("2027-01-15T09:00:00Z")}>\n  The offer is over.\n</Countdown>`),
    whenToUse: ["A real launch or a real deadline.", "A fake countdown that starts again costs you people's trust."],
    props: [LABEL, ["to", "Date", "required", "The end."], ["children", "ReactNode", "", "Shown once it is over."], ["onComplete", "() => void", "", "Called at the end."], CLASS],
    a11y: ["Has the timer role, and is not read out every second."],
  },
  {
    slug: "onboarding-checklist", name: "Onboarding checklist", description: "First steps, one open at a time.", dependencies: HUGE, requires: ["animated-counter", "button"],
    usage: use("onboarding-checklist", "OnboardingChecklist", `<OnboardingChecklist\n  title="Get started"\n  done={["account"]}\n  steps={[\n    { id: "account", label: "Create your account", description: "Done.", action: "Create" },\n    { id: "app", label: "Add an app", description: "Paste its App Store link.", action: "Add an app" },\n  ]}\n  onStart={(id) => open(id)}\n/>`),
    whenToUse: ["The first days in a product. Three to six steps."],
    props: [["title", "string", "required", "Above the steps."], ["steps", "{ id, label, description, action }[]", "required", "In order."], ["done", "string[]", "required", "Ids of the finished steps."], ["onStart", "(id: string) => void", "required", "The step's button was clicked."], ["doneLabel", "string", '"You are all set"', "Title once finished."], CLASS],
    a11y: ["Each step says whether it is open and done.", "Progress is exposed as a progress bar."],
  },
  // Avatars
  {
    slug: "presence-stack", name: "Presence stack", description: "Who is on the page right now, live.", dependencies: ["motion"], requires: ["avatar"],
    usage: use("presence-stack", "PresenceStack", `<PresenceStack people={[{ name: "Ana Silva", active: true }, { name: "Leo Park" }]} />`),
    whenToUse: ["Shared documents and boards.", "For people who do not come and go, use an Avatar group."],
    props: [["people", "{ name, src?, active? }[]", "required", "Active means editing now."], ["max", "number", "4", "Before the +N counter."], CLASS],
    a11y: ["Arrivals and departures are announced as one sentence."],
  },
  // Cards
  {
    slug: "card", name: "Card", description: "A plain surface with a header, a body and a footer.", dependencies: [],
    usage: use("card", "Card, CardContent, CardFooter, CardHeader", `<Card>\n  <CardHeader title="Usage" description="This month" />\n  <CardContent>Content</CardContent>\n  <CardFooter>Updated today</CardFooter>\n</Card>`),
    whenToUse: ["Grouping content that belongs together.", "Not everything needs a card. Space is often enough."],
    props: [["title", "ReactNode", "required", "On CardHeader."], ["description", "ReactNode", "", "On CardHeader."], ["action", "ReactNode", "", "On CardHeader, on the right."], CLASS],
    a11y: ["The title is a level 3 heading."],
  },
  {
    slug: "metric-ticker", name: "Metric ticker", description: "Numbers passing by on one line.", dependencies: HUGE,
    usage: use("metric-ticker", "MetricTicker", `<MetricTicker label="Today" items={[{ name: "Signups", value: "184", change: 12 }, { name: "Refunds", value: "2", change: -30 }]} />`),
    whenToUse: ["A wall screen or a lively header.", "If people must compare the numbers, use Metric cards."],
    props: [LABEL, ["items", "{ name, value, change, lowerIsBetter? }[]", "required", "Enough to fill the width once."], ["duration", "number", "30", "Seconds for one pass."], CLASS],
    a11y: ["A button stops it, and so does the pointer.", "With reduced motion it stays still and scrolls by hand."],
  },
  // Media
  {
    slug: "image-compare", name: "Image compare", description: "Before and after, with a line to drag.", dependencies: HUGE,
    usage: use("image-compare", "ImageCompare", `<ImageCompare\n  className="aspect-video"\n  before={<img src="/before.jpg" alt="The old home screen" />}\n  after={<img src="/after.jpg" alt="The new home screen" />}\n/>`),
    whenToUse: ["Redesigns, retouching, light and dark themes."],
    props: [["before / after", "ReactNode", "required", "Same size."], ["labels", "[string, string]", '["Before", "After"]', "In the corners."], ["defaultPosition", "number", "50", "In percent."], CLASS],
    a11y: ["A real range input: arrow keys move the line.", "Give both images a description."],
  },
  {
    slug: "carousel", name: "Carousel", description: "Slides on native scrolling. Never moves by itself.", dependencies: HUGE,
    usage: use("carousel", "Carousel", `<Carousel label="Screens" slideWidth="80%">\n  <div>One</div>\n  <div>Two</div>\n</Carousel>`),
    whenToUse: ["Screens and photos people browse.", "If everything matters, show a grid: many people never see slide two."],
    props: [LABEL, ["children", "ReactNode", "required", "One element per slide."], ["slideWidth", "string", '"100%"', 'Less than 100% shows the next one.'], CLASS],
    a11y: ["Arrow keys and buttons move by one slide.", "The position is announced."],
  },
];
