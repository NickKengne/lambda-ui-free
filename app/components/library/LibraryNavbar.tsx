"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrowserIcon, LayoutTemplateIcon, ComponentIcon, DashboardSquare02Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { CommandDialog } from "@/components/lambda/command-palette";
import type { Kind, Section } from "@/lib/library/catalog";
import { Navbar } from "../layout/Navbar";

const ICONS = { components: ComponentIcon, blocks: DashboardSquare02Icon, pages: BrowserIcon, templates: LayoutTemplateIcon } satisfies Record<Kind, unknown>;

/** The landing navbar, full width, with the library links and the search. */
export function LibraryNavbar({ catalog }: { catalog: Section[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const groups = catalog.map((section) => ({
    heading: section.label,
    items: section.groups.flatMap((group) =>
      group.entries
        .filter((entry) => entry.ready)
        .map((entry) => ({
          id: entry.slug,
          label: entry.name,
          icon: <HugeiconsIcon icon={ICONS[section.kind]} />,
          keywords: [group.name],
          onSelect: () => router.push(`/${section.kind}/${entry.slug}`),
        }))
    ),
  }));

  return (
    <>
      <Navbar
        fluid
        action={
          <button
            type="button"
            aria-label="Search the library"
            title="Search, ⌘K"
            onClick={() => setOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-[10px] text-ink transition-colors hover:bg-neutral-100"
          >
            <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden />
          </button>
        }
      />
      <CommandDialog open={open} onOpenChange={setOpen} groups={groups} placeholder="Search components, blocks, pages and templates" />
    </>
  );
}
