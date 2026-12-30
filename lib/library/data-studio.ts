import type { LibraryItem } from "./data";

export const STUDIO: LibraryItem[] = [
  {
    slug: "permission-request", name: "Permission request", description: "The agent stops and asks. Answer with one key, and say what to do instead.", dependencies: ["motion"],
    requires: ["sliding-highlight"],
    usage: `import { PermissionRequest } from "@/components/lambda/permission-request";

export function Example() {
  return (
    <PermissionRequest title="Run a command" reason="To check the change." onAnswer={(id, note) => console.log(id, note)}>
      pnpm test orders
    </PermissionRequest>
  );
}`,
    whenToUse: ["Before a command, a payment or a message sent for you.", "For a list of requests, use Agent approvals."],
    props: [
      ["title", "string", "required", "For example \"Run a command\" or \"Edit a file\"."],
      ["children", "React.ReactNode", "required", "What exactly it wants to do."],
      ["reason", "string", "", "Why it asks, in one line."],
      ["risk", "string", "", "Written as a warning."],
      ["choices", "PermissionChoice[]", "CHOICES", "Answers. The one with the id no asks for a note."],
      ["onAnswer", "(id: string, note?: string) => void", "required", "Called with the id of the choice, and a note when the answer is no."],
      ["accent", "string", "\"#d97757\"", "Main color."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Takes focus when it appears, and reads its question.", "Numbers answer, Escape refuses."],
  },
  {
    slug: "mesh-hero", name: "Mesh hero", description: "A large title with a word that changes, over slow silk of color.", dependencies: ["motion"],
    requires: ["gradient-mesh", "word-rotate"],
    usage: `import { Button } from "@/components/lambda/button";
import { MeshHero } from "@/components/lambda/mesh-hero";

export function Example() {
  return (
    <MeshHero title="Payments that feel" words={["instant", "calm"]} text="Take a card in 40 countries." actions={<Button size="lg">Open an account</Button>}>
      <img src="/product.png" alt="The product" />
    </MeshHero>
  );
}`,
    whenToUse: ["The top of a landing page with a strong product picture.", "For a quieter one, use Hero section."],
    props: [
      ["title", "string", "required", "Words before the one that changes."],
      ["words", "string[]", "required", "The word that changes."],
      ["text", "string", "required", "One or two sentences."],
      ["actions", "React.ReactNode", "required", "Buttons."],
      ["children", "React.ReactNode", "", "Your product, shown over the color."],
      ["note", "React.ReactNode", "", "A small line under the buttons."],
      ["colors", "string[]", "", "Colors of the silk."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The title is read once, with all its words.", "Reduced motion shows the final state at once."],
  },
];
