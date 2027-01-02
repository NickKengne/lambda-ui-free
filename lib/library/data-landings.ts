import type { LibraryItem } from "./data";

export const LANDINGS: LibraryItem[] = [
  {
    slug: "platform-kit", name: "Platform kit", internal: true, description: "Shared by the software landing pages: a bar with menus, two tone titles, hairline grids, customers, a story, plans, questions and a full footer.",
    dependencies: ["@hugeicons/react", "@hugeicons/core-free-icons"], requires: ["accordion", "avatar", "mega-menu"], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "depth-kit", name: "Depth kit", internal: true, description: "Gives a landing page relief: a lit surface, a panel that floats, a dark band, a hero with an overlapping panel, and a picture with a quote.",
    dependencies: [], requires: ["avatar"], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "tracker-landing", name: "Tracker landing", description: "A dark landing page for an issue tracker: an issue that an agent takes to review, isometric drawings, triage with one key, a roadmap you read by moving across it, a pull request, cycle times and plans.",
    dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "brand-logo", "depth-kit", "kbd", "platform-kit", "use-still"],
    usage: `import { TrackerLanding } from "@/components/lambda/tracker-landing";

export function Example() {
  return <TrackerLanding signupHref="/signup" salesHref="/sales" />;
}`,
    whenToUse: ["Issue trackers, developer tools and products that work with AI agents.", "For a light page with requests and a Gantt chart, use Planning landing.", "Companies, figures and quotes are made up: replace them with your own before you publish."],
    props: [["signupHref", "string", "required", "Main buttons."], ["salesHref", "string", "required", "Contact buttons."], ["className", "string", "", "Extra classes on the root."]],
    a11y: ["One h1, a title for each section, and links that jump to them.", "Triage answers to the keys 1, 2 and 3, and the roadmap is a slider moved with the arrows.", "Reduced motion shows the end of every scene."],
  },
  {
    slug: "song-sound", name: "Song sound", internal: true, description: "Six songs with their covers and lyrics, and the player that makes their music in the browser.",
    dependencies: [], usage: "", whenToUse: [], props: [], a11y: [],
  },
  {
    slug: "music-landing", name: "Music landing", description: "A landing page for a music app, that plays: a logo whose strings ring with the songs, records to open, lyrics, a playlist for each hour, a shared queue, sound quality, devices and plans.",
    dependencies: ["motion", "@radix-ui/react-slider", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "floating-navbar", "sliding-highlight", "song-sound"],
    usage: `import { MusicLanding } from "@/components/lambda/music-landing";

export function Example() {
  return <MusicLanding signupHref="/signup" />;
}`,
    whenToUse: ["Music, podcast and radio apps.", "The music is made in the browser, so there is no sound file to host. The songs and covers are in song-sound.tsx.", "The brand, songs, artists and prices are made up: replace them with your own before you publish."],
    props: [["signupHref", "string", "required", "Main buttons."], ["plansHref", "string", '"#plans"', "Link to the plans."], ["className", "string", "", "Extra classes on the root."]],
    a11y: ["Nothing plays before someone presses play, and the player has a mute button.", "Every record, lyric line and slider works with the keyboard.", "Reduced motion keeps the strings still."],
  },
];
