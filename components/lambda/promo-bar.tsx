"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon, Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useStill } from "@/components/lambda/use-still";
import { cn } from "@/lib/utils";

export interface PromoBarProps {
  /** Short label in the pill, such as "v2" or "New". */
  tag?: string;
  /** Bold first words. */
  title: string;
  /** The rest of the sentence. */
  text?: string;
  /** A code people copy, shown as a chip. */
  code?: string;
  /** How many are left, if the offer is limited. Only show a real number. */
  left?: number;
  link?: { label: string; href: string };
  /** Remembers that people closed it. Change the key for the next offer. */
  storageKey?: string;
  className?: string;
}

function DotMark() {
  return (
    <svg viewBox="0 0 9 9" className="size-2.5" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={1 + (i % 3) * 3.5} cy={1 + Math.floor(i / 3) * 3.5} r=".95" className="fill-current" opacity={[1, 0.5, 0.25, 0.5, 1, 0.5, 0.25, 0.5, 1][i]} />)}
    </svg>
  );
}

/** A thin bar above a site's navbar for a launch or an offer: a tag, a sentence, a code to copy, how many are left and a link. Closing it is remembered. */
export function PromoBar({ tag, title, text, code, left, link, storageKey, className }: PromoBarProps) {
  const [closed, setClosed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const reduced = useReducedMotion();
  const still = useStill();
  React.useEffect(() => { try { if (storageKey && localStorage.getItem(storageKey)) setClosed(true); } catch { /* storage can be blocked: the bar stays */ } }, [storageKey]);
  const close = () => { setClosed(true); try { if (storageKey) localStorage.setItem(storageKey, "closed"); } catch { /* same */ } };
  const copy = () => { void navigator.clipboard?.writeText(code!).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1600); };

  return (
    <AnimatePresence initial={false}>
      {!closed && (
        <motion.aside aria-label="Announcement" initial={false} exit={reduced ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.22 }}
          className={cn("relative overflow-hidden border-b border-border bg-background text-[13px] text-foreground", className)}>
          <div className="mx-auto flex min-h-10 max-w-[1408px] items-center justify-center gap-x-3 gap-y-1 py-1.5 pl-4 pr-12 max-sm:flex-wrap max-sm:text-[12px]">
            {tag && <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2 text-[12px] font-medium"><DotMark />{tag}</span>}
            <p className="min-w-0 text-center"><span className="font-medium">{title}</span>{text && <span className="text-muted-foreground"> {text}</span>}</p>
            {code && (
              <button type="button" onClick={copy} aria-label={copied ? `Copied ${code}` : `Copy the code ${code}`}
                className="inline-flex h-7 shrink-0 items-center gap-2 rounded-lg border border-border bg-background px-2.5 font-medium tracking-wide outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40">
                {code}
                <span className="relative grid size-3.5 place-items-center text-muted-foreground">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={copied ? "y" : "n"} initial={reduced ? false : { scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="grid">
                      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} aria-hidden />
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            )}
            {left !== undefined && <span className="shrink-0 tabular-nums text-muted-foreground">· {left} left</span>}
            {link && (
              <a href={link.href} className="group inline-flex shrink-0 items-center gap-1 rounded font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40">
                {link.label}<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </a>
            )}
          </div>
          <button type="button" aria-label="Close the announcement" onClick={close} className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">
            <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-4" />
          </button>
          {/* A slow sheen along the bottom edge */}
          {!still && <motion.span aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-foreground/40 to-transparent" animate={{ x: ["-100%", "400%"] }} transition={{ duration: 6, repeat: Infinity, ease: "linear", repeatDelay: 2 }} />}
          <p className="sr-only" aria-live="polite">{copied ? "Code copied" : ""}</p>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
