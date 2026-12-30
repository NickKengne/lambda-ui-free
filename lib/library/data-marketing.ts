import type { LibraryItem } from "./data";

const MOTION = ["motion"];
const ICONS = ["@hugeicons/react", "@hugeicons/core-free-icons"];
const CLASS: [string, string, string, string] = ["className", "string", "", "Extra classes on the root."];
const REDUCED = "Reduced motion shows everything in place, without movement.";

export const MARKETING: LibraryItem[] = [
  {
    slug: "line-scene", name: "Line scene", internal: true, description: "Shared by the line heroes: a canvas that redraws while on screen, 3D projection, colors along stops, and the hero frame.",
    dependencies: [...MOTION], requires: [],
    usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "feature-rows", name: "Feature rows", description: "Text and picture side by side, swapping sides each row. The picture opens like a curtain when it comes into view.", dependencies: [...MOTION, ...ICONS], requires: [],
    usage: `import { FeatureRows } from "@/components/lambda/feature-rows";

export function Example() {
  return <FeatureRows rows={[{ id: "plan", label: "Planning", title: "A plan you can read", text: "Cycles show what is late.", points: ["Work rolls over"], media: <img src="/plan.png" alt="" /> }]} />;
}`,
    whenToUse: ["The middle of a landing page, with two to four big features."],
    props: [["rows", "{ id; label; title; text; points?; media; link? }[]", "required", "Rows in order."], CLASS],
    a11y: [REDUCED],
  },
  {
    slug: "signup-cta", name: "Signup CTA", description: "A closing call with one field. The button turns into a confirmation and the count of people goes up by one.", dependencies: [...MOTION, ...ICONS], requires: ["animated-counter"],
    usage: `import { SignupCta } from "@/components/lambda/signup-cta";

export function Example() {
  return <SignupCta title="Get the next screens first" count={{ value: 4218, label: "people joined" }} onSubmit={(email) => fetch("/api/join", { method: "POST", body: email }).then(() => {})} />;
}`,
    whenToUse: ["Waitlists, newsletters and the end of a launch page."],
    props: [["title", "string", "required", "Main line."], ["text", "string", "", "Under the title."], ["action", "string", "\"Join\"", "Button label."], ["onSubmit", "(email: string) => Promise<void>", "required", "Throw to show its message."], ["count", "{ value: number; label: string }", "", "People already in."], ["faces", "React.ReactNode", "", "Next to the count."], CLASS],
    a11y: ["Errors are tied to the field and read politely.", REDUCED],
  },
  {
    slug: "dark-cta", name: "Dark CTA", description: "A closing call in reverse colors, over a field of dots a slow light passes through.", dependencies: [...MOTION], requires: [],
    usage: `import { DarkCta } from "@/components/lambda/dark-cta";

export function Example() {
  return <DarkCta title="Start with one screen today" primary={{ label: "Start for free", href: "/signup" }} secondary={{ label: "Talk to us", href: "/contact" }} />;
}`,
    whenToUse: ["The last section before the footer."],
    props: [["title", "string", "required", "Main line."], ["text", "string", "", "Under the title."], ["primary", "{ label; href?; onClick? }", "required", "Main button."], ["secondary", "{ label; href?; onClick? }", "", "Second button."], ["facts", "string[]", "", "Short lines under the buttons."], CLASS],
    a11y: ["Text keeps its contrast over the dots.", REDUCED],
  },
  {
    slug: "simple-footer", name: "Simple footer", description: "One line: logo, links with a highlight that follows the pointer, a live status and a button back to the top.", dependencies: [...ICONS], requires: ["sliding-highlight"],
    usage: `import { SimpleFooter } from "@/components/lambda/simple-footer";

export function Example() {
  return <SimpleFooter logo={<img src="/logo.svg" alt="Lambda" />} legal="© 2026 Lambda" links={[{ label: "Pricing", href: "/pricing" }]} status={{ label: "All systems normal", href: "/status", ok: true }} />;
}`,
    whenToUse: ["Apps, docs and small sites."],
    props: [["logo", "React.ReactNode", "required", "Left."], ["links", "{ label; href }[]", "required", "Middle."], ["legal", "React.ReactNode", "required", "Right."], ["status", "{ label; href; ok }", "", "A live dot."], ["backToTop", "boolean", "true", "Shows the button."], CLASS],
    a11y: ["The highlight also follows keyboard focus."],
  },
];
