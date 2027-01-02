import type { LibraryItem } from "./data";

const MOTION = ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"];

export const KIT: LibraryItem[] = [
  {
    slug: "slot-text", name: "Slot text", description: "Text and numbers that spin into their new value on staggered slot reels. Digits count through digits, letters through letters.", dependencies: ["motion"],
    usage: `import { SlotText } from "@/components/lambda/slot-text";

<SlotText value={revenue} format={(v) => \`$\${v.toLocaleString("en-US")}\`} announce />
<SlotText value={live ? "Live now" : "Soon"} spins={3} />`,
    whenToUse: ["Pricing toggles, KPIs that change period, launch reveals.", "Not for values that change several times a second: use Animated counter."],
    props: [
      ["value", "string | number", "required", "Numbers go through format."],
      ["format", "(n) => string", "en-US", ""],
      ["spins / stagger", "number / number", "6 / 0.04", "Characters each reel passes, and seconds between reels."],
      ["announce", "boolean", "false", "Reads the new value out."],
    ],
    a11y: ["The reels are hidden from screen readers, which get the plain value.", "Reduced motion swaps the value at once."],
  },
  {
    slug: "morph-select", name: "Morph select", description: "A select whose pill grows into its list on one spring, with groups, icons, meta, a gliding highlight and type-ahead.", dependencies: MOTION,
    usage: `import { MorphSelect } from "@/components/lambda/morph-select";

<MorphSelect label="Status" value={status} onValueChange={setStatus} groups={[{ label: "Open", options: [{ value: "todo", label: "Todo" }, { value: "doing", label: "In progress" }] }]} />`,
    whenToUse: ["Properties of an issue or a record, in a toolbar of pills.", "For long remote lists, use Combobox; for several values, Multi-select."],
    props: [
      ["label", "string", "required", "Names the field and heads the list."],
      ["groups", "MorphGroup[]", "required", "Options with value, label, icon, meta and disabled."],
      ["value / onValueChange", "string / (v) => void", "required", ""],
      ["showLabel", "boolean", "false", "Shows the label in the pill."],
    ],
    a11y: ["A listbox with active descendant: arrows, Home, End, Enter, Escape and type-ahead.", "Focus goes back to the pill on close."],
  },
  {
    slug: "streamgraph", name: "Streamgraph", description: "Layered streams on a wiggle baseline that morph between ranges. Pick a layer to isolate it, and read any week with the pointer or the arrows.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons", "@radix-ui/react-radio-group"],
    requires: ["chart-kit", "segmented-control"],
    usage: `import { Streamgraph } from "@/components/lambda/streamgraph";

<Streamgraph title="Tickets by topic" labels={weeks} series={[{ name: "Bugs", values }, { name: "Billing", values: billing }]}
  ranges={[{ value: "3m", label: "3M", last: 13 }, { value: "1y", label: "1Y", last: 52 }]} />`,
    whenToUse: ["How the mix of several categories shifts over time.", "For exact totals per period, use a stacked bar chart."],
    props: [
      ["title / unit", "string", "required / \"\"", ""],
      ["labels", "string[]", "required", "One per value."],
      ["series", "{ name; values }[]", "required", "Five at most."],
      ["ranges", "{ value; label; last }[]", "", "Slices from the end."],
      ["height", "number", "260", ""],
    ],
    a11y: ["The legend buttons are toggles.", "The table button shows every value as text."],
  },
  {
    slug: "ridgeline", name: "Ridgeline", description: "One smooth distribution per group, overlapping. Point at a ridge to lift it and read its quartiles; switching datasets morphs every curve.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons", "@radix-ui/react-radio-group"],
    requires: ["chart-kit", "segmented-control"],
    usage: `import { Ridgeline } from "@/components/lambda/ridgeline";

<Ridgeline title="Daily highs" domain={[-10, 40]} ticks={[0, 20, 40]} datasets={[{ value: "a", label: "City", groups: [{ label: "Jan", values: [2, 4, 1] }] }]} />`,
    whenToUse: ["Seasonal or grouped distributions, such as temperatures by month or response times by region.", "When each point matters, use Beeswarm chart."],
    props: [
      ["title", "string", "required", ""],
      ["datasets", "RidgeDataset[]", "required", "Same groups in each, in the same order."],
      ["domain / ticks", "[min, max] / number[]", "required / none", ""],
      ["format", "(n) => string", "one decimal", ""],
      ["overlap / rowHeight", "number", "1.6 / 26", ""],
    ],
    a11y: ["Up and down move between ridges; the readout is a live region.", "The table button lists the quartiles."],
  },
];

const item = (slug: string, name: string, description: string, requires: string[], usage: string, whenToUse: string[], props: LibraryItem["props"], a11y: string[], dependencies = MOTION): LibraryItem => ({ slug, name, description, dependencies, requires, usage, whenToUse, props, a11y });

export const KIT2: LibraryItem[] = [
];

