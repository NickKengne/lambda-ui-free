import type { LibraryItem } from "./data";

export const TEMPLATES: LibraryItem[] = [
  {
    slug: "cadence", name: "Cadence", description: "A project tracker: an inbox with archive and undo, issues grouped by status with priority, labels and estimates, j and k to move, Enter to open and C to create, a board, an issue page with properties and activity, and the current cycle with its burn up.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["activity-feed", "animated-counter", "avatar", "command-palette", "date-picker", "dialog", "goal-tracker", "kbd", "line-chart", "metric-card", "page-kit", "presence-stack", "select", "textarea", "toast", "undo-toast"],
    usage: `import { Cadence, type CadenceIssue } from "@/components/lambda/cadence";

export function Example() {
  return (
    <Cadence team="Mobile" prefix="MOB" me="Ana Silva" people={people} issues={issues} notices={notices} labels={labels} cycle={cycle} projects={projects} />
  );
}`,
    whenToUse: ["Start an issue tracker, a ticketing tool or a sprint board."],
    props: [
      ["team", "string", "required", "Team name."],
      ["prefix", "string", "required", "Prefix of issue ids, such as MOB."],
      ["me", "string", "required", "Who is signed in."],
      ["people", "string[]", "required", "People who can take an issue."],
      ["issues", "CadenceIssue[]", "required", "The issues."],
      ["notices", "CadenceNotice[]", "required", "Inbox items."],
      ["labels", "Record<string, string>", "required", "Labels with their colors."],
      ["cycle", "{ name, start, end, done, scope, days }", "required", "The current cycle with daily scope and done counts."],
      ["projects", "CadenceProject[]", "required", "Projects of the team, with how far they are."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Every shortcut has a visible button too, and ⌘K finds any issue.", "Status and priority icons carry text labels."],
  },
];
