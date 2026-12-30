import type { LibraryItem } from "./data";

export const MOTION: LibraryItem[] = [
  {
    slug: "magnetic-button", name: "Magnetic button", description: "A button that leans towards the pointer, with its words slightly ahead.", dependencies: ["motion"],
    requires: ["button"],
    usage: `import { MagneticButton } from "@/components/lambda/magnetic-button";

export function Example() {
  return (
    <MagneticButton onClick={() => console.log("start")}>Start for free</MagneticButton>
  );
}`,
    whenToUse: ["The one main action of a landing page.", "Not in a form or a toolbar: targets should stay still there."],
    props: [
      ["strength", "number", "0.35", "How far it follows, from 0 to 1."],
      ["reach", "number", "28", "Pixels around the button where it starts to follow."],
      ["...props", "ButtonProps", "", "Forwarded to the root element."],
    ],
    a11y: ["It is a normal button for the keyboard and for touch.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "send-button", name: "Send button", description: "The arrow flies off, a ring turns while you wait, and the same button stops the work.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { useState } from "react";
import { SendButton } from "@/components/lambda/send-button";

export function Example() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  return (
    <SendButton state={state} onSend={() => setState("busy")} onStop={() => setState("idle")} />
  );
}`,
    whenToUse: ["Next to a field that starts a longer job, such as an AI answer."],
    props: [
      ["state", "keyof typeof STATES", "\"idle\"", "Busy shows a ring and becomes a stop button."],
      ["onSend", "() => void", "required", "Called when idle."],
      ["onStop", "() => void", "", "Called when busy."],
      ["...props", "ButtonHTMLAttributes", "", "Forwarded to the root element."],
    ],
    a11y: ["Its name changes with its state: Send, Stop, Sent.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "download-button", name: "Download button", description: "Fills up as the file arrives, then says it is saved. It offers another try when it fails.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter"],
    usage: `import { DownloadButton } from "@/components/lambda/download-button";

export function Example() {
  return (
    <DownloadButton
      label="Download the report"
      download={async (onProgress) => {
        await fetch("/report.pdf");
        onProgress(100);
      }}
    />
  );
}`,
    whenToUse: ["Files that take more than a second.", "For an instant action, use Button."],
    props: [
      ["label", "string", "required", "For example \"Download\"."],
      ["doneLabel", "string", "\"Saved\"", "Shown when it is over."],
      ["download", "(onProgress: (percent: number) => void) => Promise<unknown>", "required", "Call onProgress with 0 to 100. Reject when it failed."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The progress and the end are announced.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "like-button", name: "Like button", description: "A heart with a small burst, and a count that rolls.", dependencies: ["motion"],
    requires: ["animated-counter"],
    usage: `import { LikeButton } from "@/components/lambda/like-button";

export function Example() {
  return (
    <LikeButton count={1284} onLikedChange={(liked) => console.log(liked)} />
  );
}`,
    whenToUse: ["Likes, votes and favorites.", "For several emotions, use Reactions."],
    props: [
      ["count", "number", "required", "Likes from everybody else."],
      ["defaultLiked", "boolean", "false", "Already liked by this person."],
      ["onLikedChange", "(liked: boolean) => void", "", "Called with the new state."],
      ["label", "string", "\"Like\"", "Accessible name."],
      ["color", "string", "\"#e5484d\"", "Color once liked."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Pressed state and count are part of its name.", "The burst is skipped with reduced motion."],
  },
  {
    slug: "border-beam", name: "Border beam", description: "A light that runs along the border of its parent.", dependencies: ["motion"],
    usage: `import { BorderBeam } from "@/components/lambda/border-beam";

export function Example() {
  return (
    <div className="relative rounded-xl border border-border p-5">
      <BorderBeam radius={12} />
      Working on it
    </div>
  );
}`,
    whenToUse: ["To show that a card is at work.", "One per screen: two lights compete."],
    props: [
      ["radius", "number", "12", "Corner radius of the parent, in pixels. The parent must be relative."],
      ["length", "number", "90", "Length of the light, in pixels."],
      ["duration", "number", "6", "Seconds for one turn."],
      ["colors", "[string, string]", "[\"transparent\", \"hsl(var(--foreground))\"]", "From the tail to the head."],
      ["offset", "number", "0", "Seconds before it starts, to use two beams on one card."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Hidden from screen readers. Say the state in words too.", "Becomes a still highlight with reduced motion."],
  },
  {
    slug: "spotlight-card", name: "Spotlight card", description: "Cards lit by the pointer. Neighbors catch the light on their borders.", dependencies: [],
    usage: `import { SpotlightCard } from "@/components/lambda/spotlight-card";

export function Example() {
  return (
    <div data-spotlight className="grid grid-cols-3 gap-3">
      <SpotlightCard color="#3ecf8e"><p className="p-4">Database</p></SpotlightCard>
      <SpotlightCard color="#3ecf8e"><p className="p-4">Auth</p></SpotlightCard>
    </div>
  );
}`,
    whenToUse: ["Feature grids on a landing page."],
    props: [
      ["color", "string", "\"hsl(var(--foreground))\"", "Color of the light."],
      ["size", "number", "260", "Radius of the light, in pixels."],
      ["...props", "HTMLAttributes<HTMLDivElement>", "", "Forwarded to the root element."],
    ],
    a11y: ["Decorative: nothing is hidden behind hover."],
  },
  {
    slug: "tilt-card", name: "Tilt card", description: "Leans under the pointer, with a soft reflection.", dependencies: ["motion"],
    usage: `import { TiltCard } from "@/components/lambda/tilt-card";

export function Example() {
  return (
    <TiltCard className="w-72">
      <p className="p-6">Three days by the lake</p>
    </TiltCard>
  );
}`,
    whenToUse: ["One picture or product you want to feel like an object.", "Not for cards full of text or fields."],
    props: [
      ["children", "React.ReactNode", "required", "Content of the card."],
      ["max", "number", "10", "Most it leans, in degrees."],
      ["glare", "boolean", "true", "Light that follows the pointer."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Stays flat on touch screens and with reduced motion."],
  },
  {
    slug: "flip-card", name: "Flip card", description: "Two sides, one button. Turns with a spring.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    usage: `import { FlipCard } from "@/components/lambda/flip-card";

export function Example() {
  return (
    <FlipCard front={<p className="p-5">Question</p>} back={<p className="p-5">Answer</p>} />
  );
}`,
    whenToUse: ["Study cards, and details that can wait."],
    props: [
      ["front", "React.ReactNode", "required", "First side."],
      ["back", "React.ReactNode", "required", "Second side."],
      ["label", "string", "\"Turn the card\"", "Name of the button that turns the card."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The hidden side cannot be reached by the keyboard or a screen reader.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "connection-beam", name: "Connection beam", description: "A line between two elements, with light traveling along it. Follows them when they move.", dependencies: ["motion"],
    usage: `import { useRef } from "react";
import { ConnectionBeam } from "@/components/lambda/connection-beam";

export function Example() {
  const box = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);

  return (
    <div ref={box} className="relative flex justify-between">
      <ConnectionBeam container={box} from={a} to={b} />
      <div ref={a}>Stripe</div>
      <div ref={b}>Your app</div>
    </div>
  );
}`,
    whenToUse: ["To explain where data comes from and where it goes."],
    props: [
      ["container", "React.RefObject<HTMLElement | null>", "required", "Relative parent that holds both ends."],
      ["from", "React.RefObject<HTMLElement | null>", "required", "Where the line starts."],
      ["to", "React.RefObject<HTMLElement | null>", "required", "Where it ends."],
      ["curve", "number", "0", "Pixels the middle goes up, or down when negative."],
      ["reverse", "boolean", "", "Light goes from the end to the start."],
      ["duration", "number", "2.4", "Seconds for one trip."],
      ["delay", "number", "0", "Seconds before the first trip."],
      ["color", "string", "\"#3ecf8e\"", "Color of the light."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Decorative. Name both ends in the text."],
  },
  {
    slug: "dot-field", name: "Dot field", description: "A grid of dots that swells around the pointer, and sends a wave on click.", dependencies: [],
    usage: `import { DotField } from "@/components/lambda/dot-field";

export function Example() {
  return (
    <DotField className="h-72">
      <h2>Build something</h2>
    </DotField>
  );
}`,
    whenToUse: ["Behind a title or an empty area."],
    props: [
      ["gap", "number", "18", "Pixels between two dots."],
      ["size", "number", "1", "Radius of a dot at rest."],
      ["reach", "number", "110", "Pixels around the pointer that react."],
      ["color", "string", "", "Any CSS color. The text color by default."],
      ["children", "React.ReactNode", "", "Content above the dots."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The canvas is hidden from screen readers.", "Dots stay still with reduced motion, and the drawing sleeps when nothing moves."],
  },
  {
    slug: "gradient-mesh", name: "Gradient mesh", description: "Slow silk of color, with an optional slanted edge.", dependencies: [],
    usage: `import { GradientMesh } from "@/components/lambda/gradient-mesh";

export function Example() {
  return (
    <GradientMesh colors={["#0f2b46", "#1f7a8c", "#7bdcb5", "#e8fff3"]} slant={5} className="h-96" />
  );
}`,
    whenToUse: ["The top of a landing page, or a cover."],
    props: [
      ["colors", "string[]", "COLORS", "Four to six hex colors."],
      ["speed", "number", "1", "1 is calm, 2 is twice as fast."],
      ["slant", "number", "0", "Tilts the lower edge, in degrees."],
      ["children", "React.ReactNode", "", "Content above the colors."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Check the contrast of the text you put on it.", "A still picture with reduced motion."],
  },
  {
    slug: "logo-orbit", name: "Logo orbit", description: "Logos that turn around yours, and stop when you point at them.", dependencies: [],
    usage: `import { BrandLogo } from "@/components/lambda/brand-logo";
import { LogoOrbit } from "@/components/lambda/logo-orbit";

export function Example() {
  return (
    <LogoOrbit rings={[[{ id: "slack", label: "Slack", icon: <BrandLogo brand="slack" /> }], [{ id: "stripe", label: "Stripe", icon: <BrandLogo brand="stripe" /> }]]}>
      You
    </LogoOrbit>
  );
}`,
    whenToUse: ["To present integrations."],
    props: [
      ["rings", "OrbitItem[][]", "required", "One list per ring, from the inside."],
      ["children", "React.ReactNode", "required", "What turns in the middle, usually your logo."],
      ["size", "number", "420", "Diameter of the largest ring, in pixels."],
      ["duration", "number", "36", "Seconds for a full turn of the first ring."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Each logo has a name, on focus too.", "Everything stands still with reduced motion."],
  },
  {
    slug: "thinking-indicator", name: "Thinking indicator", description: "Tells what the agent is doing, for how long, and with how many tokens.", dependencies: ["motion"],
    requires: ["animated-counter"],
    usage: `import { ThinkingIndicator } from "@/components/lambda/thinking-indicator";

export function Example() {
  return (
    <ThinkingIndicator tokens={1240} onStop={() => console.log("stop")} />
  );
}`,
    whenToUse: ["Work of more than two seconds with an AI.", "For a known length, use Progress."],
    props: [
      ["words", "string[]", "WORDS", "Shown one after the other while it works."],
      ["tokens", "number", "", "Tokens used so far."],
      ["active", "boolean", "true", "Turn off to freeze it on its last state."],
      ["doneLabel", "string", "\"Done in\"", "Written once it is over."],
      ["onStop", "() => void", "", "Shows a Stop button."],
      ["color", "string", "\"#d97757\"", "Color of the star."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Start and end are announced, not every second.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "stream-text", name: "Stream text", description: "Words that settle in at a steady pace, even when they arrive in bursts.", dependencies: ["motion"],
    usage: `import { StreamText } from "@/components/lambda/stream-text";

export function Example() {
  const text = "Most of the delay comes from one query.";
  const busy = true;

  return (
    <StreamText text={text} streaming={busy} />
  );
}`,
    whenToUse: ["Answers that arrive piece by piece.", "For lists, code and citations, use AI answer."],
    props: [
      ["text", "string", "required", "Text received so far. Add to it as it arrives."],
      ["streaming", "boolean", "false", "Still arriving."],
      ["rate", "number", "28", "Words per second at most, so bursts stay readable."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Read once, when the text is complete.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "connection-string", name: "Connection string", description: "An address with its password hidden. Letters shuffle when you change the type.", dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["copy-button", "sliding-highlight", "text-scramble"],
    usage: `import { ConnectionString } from "@/components/lambda/connection-string";

export function Example() {
  return (
    <ConnectionString
      password="secret"
      modes={[{ id: "direct", label: "Direct", value: "postgresql://app:{password}@db.example.com/shop" }]}
    />
  );
}`,
    whenToUse: ["To connect an app to a service."],
    props: [
      ["modes", "ConnectionMode[]", "required", "Kinds of address."],
      ["password", "string", "required", "The secret."],
      ["title", "string", "\"Connect\"", "Name of the panel."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["The password hides again after 20 seconds.", "Copy includes it, and says so."],
  },
  {
    slug: "animated-list", name: "Animated list", description: "A feed that keeps moving: new rows push the others down.", dependencies: ["motion"],
    usage: `import { AnimatedList } from "@/components/lambda/animated-list";

export function Example() {
  return (
    <AnimatedList>
      {["Nora joined", "Kenji upgraded", "Omar renewed"].map((text) => <p key={text}>{text}</p>)}
    </AnimatedList>
  );
}`,
    whenToUse: ["To show activity on a landing page.", "For real history, use Activity feed."],
    props: [
      ["children", "React.ReactElement[]", "required", "Shown one after the other, then again from the start. Each needs a key."],
      ["show", "number", "5", "Rows on screen."],
      ["every", "number", "1600", "Milliseconds between two rows."],
      ["height", "number", "340", "Height of the list, in pixels."],
      ["label", "string", "\"Latest activity\"", "Accessible name."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["It pauses under the pointer, off screen and with reduced motion."],
  },
  {
    slug: "expanding-panels", name: "Expanding panels", description: "Pictures side by side. The chosen one takes the room.", dependencies: [],
    usage: `import { ExpandingPanels } from "@/components/lambda/expanding-panels";

export function Example() {
  return (
    <ExpandingPanels
      panels={[
        { id: "a", title: "The lake", text: "A boat for four.", media: <img src="/lake.jpg" alt="" /> },
        { id: "b", title: "The hills", text: "Two hours on foot.", media: <img src="/hills.jpg" alt="" /> },
      ]}
    />
  );
}`,
    whenToUse: ["Three to five ideas with a strong picture each."],
    props: [
      ["panels", "ExpandingPanel[]", "required", "Pictures with a title and a line."],
      ["defaultOpen", "string", "", "Id open at first."],
      ["height", "number", "380", "Total height."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Arrows go from one to the next.", "On a phone they open downwards."],
  },
  {
    slug: "scroll-stack", name: "Scroll stack", description: "Cards that pile up as you scroll. The ones below shrink and darken.", dependencies: ["motion"],
    usage: `import { ScrollStack } from "@/components/lambda/scroll-stack";

export function Example() {
  return (
    <ScrollStack>
      {["One", "Two", "Three"].map((t) => <div key={t} className="h-64 bg-muted p-6">{t}</div>)}
    </ScrollStack>
  );
}`,
    whenToUse: ["Steps or features on a landing page, three to six of them."],
    props: [
      ["children", "React.ReactNode[]", "required", "One card each."],
      ["height", "number", "", "Height of the frame. Without it, the cards follow the scroll of the page."],
      ["peek", "number", "14", "Pixels between the tops of two stacked cards."],
      ["top", "number", "16", "Pixels from the top where cards stop."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Normal scroll, never blocked.", "Cards only stick, without shrinking, with reduced motion."],
  },
  {
    slug: "text-scramble", name: "Text scramble", description: "Letters search, then lock from left to right when the text changes.", dependencies: ["motion"],
    usage: `import { TextScramble } from "@/components/lambda/text-scramble";

export function Example() {
  return (
    <TextScramble playIn text="Access granted" />
  );
}`,
    whenToUse: ["Codes, addresses and short titles."],
    props: [
      ["text", "string", "required", "What to write."],
      ["duration", "number", "520", "Milliseconds for the whole line."],
      ["letters", "string", "\"abcdefghijkmnopqrstuvwxyz0123456789\"", "Letters used while it searches."],
      ["playIn", "boolean", "false", "Also play the first time it is on screen."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Screen readers get the real text only.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "typewriter", name: "Typewriter", description: "Types a phrase, waits, erases it and types the next.", dependencies: ["motion"],
    usage: `import { Typewriter } from "@/components/lambda/typewriter";

export function Example() {
  return (
    <h1>Ask it to <Typewriter phrases={["fix a test", "explain this file"]} /></h1>
  );
}`,
    whenToUse: ["One title per page."],
    props: [
      ["phrases", "string[]", "required", "Typed, held, erased, one after the other."],
      ["speed", "number", "55", "Milliseconds per letter."],
      ["hold", "number", "1800", "Milliseconds a finished phrase stays."],
      ["loop", "boolean", "true", "Starts again after the last one."],
      ["accent", "string", "\"currentColor\"", "Main color."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["All phrases are read once.", "Phrases change without typing with reduced motion."],
  },
  {
    slug: "text-marker", name: "Text marker", description: "A pen stroke: highlight, underline, circle or strike.", dependencies: ["motion"],
    usage: `import { TextMarker } from "@/components/lambda/text-marker";

export function Example() {
  return (
    <p>Ship <TextMarker>in an afternoon</TextMarker></p>
  );
}`,
    whenToUse: ["One or two words you want people to keep."],
    props: [
      ["children", "React.ReactNode", "required", "The words."],
      ["look", "\"highlight\" | \"underline\" | \"circle\" | \"strike\"", "\"highlight\"", "Kind of stroke."],
      ["color", "string", "\"#ffd84d\"", "Color of the stroke."],
      ["delay", "number", "0", "Seconds before it is drawn."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Decorative: use strong text if it also matters for meaning.", "Reduced motion shows the final state at once."],
  },
  {
    slug: "word-rotate", name: "Word rotate", description: "One word that changes in a sentence, while the line makes room.", dependencies: ["motion"],
    usage: `import { WordRotate } from "@/components/lambda/word-rotate";

export function Example() {
  return (
    <h1>Made for <WordRotate words={["designers", "founders"]} /></h1>
  );
}`,
    whenToUse: ["Titles that speak to several people."],
    props: [
      ["words", "string[]", "required", "Words, in order."],
      ["every", "number", "2200", "Milliseconds each word stays."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["All words are read once."],
  },
];
