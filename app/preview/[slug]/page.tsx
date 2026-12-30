import type { Metadata } from "next";
import { ToastBridge } from "@/app/components/library/ToastBridge";
import { Demo } from "@/app/components/library/demo";
import { Toaster } from "@/components/lambda/toast";
import { getSection } from "@/lib/library/catalog";
import { LIBRARY } from "@/lib/library/data";

export const dynamicParams = false;
export const metadata: Metadata = { title: "Preview", robots: { index: false } };
export const generateStaticParams = () => LIBRARY.filter((item) => !item.internal).map(({ slug }) => ({ slug }));

const PAGES = new Set(["pages", "templates"].flatMap((kind) => getSection(kind as "pages").groups.flatMap((group) => group.entries.map((entry) => entry.slug))));

/** One preview alone on a page: used for the phone width, for full pages and to open in a tab. */
export default async function PreviewPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return (
    <main className={PAGES.has(params.slug) ? "min-h-screen" : "flex min-h-screen items-center justify-center bg-neutral-50 px-5 py-14"}>
      <Demo slug={params.slug} />
      <Toaster />
      <ToastBridge role="frame" />
    </main>
  );
}
