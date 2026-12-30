"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { LinkSquare02Icon, LaptopIcon, RefreshIcon, SmartPhone01Icon, SourceCodeIcon, ViewIcon } from "@hugeicons/core-free-icons";
import { CodePanel, type CodeFile } from "./CodePanel";
import { Demo } from "./demo";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";

/**
 * Shows a wide preview the way it looks on a desktop screen, zoomed out to fit the column.
 * The iframe is laid out at `width`, then scaled down. "fixed" keeps a set visible height (pages scroll inside);
 * "content" grows to the height of what the preview draws (blocks show whole).
 */
function ZoomFrame({ src, title, width, fit, reload }: { src: string; title: string; width: number; fit: "fixed" | "content"; reload: number }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [cw, setCw] = useState(0);
  const [content, setContent] = useState(560);
  // Width the preview really uses; a narrow block is zoomed only as much as it needs
  const [used, setUsed] = useState(width);
  const scale = cw ? Math.min(1, cw / (fit === "content" ? Math.min(width, used) : width)) : 1;
  const VISIBLE = 680;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => setCw(e.contentRect.width));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // Read how tall the preview draws, and follow it as it changes. The iframe can finish loading before this
  // page hydrates, so instead of waiting for its load event, check until its document is there.
  useEffect(() => {
    if (fit !== "content") return;
    let watch: ResizeObserver | undefined;
    const timer = setInterval(() => {
      const doc = frame.current?.contentDocument;
      const main = doc?.querySelector("main");
      const win = frame.current?.contentWindow as (Window & typeof globalThis) | null;
      if (!main || !win || !main.children.length || watch) return;
      const read = () => {
        const boxes = Array.from(main.children).map((c) => c.getBoundingClientRect());
        const tallest = boxes.reduce((h, b) => Math.max(h, b.height), 0);
        const widest = boxes.reduce((w, b) => Math.max(w, b.width), 0);
        // Capped: a preview sized in vh would otherwise grow the frame, which grows the preview, forever
        if (tallest > 0) setContent(Math.min(4000, Math.ceil(tallest + 112)));
        if (widest > 0) setUsed(Math.ceil(widest + 48));
      };
      read();
      watch = new win.ResizeObserver(read);
      Array.from(main.children).forEach((c) => watch!.observe(c));
      clearInterval(timer);
    }, 150);
    return () => { clearInterval(timer); watch?.disconnect(); };
  }, [fit, reload]);

  const virtual = fit === "fixed" ? VISIBLE / scale : content;
  return (
    <div ref={box} className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50" style={{ height: fit === "fixed" ? VISIBLE : Math.round(content * scale) }}>
      <iframe
        key={reload}
        ref={frame}
        src={src}
        title={title}
        className="absolute left-0 top-0 block origin-top-left"
        style={{ width, height: virtual, transform: `translateX(${(cw - width * scale) / 2}px) scale(${scale})`, visibility: cw ? "visible" : "hidden" }}
      />
      {scale < 1 && <span className="pointer-events-none absolute bottom-2 right-2 rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] tabular-nums text-neutral-500 ring-1 ring-neutral-200 backdrop-blur">{Math.round(scale * 100)}%</span>}
    </div>
  );
}

export function PreviewTabs({ slug, name, page, wide = false, files }: { slug: string; name: string; page: boolean; wide?: boolean; files: CodeFile[] }) {
  const [view, setView] = useState<"preview" | "code">("preview");
  const [phone, setPhone] = useState(false);
  const [run, setRun] = useState(0);

  const tab = (value: typeof view, label: string, Icon: IconSvgElement) => (
    <button
      type="button"
      aria-pressed={view === value}
      onClick={() => setView(value)}
      className={`-mb-px flex items-center gap-2 border-b border-transparent pb-2.5 text-sm transition-colors ${
        view === value ? "text-ink" : "text-neutral-500 hover:text-ink"
      }`}
    >
      <HugeiconsIcon icon={Icon} size={15} aria-hidden /> {label}
    </button>
  );
  const tool = "relative grid size-7 place-items-center rounded-md border border-transparent text-neutral-500 transition-colors hover:text-ink";

  return (
    <div>
      <div className="mb-4 flex items-end justify-between border-b border-neutral-200">
        <div className="relative flex gap-5">
          <SlidingHighlight className="after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-ink" />
          {tab("preview", "Preview", ViewIcon)}
          {tab("code", "Code", SourceCodeIcon)}
        </div>
        {view === "preview" && (
          <div className="flex items-center gap-1 pb-1.5">
            <button type="button" aria-label="Reset preview" title="Reset" onClick={() => setRun((n) => n + 1)} className={tool}>
              <HugeiconsIcon icon={RefreshIcon} size={14} aria-hidden />
            </button>
            <div role="group" aria-label="Width" className="relative flex rounded-lg bg-neutral-100 p-0.5">
              <SlidingHighlight className="rounded-md border border-neutral-200 bg-page" />
              <button type="button" aria-label="Full width" title="Full width" aria-pressed={!phone} onClick={() => setPhone(false)} className={`${tool} ${phone ? "" : "text-ink"}`}>
                <HugeiconsIcon icon={LaptopIcon} size={14} aria-hidden />
              </button>
              <button type="button" aria-label="Phone width" title="Phone width" aria-pressed={phone} onClick={() => setPhone(true)} className={`${tool} ${phone ? "text-ink" : ""}`}>
                <HugeiconsIcon icon={SmartPhone01Icon} size={14} aria-hidden />
              </button>
            </div>
            <a href={`/preview/${slug}`} target="_blank" rel="noopener" aria-label="Open the preview in a new tab" title="Open in a new tab" className={tool}>
              <HugeiconsIcon icon={LinkSquare02Icon} size={14} aria-hidden />
            </a>
          </div>
        )}
      </div>
      {view === "code" ? (
        <CodePanel files={files} />
      ) : !phone && (page || wide) ? (
        <ZoomFrame src={`/preview/${slug}`} title={`${name} preview`} width={page ? 1440 : 1280} fit={page ? "fixed" : "content"} reload={run} />
      ) : phone ? (
        <div className={`overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 ${phone ? "flex justify-center" : ""}`}>
          {/* An iframe has its own width, so breakpoints react as they would on a real screen */}
          <iframe
            key={`${run}-${phone}`}
            src={`/preview/${slug}`}
            title={`${name} preview`}
            className={`block h-[640px] ${phone ? "w-[390px] max-w-full border-x border-neutral-200" : "w-full"}`}
          />
        </div>
      ) : (
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-12 md:min-h-[520px] md:px-8">
          <Demo key={run} slug={slug} />
        </div>
      )}
    </div>
  );
}
