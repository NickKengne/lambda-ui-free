import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * One place for what search engines and link previews read: titles, descriptions, canonical URLs,
 * share images and structured data. Every indexable page builds its metadata with `pageMetadata`.
 */

export const SITE_NAME = "Lambda UI";
export const DEFAULT_TITLE = "Lambda UI: Free React Components, Blocks and Templates";
export const DEFAULT_DESCRIPTION =
  "React components, blocks and app templates built with Tailwind, Radix and Motion. Free, with source. Copy, paste, ship.";
export const TWITTER = "@codeewithnick";

const abs = (path: string) => new URL(path, SITE_URL).toString();

/**
 * Metadata for one page. `path` is its canonical path.
 * The title is written whole, with the site name, so no layout's title template can drop or double it.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
}): Metadata {
  const url = abs(path);
  const full = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: url },
    openGraph: { type, url, siteName: SITE_NAME, locale: "en_US", title: full, description },
    twitter: { card: "summary", site: TWITTER, creator: TWITTER, title: full, description },
  };
}

/** For pages that must stay out of search results: accounts, checkout, previews. */
export const privateMetadata = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });

/** Cuts a description at a word, under the length search results show. */
export function clip(text: string, max = 158) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", max - 1))}.`.replace(/[,;:]\.$/, ".");
}

/* ---------- Structured data (JSON-LD) ---------- */

type Json = Record<string, unknown>;

/** Renders structured data. `<` is escaped so no string in it can close the script tag. */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const organizationLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: abs("/apple-touch-icon.png"),
  sameAs: ["https://x.com/codeewithnick", "https://github.com/NickKengne"],
});

export const websiteLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: DEFAULT_DESCRIPTION,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en",
});

export const breadcrumbLd = (trail: { name: string; path: string }[]): Json => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, name: step.name, item: abs(step.path) })),
});

export const faqLd = (faqs: { question: string; answer: string }[]): Json => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

/** A component, block, page or template: code people install into their own project. */
export const sourceCodeLd = ({ name, description, path }: { name: string; description: string; path: string }): Json => ({
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name,
  description,
  url: abs(path),
  programmingLanguage: "TypeScript",
  runtimePlatform: "React, Tailwind CSS",
  isAccessibleForFree: true,
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
});

/** A list page: what it lists, in order, so search engines see the whole collection. */
export const collectionLd = ({ name, description, path, items }: { name: string; description: string; path: string; items: { name: string; path: string }[] }): Json => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name,
  description,
  url: abs(path),
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: abs(item.path) })),
  },
});
