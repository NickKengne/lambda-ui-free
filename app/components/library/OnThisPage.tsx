"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUp02Icon, File02Icon } from "@hugeicons/core-free-icons";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";

export function OnThisPage({ sections, markdown }: { sections: { id: string; label: string }[]; markdown: string }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-110px 0px -65% 0px" }
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="text-sm">
      <nav aria-label="On this page">
        <p className="mb-3 font-display font-medium text-ink">On this page</p>
        <ul className="relative border-l border-neutral-200">
          <SlidingHighlight as="li" className="after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-ink" />
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={`-ml-px block border-l border-transparent py-1 pl-3.5 transition-colors ${active === id ? "text-ink" : "text-neutral-500 hover:text-ink"}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-5 grid justify-items-start gap-2.5 border-t border-neutral-200 pt-5 text-neutral-500">
        <a href={markdown} className="flex items-center gap-2 transition-colors hover:text-ink"><HugeiconsIcon icon={File02Icon} size={14} aria-hidden /> View as Markdown</a>
        <button type="button" onClick={() => window.scrollTo({ top: 0 })} className="flex items-center gap-2 transition-colors hover:text-ink">Back to top <HugeiconsIcon icon={ArrowUp02Icon} size={14} aria-hidden /></button>
      </div>
    </div>
  );
}
