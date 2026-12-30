import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Breadcrumb } from "@/components/lambda/breadcrumb";
import { getSection, readyEntries, type Kind } from "@/lib/library/catalog";
import { getItem } from "@/lib/library/data";
import { addCommand, highlight, sourceFiles, toMarkdown } from "@/lib/library/source";
import { CodePanel } from "./CodePanel";
import { Installation } from "./Installation";
import { ItemActions } from "./ItemActions";
import { OnThisPage } from "./OnThisPage";
import { JsonLd, breadcrumbLd, clip, pageMetadata, sourceCodeLd } from "@/lib/seo";
import { PreviewTabs } from "./PreviewTabs";

export const itemParams = (kind: Kind) => readyEntries(getSection(kind)).map(({ slug }) => ({ slug }));

export function itemMetadata(kind: Kind, slug: string): Metadata {
  const item = getItem(slug);
  if (!item) return {};
  return pageMetadata({
    title: `${item.name}: ${itemNoun(kind)}`,
    description: itemDescription(kind, slug, item.description),
    path: `/${kind}/${slug}`,
    type: "article",
  });
}

/** "React component", "React block"... What a search for this item would call it. */
export const itemNoun = (kind: Kind) => ({ components: "React Component", blocks: "React Block", pages: "React Page", templates: "React App Template" })[kind];

/** The item's own words, then what it is built with. */
export function itemDescription(kind: Kind, slug: string, description: string) {
  return clip(`${description.replace(/\.?$/, ".")} Free, with its source. Built with Tailwind, Radix and Motion. Install it with the shadcn CLI.`);
}

const SECTIONS = [
  { id: "preview", label: "Preview" },
  { id: "when", label: "When to use" },
  { id: "install", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "props", label: "API reference" },
  { id: "accessibility", label: "Accessibility" },
  { id: "related", label: "Related" },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-[calc(var(--nav-h,69px)+64px)] lg:scroll-mt-[calc(var(--nav-h,77px)+20px)]">
      <h2 className="mb-4 font-display text-2xl font-normal tracking-display text-ink">{title}</h2>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="grid max-w-[65ch] list-disc gap-1.5 pl-5 text-sm text-neutral-600 marker:text-neutral-300">
      {items.map((line) => <li key={line}>{line}</li>)}
    </ul>
  );
}

export function ItemPage({ kind, slug }: { kind: Kind; slug: string }) {
  const item = getItem(slug);
  if (!item) notFound();

  const section = getSection(kind);
  const entries = readyEntries(section);
  const index = entries.findIndex((entry) => entry.slug === slug);
  const [previous, next] = [entries[index - 1], entries[index + 1]];
  const group = section.groups.find((g) => g.entries.some((entry) => entry.slug === slug));
  const related = group?.entries.filter((entry) => entry.ready && entry.slug !== slug) ?? [];
  const built = (item.requires ?? []).map(getItem).filter((dep): dep is NonNullable<typeof dep> => !!dep);

  const sources = sourceFiles(item);
  const files = sources.map((file) => ({ name: `${file.slug}.tsx`, code: file.code, html: highlight(file.code) }));
  const packages = Array.from(new Set(sources.flatMap((file) => getItem(file.slug)?.dependencies ?? [])));
  const command = addCommand(slug);

  return (
    <div className="mx-auto grid max-w-6xl gap-14 xl:grid-cols-[minmax(0,1fr)_184px]">
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Lambda UI", path: "/" }, { name: section.label, path: `/${kind}` }, { name: item.name, path: `/${kind}/${slug}` }]),
          sourceCodeLd({ name: `${item.name}, ${itemNoun(kind)}`, description: item.description, path: `/${kind}/${slug}` }),
        ]}
      />
      <article className="min-w-0">
        <Breadcrumb className="-ml-1.5" items={[{ label: section.label, href: `/${kind}` }, { label: item.name }]} />
        <h1 className="mt-4 font-display text-4xl font-normal tracking-display text-ink">{item.name}</h1>
        <p className="mt-2 max-w-[60ch] text-base text-neutral-600">{item.description}</p>
        <ItemActions slug={slug} command={`pnpm dlx ${command}`} markdown={toMarkdown(item)} />

        <section id="preview" aria-label="Preview" className="mt-9 scroll-mt-[calc(var(--nav-h,69px)+64px)] lg:scroll-mt-[calc(var(--nav-h,77px)+20px)]">
          <PreviewTabs slug={slug} name={item.name} page={kind === "pages" || kind === "templates"} wide={kind === "blocks"} files={files} />
        </section>

        <Section id="when" title="When to use">
          <BulletList items={item.whenToUse} />
        </Section>

        <Section id="install" title="Installation">
          <Installation command={command} dependencies={packages} files={files} />
        </Section>

        <Section id="usage" title="Usage">
          <CodePanel files={[{ name: "example.tsx", code: item.usage, html: highlight(item.usage) }]} />
        </Section>

        <Section id="props" title="API reference">
          <div className="scrollbar-thin overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-neutral-50 text-xs text-neutral-500">
                <tr>
                  {["Prop", "Type", "Default", "Description"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {item.props.map(([name, type, fallback, description]) => (
                  <tr key={name} className="border-t border-neutral-200 align-top">
                    <th scope="row" className="whitespace-nowrap px-4 py-3 text-[13px] font-medium text-ink">{name}</th>
                    <td className="px-4 py-3 text-xs leading-5 text-neutral-600">{type}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs leading-5 text-neutral-500">{fallback}</td>
                    <td className="px-4 py-3 text-neutral-600">{description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="accessibility" title="Accessibility">
          <BulletList items={item.a11y} />
        </Section>

        <Section id="related" title="Related">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {related.map((entry) => (
              <li key={entry.slug}><Link href={`/${kind}/${entry.slug}`} className="text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-ink">{entry.name}</Link></li>
            ))}
            {!related.length && <li className="text-neutral-500">{built.length ? `Built with ${built.map((dep) => dep.name).join(", ")}.` : "More are on the way."}</li>}
          </ul>
        </Section>

        <nav aria-label={`More ${kind}`} className="mt-14 flex justify-between gap-4 border-t border-neutral-200 pt-5 text-sm">
          {previous ? (
            <Link href={`/${kind}/${previous.slug}`} className="flex items-center gap-2 text-neutral-600 transition-colors hover:text-ink"><HugeiconsIcon icon={ArrowLeft02Icon} size={14} aria-hidden /> {previous.name}</Link>
          ) : <span />}
          {next && (
            <Link href={`/${kind}/${next.slug}`} className="flex items-center gap-2 text-neutral-600 transition-colors hover:text-ink">{next.name} <HugeiconsIcon icon={ArrowRight02Icon} size={14} aria-hidden /></Link>
          )}
        </nav>
      </article>

      <div className="hidden xl:block">
        <div className="sticky top-28"><OnThisPage sections={SECTIONS} markdown={`/r/${slug}.md`} /></div>
      </div>
    </div>
  );
}
