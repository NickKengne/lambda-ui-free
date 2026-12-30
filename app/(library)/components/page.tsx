import { LibraryIndex, indexMetadata } from "@/app/components/library/LibraryIndex";

export const metadata = indexMetadata("components");

export default function Page() {
  return <LibraryIndex kind="components" />;
}
