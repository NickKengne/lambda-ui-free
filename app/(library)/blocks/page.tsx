import { LibraryIndex, indexMetadata } from "@/app/components/library/LibraryIndex";

export const metadata = indexMetadata("blocks");

export default function Page() {
  return <LibraryIndex kind="blocks" />;
}