export const KIT3: LibraryItem[] = [
  item("date-reel", "Date reel", "A date picked on three reels, month, day and year, that scroll and snap like a wheel.", [],
    `import { DateReel } from "@/components/lambda/date-reel";

<DateReel value={date} onChange={setDate} years={[1950, 2030]} />`,
    ["Birthdays and dates far from today on touch screens.", "For dates near today, use Date picker."],
    [["value / onChange", "Date", "required", "The day clamps to the month."], ["years", "[number, number]", "five years each side", ""], ["locale", "string", "\"en-US\"", ""]],
    ["Each reel is a spinbutton: arrows and Page keys move it.", "The full date is read out."], []),
];

export const KIT4: LibraryItem[] = [
  item("spoiler-dust", "Spoiler dust", "Hidden text or a photo under drifting dust. A tap blows the dust away from the touch point, and tapping again hides it.", [],
    `import { SpoilerDust } from "@/components/lambda/spoiler-dust";

<p>The code is <SpoilerDust>4815</SpoilerDust>.</p>`,
    ["Spoilers, surprises and sensitive values in chat and reviews.", "For a reward reveal, use Scratch card."],
    [["children", "ReactNode", "required", ""], ["revealed / onRevealedChange", "boolean", "uncontrolled", ""], ["label", "string", "\"Hidden content, press to reveal\"", "What screen readers hear."]],
    ["A toggle button; the hidden content is not read until revealed.", "Still dust with reduced motion."], []),
  item("cover-flow", "Cover flow", "A depth rail of covers you can drag and throw, scroll sideways on a trackpad, or step with the arrow keys, with the front cover's details underneath.", [],
    `import { CoverFlow } from "@/components/lambda/cover-flow";

<CoverFlow items={places} index={i} onIndexChange={setI}><Details place={places[i]} /></CoverFlow>`,
    ["Six to twelve images looked at one at a time: albums, places, collections.", "For content cards, use Carousel."],
    [["items", "CoverItem[]", "required", "Title, subtitle, image or background."], ["index / onIndexChange", "number", "required", ""], ["children", "ReactNode", "", "Details for the front cover."]],
    ["Arrow keys, Home and End move it.", "The front title is announced."]),
  item("dot-matrix-loader", "Dot matrix loader", "A 5 by 5 dot grid that plays a pattern while it waits, fills in as progress arrives, and resolves into a check or a cross drawn in dots.", [],
    `import { DotMatrixLoader } from "@/components/lambda/dot-matrix-loader";

<DotMatrixLoader pattern="ripple" state="progress" progress={0.4} />`,
    ["Upload, export or sync tiles that end in a clear result.", "Inside a button, use a spinner."],
    [["pattern", "\"wave\" | \"ripple\" | \"orbit\" | \"bars\" | \"spin\"", "\"wave\"", ""], ["state", "\"loading\" | \"progress\" | \"success\" | \"error\"", "\"loading\"", ""], ["progress / size", "number", "0 / 48", ""], ["label", "string", "from the state", ""]],
    ["A status, or a progressbar with a value.", "Holds still with reduced motion."]),
  item("onboarding-survey", "Onboarding survey", "A few questions before the product opens, one per screen with number keys for answers, then a setup list that ticks off what the answers changed.", ["button"],
    `import { OnboardingSurvey } from "@/components/lambda/onboarding-survey";

<OnboardingSurvey product="Northwind" questions={questions} setup={(a) => steps(a)} onDone={(a) => save(a)} />`,
    ["First run, to tailor the workspace.", "Keep it to three or four questions."],
    [["product", "string", "required", ""], ["questions", "SurveyQuestion[]", "required", "Single or multiple choice."], ["setup", "(answers) => string[]", "required", "Lines shown while it sets up."], ["onDone / onSkip", "fn", "required / none", ""]],
    ["Answers are radios or checkboxes; number keys pick them.", "Setup progress is announced."]),
];

