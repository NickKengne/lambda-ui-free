import * as React from "react";
import { cn } from "@/lib/utils";

export type FileType = "folder" | "doc" | "pdf" | "image" | "video" | "sheet" | "slides" | "audio" | "code" | "archive";

export interface FileIconProps {
  type: FileType;
  /** Pixel height. The page is 4:5, a folder 5:4. */
  size?: number;
  /** Shows a shared folder with a small person mark. */
  shared?: boolean;
  className?: string;
}

const LABEL: Record<Exclude<FileType, "folder">, string> = { doc: "DOC", pdf: "PDF", image: "IMG", video: "MP4", sheet: "XLS", slides: "PPT", audio: "MP3", code: "TSX", archive: "ZIP" };
// Each type keeps one chart colour so lists stay easy to scan without loud fills
const TONE: Record<Exclude<FileType, "folder">, string> = { doc: "var(--chart-1)", pdf: "0 72% 51%", image: "var(--chart-5)", video: "var(--chart-2)", sheet: "var(--chart-3)", slides: "var(--chart-4)", audio: "var(--chart-2)", code: "var(--muted-foreground)", archive: "var(--muted-foreground)" };

/** A file drawn as a page with a folded corner and its type on a small tag, or a folder. Reads at 16 px and at 96 px. */
export function FileIcon({ type, size = 40, shared, className }: FileIconProps) {
  if (type === "folder") {
    return (
      <svg viewBox="0 0 50 40" width={size * 1.25} height={size} aria-hidden className={cn("shrink-0", className)}>
        <path d="M2 6a4 4 0 0 1 4-4h12l4 4h22a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" className="fill-[hsl(var(--muted-foreground)/.35)]" />
        <path d="M2 13a4 4 0 0 1 4-4h38a4 4 0 0 1 4 4v21a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" className="fill-[hsl(var(--muted-foreground)/.55)]" />
        {shared && <g className="fill-background"><circle cx="25" cy="21" r="3.2" /><path d="M18.5 31.5a6.5 6.5 0 0 1 13 0Z" /></g>}
      </svg>
    );
  }
  const tone = `hsl(${TONE[type]})`;
  return (
    <svg viewBox="0 0 40 50" width={size * 0.8} height={size} aria-hidden className={cn("shrink-0", className)}>
      <path d="M6 1h20l13 13v31a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4Z" className={size >= 28 ? "fill-background stroke-border" : "fill-background stroke-foreground/30"} strokeWidth={size >= 28 ? 1.5 : 3} />
      <path d="M26 1v9a4 4 0 0 0 4 4h9" className={size >= 28 ? "fill-muted stroke-border" : "fill-muted stroke-foreground/30"} strokeWidth={size >= 28 ? 1.5 : 3} />
      {size >= 28 && [22, 27, 32].map((y, i) => <rect key={y} x="8" y={y} width={i === 2 ? 14 : 22} height="2" rx="1" className="fill-foreground/10" />)}
      <rect x={size >= 28 ? 4 : 2} y="36" width={size >= 28 ? 24 : 36} height="10" rx="2.5" fill={tone} />
      {size >= 20 && <text x={size >= 28 ? 16 : 20} y="43.6" textAnchor="middle" fill="white" fontSize="7.2" fontWeight="600" letterSpacing=".3">{LABEL[type]}</text>}
    </svg>
  );
}
