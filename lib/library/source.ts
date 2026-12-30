import { readFileSync } from "fs";
import path from "path";
import Prism from "prismjs";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-tsx";
import { getItem, registryUrl, type LibraryItem } from "./data";
/** Read at build time. */
export function readSource(slug: string) {
  return readFileSync(path.join(process.cwd(), "components/lambda", `${slug}.tsx`), "utf8").trim();
}

export const highlight = (code: string) => Prism.highlight(code, Prism.languages.tsx, "tsx");

/** Source of a component plus every Lambda UI component it relies on. */
export function sourceFiles(item: LibraryItem): { slug: string; code: string }[] {
  const slugs = new Set<string>();
  const visit = (slug: string) => {
    if (slugs.has(slug)) return;
    slugs.add(slug);
    getItem(slug)?.requires?.forEach(visit);
  };
  visit(item.slug);
  return Array.from(slugs, (slug) => ({ slug, code: readSource(slug) }));
}

export const addCommand = (slug: string) => `shadcn@latest add ${registryUrl(slug)}`;

/** The chart palette, shared through theme variables with the names shadcn themes use. Installing a chart adds them. */
const CHART_VARS = {
  light: { "chart-1": "236 58% 59%", "chart-2": "24 74% 53%", "chart-3": "172 88% 33%", "chart-4": "41 100% 39%", "chart-5": "331 61% 57%" },
  dark: { "chart-1": "236 77% 71%", "chart-2": "24 69% 51%", "chart-3": "172 80% 35%", "chart-4": "41 83% 41%", "chart-5": "331 62% 60%" },
};

/** shadcn registry entry, consumed by `shadcn add`. */
export function toRegistryItem(item: LibraryItem) {
  const file = `components/lambda/${item.slug}.tsx`;
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.slug,
    type: "registry:component",
    title: item.name,
    description: item.description,
    dependencies: item.dependencies,
    ...(item.dependencies.includes("three") ? { devDependencies: ["@types/three"] } : {}),
    registryDependencies: ["utils", ...(item.requires ?? []).map(registryUrl)],
    files: [{ path: file, target: file, type: "registry:component", content: readSource(item.slug) + "\n" }],
    ...(item.slug === "chart-kit" ? { cssVars: CHART_VARS } : {}),
  };
}

export function toMarkdown(item: LibraryItem) {
  const cell = (text: string) => text.replace(/\|/g, "\\|");
  return `# ${item.name}

${item.description}

## Install

\`\`\`bash
npx ${addCommand(item.slug)}
\`\`\`

## Usage

\`\`\`tsx
${item.usage}
\`\`\`

## When to use

${item.whenToUse.map((line) => `- ${line}`).join("\n")}

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
${item.props.map(([n, t, d, x]) => `| ${n} | \`${cell(t)}\` | ${cell(d) || "none"} | ${x} |`).join("\n")}

## Accessibility

${item.a11y.map((line) => `- ${line}`).join("\n")}

## Source

${sourceFiles(item).map(({ slug, code }) => `\`components/lambda/${slug}.tsx\`\n\n\`\`\`tsx\n${code}\n\`\`\``).join("\n\n")}
`;
}