export const KIT5: LibraryItem[] = [
  item("promo-bar", "Promo bar", "A thin bar above a site's navbar for a launch or an offer: a tag, a sentence, a code to copy, how many are left and a link. Closing it is remembered.", ["use-still"],
    `import { PromoBar } from "@/components/lambda/promo-bar";

<PromoBar tag="v2" title="Version 2 is here." text="A launch gift with" code="LAUNCH50" link={{ label: "See pricing", href: "/pricing" }} storageKey="promo-v2" />`,
    ["A launch, a sale or a deadline, above the navbar.", "Show a count only when it is real. For a quiet notice, use Announcement bar."],
    [["tag", "string", "", "Short label in the pill."], ["title / text", "string", "required / none", "Bold first words, then the rest."], ["code", "string", "", "Shown as a chip that copies."], ["left", "number", "", "How many are left."], ["link", "{ label; href }", "", ""], ["storageKey", "string", "", "Remembers that it was closed."]],
    ["An aside named Announcement.", "Copying the code is announced."]),
  item("file-icon", "File icon", "A file drawn as a page with a folded corner and its type on a small tag, or a folder. Reads at 16 px and at 96 px.", [],
    `import { FileIcon } from "@/components/lambda/file-icon";

<FileIcon type="pdf" size={40} />`,
    ["File lists, uploads, attachments and drives."],
    [["type", "\"folder\" | \"doc\" | \"pdf\" | \"image\" | \"video\" | \"sheet\" | \"slides\" | \"audio\" | \"code\" | \"archive\"", "required", ""], ["size", "number", "40", "Height in pixels."], ["shared", "boolean", "false", "A person mark on a folder."]],
    ["Decorative: put the file name next to it."], []),
  item("storage-meter", "Storage meter", "How full a plan is, split by kind of file in one bar. Hover a part to read its size. It warns past 80% and 95%.", ["animated-counter", "chart-kit"],
    `import { StorageMeter } from "@/components/lambda/storage-meter";

<StorageMeter quota={100e9} parts={[{ id: "video", label: "Videos", bytes: 38e9 }]} />`,
    ["Drives, mail and photo apps, in settings or a sidebar."],
    [["parts", "StoragePart[]", "required", "Label and bytes."], ["quota", "number", "required", "Bytes."], ["compact", "boolean", "false", "One line and a thin bar."], ["action", "ReactNode", "", "A button under it."]],
    ["A meter with its value in words."]),
  item("floating-navbar", "Floating navbar", "A pill navbar that floats over the page. It tightens and frosts once you scroll, hides going down and returns going up, with a highlight that follows the pointer.", ["sliding-highlight"],
    `import { FloatingNavbar } from "@/components/lambda/floating-navbar";

<FloatingNavbar logo={<Logo />} links={links} secondary={{ label: "Sign in", href: "/signin" }} cta={{ label: "Start free", href: "/signup" }} />`,
    ["Marketing sites and landing pages."],
    [["logo", "ReactNode", "required", ""], ["links", "{ label; href }[]", "required", ""], ["cta / secondary", "{ label; href }", "required / none", ""], ["scrollRef", "RefObject<HTMLElement | null>", "the page", "When a box scrolls instead."]],
    ["A header with a Main nav; the phone menu is a disclosure.", "Escape closes the menu."]),
  item("docs-navbar", "Docs navbar", "A two row navbar for documentation: logo, version and search on top, then the sections as tabs with a sliding underline.", ["kbd", "select", "sliding-highlight"],
    `import { DocsNavbar } from "@/components/lambda/docs-navbar";

<DocsNavbar logo={<Logo />} tabs={tabs} value={tab} onValueChange={setTab} onSearch={() => setPalette(true)} />`,
    ["Docs, API references and help centers."],
    [["tabs / value / onValueChange", "{ id; label }[] / string / fn", "required", ""], ["versions / version / onVersionChange", "string[] / string / fn", "", "Shows a version select."], ["onSearch", "() => void", "required", "⌘K and / call it too."], ["actions", "ReactNode", "", "Icons on the right."]],
    ["The current section has aria-current."], [...MOTION, "@radix-ui/react-select"]),
  item("docs-sidebar", "Docs sidebar", "The table of contents for documentation: sections with nested pages that fold, a filter that keeps the parents of what matches, and tags for new pages.", ["sliding-highlight"],
    `import { DocsSidebar } from "@/components/lambda/docs-sidebar";

<DocsSidebar sections={sections} value={page} onValueChange={setPage} />`,
    ["Docs, guides and handbooks."],
    [["sections", "{ title; pages: DocsPage[] }[]", "required", "Pages nest and can carry New, Beta or Updated."], ["value / onValueChange", "string / fn", "required", "The open page."]],
    ["Folding pages say if they are expanded.", "The open page scrolls into view."]),
  item("peek-sidebar", "Peek sidebar", "A thin rail of icons that opens over the page while the pointer or focus is on it, and closes when it leaves. Pin it to keep it open.", ["animated-counter", "avatar", "sliding-highlight"],
    `import { PeekSidebar } from "@/components/lambda/peek-sidebar";

<PeekSidebar logo={<Logo />} name="Brightside" groups={groups} value={page} onValueChange={setPage} user={user} />`,
    ["Apps that need the width but keep many pages."],
    [["logo / name", "ReactNode / string", "required", ""], ["groups", "{ label?; items }[]", "required", "Items with icon and count."], ["value / onValueChange", "string / fn", "required", ""], ["user", "{ name; detail }", "required", ""], ["defaultPinned", "boolean", "false", ""]],
    ["Focus opens it, like the pointer.", "The pin is a toggle button."]),
  {
    slug: "photo-kit", name: "Photo kit", internal: true, description: "Shared by the photo components: the shape of a photo, drop and paste of images, the file picker and the progress ring.", dependencies: ["motion"],
    usage: `import { usePhotoDrop, type Photo } from "@/components/lambda/photo-kit";`, whenToUse: [], props: [], a11y: [],
  },
];
