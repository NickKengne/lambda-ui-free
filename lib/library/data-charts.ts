import type { LibraryItem, PropRow } from "./data";

const HUGE = ["@hugeicons/react", "@hugeicons/core-free-icons"];
const CLASS: PropRow = ["className", "string", "", "Extra classes on the root."];
const TITLE: PropRow = ["title", "string", "required", "Shown above the chart and read by screen readers."];
const FORMAT: PropRow = ["format", "(value: number) => string", "1,284 or 12.9K", "How values are written."];
const KEYS = "Focus the chart and use the arrow keys to read each value.";
const TABLE = "The button in the corner shows the same values as a table.";

const use = (slug: string, name: string, jsx: string) =>
  `import { ${name} } from "@/components/lambda/${slug}";\n\nexport function Example() {\n  return (\n${jsx
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")}\n  );\n}`;

export const CHARTS: LibraryItem[] = [
  {
    slug: "sliding-highlight", name: "Sliding highlight", internal: true,
    description: "The background or line that slides to the chosen tab, shared by every tab bar, filter and menu.",
    dependencies: [], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "chart-kit", name: "Chart kit", internal: true,
    description: "Colors, legend, table view, tooltip and keyboard support shared by every chart.",
    dependencies: HUGE, usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "use-still", name: "Use still", internal: true,
    description: "Says when people ask for less motion, without breaking a page made on the server.",
    dependencies: ["motion"], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "line-chart", name: "Line chart",
    description: "One to five trends over time, with a crosshair that reads them all at once.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("line-chart", "LineChart", `<LineChart\n  title="Signups"\n  labels={["Jan", "Feb", "Mar", "Apr"]}\n  series={[{ name: "Signups", values: [120, 180, 160, 240] }]}\n/>`),
    whenToUse: ["Change over time.", "To compare separate categories, use a Bar chart.", "Two different units need two charts, never two axes."],
    props: [TITLE, ["labels", "string[]", "required", "One per point."], ["series", "{ name, values }[]", "required", "Up to five."], FORMAT, ["height", "number", "220", "In pixels."], ["tone", "\"series\" | \"single\"", "\"series\"", "One chart color per part, or one color shaded by size."], CLASS],
    a11y: [KEYS, TABLE, "Colors stay distinct for the common forms of color blindness."],
  },
  {
    slug: "bar-chart", name: "Bar chart",
    description: "Amounts side by side. Several series stack into a total.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("bar-chart", "BarChart", `<BarChart\n  title="Revenue"\n  series={["New", "Renewals"]}\n  data={[\n    { label: "Q1", values: [1200, 800] },\n    { label: "Q2", values: [1500, 1100] },\n  ]}\n/>`),
    whenToUse: ["Comparing amounts between periods or categories.", "Values start at zero, so it does not draw negative numbers."],
    props: [TITLE, ["series", "string[]", "required", "Names. More than one stacks."], ["data", "{ label, values }[]", "required", "One value per series."], FORMAT, ["height", "number", "220", "In pixels."], CLASS],
    a11y: [KEYS, TABLE],
  },
  {
    slug: "donut-chart", name: "Donut chart",
    description: "Two to five parts of a whole, with the total in the middle.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("donut-chart", "DonutChart", `<DonutChart\n  title="Sessions by platform"\n  unit="Sessions"\n  data={[{ label: "iOS", value: 6200 }, { label: "Android", value: 3100 }]}\n/>`),
    whenToUse: ["A rough split at a glance.", "To compare close values, use a Bar chart."],
    props: [TITLE, ["data", "{ label, value }[]", "required", "Two to five parts."], ["unit", "string", "required", "Under the total."], FORMAT, CLASS],
    a11y: [KEYS, TABLE, "Every share is written in the legend."],
  },
  {
    slug: "sparkline", name: "Sparkline",
    description: "The shape of a trend, small enough for a table row.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("sparkline", "Sparkline", `<Sparkline values={[4, 6, 5, 8, 9, 12]} label="Up over the last 6 weeks" />`),
    whenToUse: ["Next to a number, in a table or a card.", "It has no axis: the exact value belongs beside it."],
    props: [["values", "number[]", "required", "Oldest first."], ["label", "string", "required", "The trend in words."], CLASS],
    a11y: ["Read as an image, with your label."],
  },
  {
    slug: "gauge", name: "Gauge",
    description: "One value against its limit. Turns amber, then red.",
    dependencies: ["motion"], requires: ["chart-kit"],
    usage: use("gauge", "Gauge", `<Gauge label="CPU" value={82} warnAt={75} dangerAt={90} />`),
    whenToUse: ["Live values with a known maximum: load, quota, score.", "In a list, a Usage meter takes less room."],
    props: [["label", "string", "required", "What is measured."], ["value", "number | string", "required", "A number, or a short text that is already formatted."], ["max", "number", "100", "End of the scale."], ["warnAt / dangerAt", "number", "", "Where the color changes."], ["format", "(value: number) => string", "72%", "How the value is written."], CLASS],
    a11y: ["Has the meter role.", "High and Critical are written, not only colored."],
  },
  {
    slug: "funnel-chart", name: "Funnel chart",
    description: "How many people are left at each step, and where they stop.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("funnel-chart", "FunnelChart", `<FunnelChart\n  title="From install to purchase"\n  steps={[\n    { label: "Install", value: 12400 },\n    { label: "Sign up", value: 7900 },\n    { label: "Purchase", value: 640 },\n  ]}\n/>`),
    whenToUse: ["Onboarding, checkout, any ordered path."],
    props: [TITLE, ["steps", "{ label, value }[]", "required", "From first to last."], FORMAT, CLASS],
    a11y: [KEYS, "The line under the chart says each conversion in words."],
  },
  {
    slug: "waffle-chart", name: "Waffle chart",
    description: "A hundred squares. One square is one percent.",
    dependencies: [], requires: ["chart-kit"],
    usage: use("waffle-chart", "WaffleChart", `<WaffleChart title="Plans" data={[{ label: "Free", value: 640 }, { label: "Lifetime", value: 210 }]} />`),
    whenToUse: ["A share people should be able to count.", "Up to five parts."],
    props: [TITLE, ["data", "{ label, value }[]", "required", "Rounded so the squares add up to 100."], CLASS],
    a11y: [KEYS, TABLE, "Every share is written in the legend."],
  },
  {
    slug: "animated-counter", name: "Animated counter",
    description: "A number whose digits roll to their new value.",
    dependencies: [],
    usage: use("animated-counter", "AnimatedCounter", `<AnimatedCounter value={12480} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />`),
    whenToUse: ["Any number that changes while people watch it: totals, counts, prices.", "Not next to a finger that drags: there, the number must follow at once."],
    props: [["value", "number", "required", "Current value."], ["format", "Intl.NumberFormatOptions", "", "Currency, percent, decimals, when the value is a number."], ["rollIn", "boolean", "false", "Also roll from zero the first time it is on screen."], CLASS],
    a11y: ["Screen readers get the plain number.", "Changes at once with reduced motion."],
  },
  {
    slug: "reactions", name: "Reactions",
    description: "Emoji reactions with counts and a small picker.",
    dependencies: ["motion", ...HUGE], requires: ["animated-counter", "popover"],
    usage: use("reactions", "Reactions", `<Reactions defaultValue={[{ emoji: "👍", name: "Thumbs up", count: 3 }]} onToggle={(emoji, on) => save(emoji, on)} />`),
    whenToUse: ["Comments, messages, release notes."],
    props: [["defaultValue", "{ emoji, name, count, mine? }[]", "[]", "Current reactions."], ["choices", "{ emoji, name }[]", "6 emoji", "What the picker offers."], ["onToggle", "(emoji: string, on: boolean) => void", "", "Save it here."], CLASS],
    a11y: ["Each reaction is a pressed or unpressed button, named in words.", "The picker works with the keyboard."],
  },
  {
    slug: "text-reveal", name: "Text reveal",
    description: "Words come into focus one after the other.",
    dependencies: ["motion"],
    usage: use("text-reveal", "TextReveal", `<TextReveal>Plan, build and ship from one quiet place.</TextReveal>`),
    whenToUse: ["One short paragraph on a landing page.", "Not in an app people use every day."],
    props: [["children", "string", "required", "The text."], ["stagger", "number", "0.05", "Seconds between two words."], CLASS],
    a11y: ["Screen readers get the full sentence at once.", "Fades without blur with reduced motion."],
  },
  {
    slug: "text-morph", name: "Text morph",
    description: "The label changes and the letters they share slide into place.",
    dependencies: ["motion"],
    usage: use("text-morph", "TextMorph", `<TextMorph>{saved ? "Saved" : "Save"}</TextMorph>`).replace("export function Example()", "export function Example({ saved }: { saved: boolean })"),
    whenToUse: ["Short labels with letters in common: Save and Saved, Follow and Following."],
    props: [["children", "string", "required", "The current text."], CLASS],
    a11y: ["Screen readers get the plain text.", "Letters fade in place with reduced motion."],
  },
  {
    slug: "in-view-title", name: "In-view title",
    description: "A title that rises line by line when it enters the screen.",
    dependencies: ["motion"],
    usage: use("in-view-title", "InViewTitle", `<InViewTitle lines={["Less noise.", "More shipping."]} />`),
    whenToUse: ["Section titles on a marketing page, one or two per page."],
    props: [["lines", "string[]", "required", "One string per line."], ["as", '"h1" | "h2" | "h3"', '"h2"', "Heading level."], CLASS],
    a11y: ["A real heading, read as one sentence.", "Fades with reduced motion."],
  },
  {
    slug: "wave-text", name: "Wave text",
    description: "A small ripple through the letters of a short label.",
    dependencies: ["motion"],
    usage: use("wave-text", "WaveText", `<WaveText>Connecting</WaveText>`),
    whenToUse: ["One or two words during a wait.", "For a longer line, use Text shimmer."],
    props: [["children", "string", "required", "The text."], ["pause", "number", "1", "Seconds between two waves."], CLASS],
    a11y: ["Stays still with reduced motion."],
  },
];
