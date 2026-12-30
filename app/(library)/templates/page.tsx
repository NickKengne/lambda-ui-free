import { LibraryIndex, indexMetadata } from "@/app/components/library/LibraryIndex";

export const metadata = indexMetadata("templates");

export default function Page() {
  return <LibraryIndex kind="templates" />;
}
