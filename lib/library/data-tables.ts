import type { LibraryItem, PropRow } from "./data";

const HUGE = ["@hugeicons/react", "@hugeicons/core-free-icons"];
const CLASS: PropRow = ["className", "string", "", "Extra classes on the root."];

const indent = (code: string, by: string) => code.split("\n").map((line) => (line ? by + line : line)).join("\n");
const use = (slug: string, names: string, jsx: string, before = "", inside = "") =>
  `import { ${names} } from "@/components/lambda/${slug}";\n${before ? `\n${before}\n` : ""}\nexport function Example() {\n${inside ? `${indent(inside, "  ")}\n\n` : ""}  return (\n${indent(jsx, "    ")}\n  );\n}`;

export const TABLES: LibraryItem[] = [
  {
    slug: "tree-view", name: "Tree view",
    description: "Folders and files, or anything nested, driven by the keyboard.",
    dependencies: HUGE,
    usage: use("tree-view", "TreeView", `<TreeView\n  label="Files"\n  defaultOpen={["app"]}\n  onSelect={(node) => openFile(node.id)}\n  nodes={[{ id: "app", label: "app", children: [{ id: "page", label: "page.tsx" }] }]}\n/>`),
    whenToUse: ["File explorers, nested pages, categories.", "For two fixed levels, a grouped sidebar is simpler."],
    props: [["label", "string", "required", "Names the tree."], ["nodes", "TreeNode[]", "required", "id, label, icon, hint, children."], ["defaultOpen", "string[]", "[]", "Ids of the branches open at first."], ["defaultSelected", "string", "", "Id of the selected node."], ["onSelect", "(node: TreeNode) => void", "", "Called for nodes without children."], CLASS],
    a11y: ["One Tab stop. Arrows move, open and close. Home and End jump.", "Level and position are announced."],
  },
  {
    slug: "code-block", name: "Code block",
    description: "Colored code with a copy button, highlighted lines and a diff mode.",
    dependencies: [], requires: ["copy-button"],
    usage: use("code-block", "CodeBlock", `<CodeBlock title="hello.ts" lineNumbers highlight={[2]} code={code} />`, 'const code = `const name = "Ana";\nconsole.log(name);`;'),
    whenToUse: ["Snippets in docs, changelogs and AI answers.", "Colors cover JavaScript, TypeScript, JSON and shell. For more languages, use a full highlighter."],
    props: [["code", "string", "required", "The source."], ["title", "string", "", "File name or language."], ["lineNumbers", "boolean", "false", "Numbers are never copied."], ["highlight", "number[]", "[]", "Lines to point at."], ["diff", "boolean", "false", "Reads + and - at the start of each line. Copies the new version."], CLASS],
    a11y: ["Long lines scroll with the keyboard.", "Added and removed lines keep their sign, not only a color."],
  },
];
