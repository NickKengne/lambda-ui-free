"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { CopyButton } from "@/components/lambda/copy-button";

export type CodeFile = { name: string; code: string; html: string };

/** Files longer than this many lines start folded. */
const FOLD_AT = 18;
/** Height of a folded file: about twelve lines. */
const FOLDED = 300;

/** Highlighted code. `html` is produced at build time from our own source files. Long files start folded under a fade. */
export function CodePanel({ files, className = "" }: { files: CodeFile[]; className?: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const file = files[active];
  const lines = file.code.split("\n").length;
  const long = lines > FOLD_AT;

  const pick = (i: number) => { setActive(i); setOpen(false); };
  const fold = () => {
    setOpen(false);
    // Folding a long file would leave the reader far below it
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div ref={root} className={`overflow-hidden rounded-xl border border-neutral-200 bg-page ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 py-1 pl-2 pr-1.5">
        <div className="flex min-w-0 gap-1 overflow-x-auto">
          {files.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === active}
              onClick={() => pick(i)}
              className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                i === active ? "text-ink" : "text-neutral-500 hover:text-ink"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <CopyButton key={active} value={file.code} label="Copy" className="shrink-0" />
      </div>

      <div className="relative">
        <motion.div
          initial={false}
          animate={{ height: !long ? "auto" : open ? "auto" : FOLDED }}
          transition={{ duration: reduced ? 0 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          className="overflow-hidden"
        >
          <pre tabIndex={0} className="code scrollbar-thin overflow-x-auto p-4 text-[13px] leading-[1.7] outline-none">
            <code dangerouslySetInnerHTML={{ __html: file.html }} />
          </pre>
        </motion.div>

        {long && (
          <motion.div
            initial={false}
            animate={{ opacity: open ? 0 : 1 }}
            transition={{ duration: reduced ? 0 : 0.3 }}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-page via-page/80 to-transparent"
          />
        )}

        {long && (
          <div className={`flex justify-center ${open ? "border-t border-neutral-200 py-2" : "absolute inset-x-0 bottom-0 pb-4"}`}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => (open ? fold() : setOpen(true))}
              className="group flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-raised px-3.5 text-xs font-medium text-ink shadow-[0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-colors hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-ink/20"
            >
              {open ? "Collapse" : `Show all ${lines} lines`}
              <HugeiconsIcon icon={ArrowDown01Icon} size={14} aria-hidden className={`transition-transform duration-300 ${open ? "rotate-180" : "group-hover:translate-y-0.5"}`} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
