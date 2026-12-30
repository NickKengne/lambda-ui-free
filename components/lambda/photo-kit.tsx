"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** A photo on its way up, or already there. */
export interface Photo {
  id: string;
  /** An object URL while it uploads, then its real address. */
  src: string;
  name: string;
  /** 0 to 100 while it uploads. Leave it out once it is done. */
  progress?: number;
  /** Why it could not upload. */
  error?: string;
}

export const SPRING = { type: "spring", stiffness: 520, damping: 34, mass: 0.8 } as const;
export const EASE = [0.2, 0.8, 0.2, 1] as const;

const images = (list: Iterable<File>) => Array.from(list).filter((f) => f.type.startsWith("image/"));

/**
 * Drag and drop of photos onto an element. `count` is how many images are being dragged,
 * read before the drop so the target can show them coming.
 */
export function usePhotoDrop(onFiles: (files: File[]) => void, disabled = false) {
  const [count, setCount] = React.useState(0);
  const depth = React.useRef(0);
  const leave = () => { depth.current = 0; setCount(0); };
  const bind = {
    onDragEnter: (e: React.DragEvent) => {
      if (disabled || !e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      depth.current += 1;
      const n = Array.from(e.dataTransfer.items).filter((i) => i.kind === "file" && i.type.startsWith("image/")).length;
      setCount(Math.max(1, n));
    },
    onDragOver: (e: React.DragEvent) => { if (!disabled && e.dataTransfer.types.includes("Files")) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } },
    onDragLeave: () => { depth.current -= 1; if (depth.current <= 0) leave(); },
    onDrop: (e: React.DragEvent) => {
      if (disabled) return;
      e.preventDefault();
      leave();
      const files = images(e.dataTransfer.files);
      if (files.length) onFiles(files);
    },
  };
  return { over: count > 0, count, bind };
}

/** Images pasted from the clipboard, for a text field's onPaste. */
export function pastedPhotos(e: React.ClipboardEvent, onFiles: (files: File[]) => void) {
  const files = images(Array.from(e.clipboardData.items).map((i) => i.getAsFile()).filter((f): f is File => !!f));
  if (!files.length) return;
  e.preventDefault();
  onFiles(files);
}

/** A hidden file input and a function that opens it. */
export function usePhotoBrowse(onFiles: (files: File[]) => void, multiple = true) {
  const ref = React.useRef<HTMLInputElement>(null);
  const input = (
    <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden tabIndex={-1}
      onChange={(e) => { const files = images(e.target.files ?? []); if (files.length) onFiles(files); e.target.value = ""; }} />
  );
  return { open: () => ref.current?.click(), input };
}

/** A thin ring that fills with the upload. */
export function ProgressRing({ value, size = 28, className }: { value: number; size?: number; className?: string }) {
  const reduced = useReducedMotion();
  const r = size / 2 - 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} className={cn("-rotate-90", className)}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="2" className="stroke-white/30" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-white"
        strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: reduced ? 0 : 0.3, ease: EASE }} />
    </svg>
  );
}

/** Words for how many photos, for labels and live regions. */
export const photosLabel = (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`;
