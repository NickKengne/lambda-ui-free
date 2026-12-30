import { LIBRARY, getItem } from "@/lib/library/data";
import { toMarkdown, toRegistryItem } from "@/lib/library/source";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LIBRARY.flatMap(({ slug }) => [{ file: `${slug}.json` }, { file: `${slug}.md` }]);
}

export async function GET(_request: Request, props: { params: Promise<{ file: string }> }) {
  const params = await props.params;
  const [, slug, extension] = params.file.match(/^(.+)\.(json|md)$/) ?? [];
  const item = slug ? getItem(slug) : undefined;
  if (!item) return new Response("Not found", { status: 404 });

  return extension === "json"
    ? Response.json(toRegistryItem(item))
    : new Response(toMarkdown(item), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
