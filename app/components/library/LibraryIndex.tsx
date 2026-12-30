import Link from "next/link";
import type { Metadata } from "next";
import { getSection, readyEntries, type Kind } from "@/lib/library/catalog";
import { Demo } from "./demo";
import { JsonLd, breadcrumbLd, clip, collectionLd, pageMetadata } from "@/lib/seo";

const INTRO: Record<Kind, string> = {
  components: "Thin, quiet React components for product interfaces. Install the source, then make it yours.",
  blocks: "Parts of an app, already assembled: AI chat, agents, billing, analytics, settings and landing sections.",
  pages: "Whole screens to start a product from, built with the same components.",
  templates: "Complete apps with every screen wired up: navigation, fake data, empty states and keyboard. Start a product from one.",
};

/** Blocks with columns: drawn at their real width, then made smaller. */
const WIDE = new Set([
  "ai-chat", "ai-side-panel", "sidebar", "feedback-board", "settings-page", "roles-and-permissions", "kpi-overview",
  "revenue-explorer", "mrr-waterfall", "cohort-retention", "uptime-status", "account-health", "budget-variance", "agent-gallery",
  "integrations", "environment-variables", "pricing-plans", "plan-comparison", "pricing-calculator", "support-widget", "site-header",
  "hero-section", "feature-grid", "stats-band", "faq-section", "changelog-feed", "blog-grid", "newsletter-signup",
  "cta-section", "site-footer", "page-header", "mesh-hero",
]);

const TITLES: Record<Kind, string> = {
  components: "React Components for Tailwind, Free with Source",
  blocks: "React Blocks for AI, Billing and Analytics",
  pages: "React Page Templates for SaaS and AI Products",
  templates: "React App Templates with Every Screen Wired Up",
};

function indexDescription(kind: Kind) {
  const ready = readyEntries(getSection(kind));
  return clip(`${INTRO[kind]} ${ready.length} ${kind}, free with their source.`);
}

export const indexMetadata = (kind: Kind): Metadata =>
  pageMetadata({ title: TITLES[kind], description: indexDescription(kind), path: `/${kind}` });

export function LibraryIndex({ kind }: { kind: Kind }) {
  const section = getSection(kind);
  const total = section.groups.reduce((n, group) => n + group.entries.length, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Lambda UI", path: "/" }, { name: section.label, path: `/${kind}` }]),
          collectionLd({ name: TITLES[kind], description: indexDescription(kind), path: `/${kind}`, items: readyEntries(section).map((e) => ({ name: e.name, path: `/${kind}/${e.slug}` })) }),
        ]}
      />
      <h1 className="font-display text-4xl font-normal tracking-display text-ink md:text-5xl">{section.label}</h1>
      <p className="mt-2 max-w-[60ch] text-base text-neutral-600">{INTRO[kind]}</p>
      <p className="mt-2 text-sm text-neutral-500">{readyEntries(section).length} {kind}, all free.{total > readyEntries(section).length && ` ${total - readyEntries(section).length} more on the way.`}</p>

      {section.groups.map((group) => {
        const ready = group.entries.filter((entry) => entry.ready);
        const soon = group.entries.filter((entry) => !entry.ready);
        return (
          <section key={group.name} aria-labelledby={`group-${group.name}`} className="mt-12">
            <h2 id={`group-${group.name}`} className="mb-5 font-display text-2xl font-normal tracking-display text-ink">{group.name}</h2>
            {ready.length > 0 && (
              <ul className={`grid gap-x-4 gap-y-6 ${kind === "components" ? "sm:grid-cols-2 xl:grid-cols-3" : kind === "blocks" ? "md:grid-cols-2" : ""}`}>
                {ready.map((entry) => (
                  <li key={entry.slug} className="group relative">
                    {/* Decorative preview: not focusable, the card itself is the link */}
                    <div
                      inert
                      aria-hidden
                      className={`flex justify-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 transition-colors group-hover:border-neutral-300 ${
                        kind === "components" ? "h-56 items-center px-5 [&_[data-extra]]:hidden" : kind === "blocks" ? "h-80 items-start px-6 pt-7" : "h-[560px]"
                      }`}
                    >
                      {kind === "pages" || kind === "templates" ? (
                        <iframe src={`/preview/${entry.slug}`} title="" tabIndex={-1} loading="lazy" className="h-full w-full" />
                      ) : (
                        <div className={`flex justify-center ${WIDE.has(entry.slug) ? "w-[760px] shrink-0 origin-top scale-[.62]" : `w-full scale-[.88] ${kind === "blocks" ? "origin-top" : ""}`}`}><Demo slug={entry.slug} /></div>
                      )}
                    </div>
                    <h3 className="mt-2.5 flex items-center gap-2 text-sm text-ink">
                      <Link href={`/${kind}/${entry.slug}`} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/40">
                        {entry.name}
                      </Link>
                    </h3>
                  </li>
                ))}
              </ul>
            )}
            {soon.length > 0 && (
              <p className={`text-sm leading-relaxed text-neutral-500 ${ready.length ? "mt-5" : ""}`}>
                Coming next: {soon.map((entry) => entry.name).join(", ")}.
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
