import { ItemPage, itemMetadata, itemParams } from "@/app/components/library/ItemPage";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => itemParams("pages");
export const generateMetadata = async (props: Props) => {
  const params = await props.params;
  return itemMetadata("pages", params.slug);
};

export default async function Page(props: Props) {
  const params = await props.params;
  return <ItemPage kind="pages" slug={params.slug} />;
}
