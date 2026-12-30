import type { LibraryItem, PropRow } from "./data";

const CLASS: PropRow = ["className", "string", "", "Extra classes on the root."];
const REDUCED = "Reduced motion shows a still scene. It only changes when you act on it.";
const LAZY = "Load it with next/dynamic when it sits below the fold: three.js is a large package.";
const base = { dependencies: ["three"], requires: ["three-stage"] };

export const THREE_D: LibraryItem[] = [
  {
    slug: "three-stage", name: "Three stage", internal: true, description: "Shared by the 3D components: a three.js canvas that sleeps off screen, follows the theme and the pointer, and cleans up after itself.",
    dependencies: ["three"], requires: [], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "image-ripple", name: "Image ripple", ...base, description: "A picture under a thin layer of water. The pointer leaves a wake and a click drops a stone.",
    usage: `import { ImageRipple } from "@/components/lambda/image-ripple";

export function Example() {
  return <ImageRipple src="/lake.jpg" alt="A lake at dusk" />;
}`,
    whenToUse: ["Portfolio covers, travel, editorial pages.", "One picture per page, not a whole gallery.", LAZY],
    props: [["src", "string", "required", "Pictures from another site need CORS headers."], ["alt", "string", "required", "Describes the picture."], ["strength", "number", "0.12", "How much the water bends the picture."], ["rain", "number", "4", "Seconds between two drops. 0 for none."], ["children", "React.ReactNode", "", "Shown over the water."], CLASS],
    a11y: ["A normal img with its alt text stays under the canvas, and shows without WebGL.", "Reduced motion shows the plain picture."],
  },
  {
    slug: "dither-object", name: "Dither object", ...base, description: "A solid object drawn with nothing but dots of the text color, like an early Macintosh. Drag to turn it.",
    usage: `import { DitherObject } from "@/components/lambda/dither-object";

export function Example() {
  return <DitherObject shape="knot" dot={3} className="max-w-sm" />;
}`,
    whenToUse: ["An illustration that stays black and white in both themes.", "Empty states, 404 pages, developer tools.", LAZY],
    props: [["shape", '"knot" | "ring" | "sphere" | "gem" | "capsule" | "steps"', '"knot"', ""], ["geometry", "() => BufferGeometry", "", "Your own object, about 2 units wide."], ["dot", "number", "3", "Size of one dot, in pixels."], ["speed", "number", "4", "Turns per minute."], ["label", "string", "", "Says what it shows. Leave it out when it only decorates."], CLASS],
    a11y: ["With a label it is an image for screen readers, without one it is ignored.", REDUCED],
  },
];
