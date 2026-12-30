import { ToastBridge } from "@/app/components/library/ToastBridge";
import { LibraryNavbar } from "@/app/components/library/LibraryNavbar";
import { LibrarySidebar } from "@/app/components/library/LibrarySidebar";
import { Toaster } from "@/components/lambda/toast";
import { CATALOG } from "@/lib/library/catalog";

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-page">
      <LibraryNavbar catalog={CATALOG} />
      <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
        <LibrarySidebar catalog={CATALOG} />
        <main className="min-w-0 px-4 pb-24 pt-8 md:px-8 lg:px-14 lg:pt-10">{children}</main>
      </div>
      <Toaster />
      <ToastBridge role="host" />
    </div>
  );
}
