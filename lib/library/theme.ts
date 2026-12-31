import { readFileSync } from "fs";
import path from "path";
import { TYPE_SCALE } from "@/lib/type-scale";

/** The address the item is served at, /r/theme.json. No component may take this name. */
export const THEME = "theme";

/** Names shadcn projects have too. What only this site uses stays out: --page, --ink, --neutral-*. */
const SHARED = /^(background|foreground|(card|popover|primary|secondary|muted|accent|destructive)(-foreground)?|border|input|ring|chart-[1-5]|radius|sidebar-.+)$/;

/** Read from globals.css, so the theme people install is always the one they see here. */
function variables(selector: ":root" | ".dark") {
  const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
  const block = css.match(new RegExp(`\\n  \\${selector} \\{([^}]*--background[^}]*)\\}`))?.[1];
  if (!block) throw new Error(`No ${selector} theme in globals.css`);
  const all = Object.fromEntries(Array.from(block.matchAll(/--([\w-]+):\s*([^;]+);/g), ([, name, value]) => [name, value.trim()]).filter(([name]) => SHARED.test(name)));
  return {
    ...all,
    // Our components take --foreground for their main action. The site keeps a lime in --primary, which nothing in the library
    // shows, so a project gets the same black and white there, for its own shadcn buttons
    primary: all.foreground, "primary-foreground": all.background,
    "sidebar-background": all.card, "sidebar-foreground": all.foreground, "sidebar-primary": all.foreground, "sidebar-primary-foreground": all.background,
    "sidebar-accent": all.accent, "sidebar-accent-foreground": all["accent-foreground"], "sidebar-border": all.border, "sidebar-ring": all.ring,
  };
}

/** Titles are set in Geist when the project loads it the way create-next-app does. If not, they keep the font of the page. */
const DISPLAY = "var(--font-geist-sans, inherit)";

/**
 * The font of the project stays. But shadcn init can write --font-sans: var(--font-sans), which points to itself, and the page
 * falls back to Times. Then this takes the Geist that create-next-app loads. The end is for Tailwind 3, which has no --font-sans.
 */
const BODY = "var(--font-sans, var(--font-geist-sans, theme(fontFamily.sans)))";

/** shadcn registry entry for the look of the previews: colors, text sizes and the title font. Optional, every item works without it. */
export function toThemeItem() {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "lambda-theme",
    type: "registry:theme",
    title: "Lambda UI theme",
    description: "Colors for light and dark, text sizes and the title font, as in the Lambda UI previews.",
    cssVars: {
      // Tailwind 4
      theme: { "font-display": DISPLAY, ...Object.fromEntries(Object.entries(TYPE_SCALE).flatMap(([name, [size, { lineHeight }]]) => [[`text-${name}`, size], [`text-${name}--line-height`, lineHeight]])) },
      light: variables(":root"),
      dark: variables(".dark"),
    },
    css: { "@layer base": { html: { "font-family": BODY } } },
    // Tailwind 3
    tailwind: { config: { theme: { extend: { fontFamily: { display: [DISPLAY] }, fontSize: TYPE_SCALE } } } },
  };
}
