"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ExpandingPanel { id: string; title: string; text: string; /** Fills the panel: an image, a gradient, a component. */ media: React.ReactNode }

export interface ExpandingPanelsProps { panels: ExpandingPanel[]; defaultOpen?: string; height?: number; className?: string }

/** Tall panels side by side. The chosen one takes the room. On a phone they open downwards. */
export function ExpandingPanels({ panels, defaultOpen, height = 380, className }: ExpandingPanelsProps) {
  const [open, setOpen] = React.useState(defaultOpen ?? panels[0].id);
  return (
    <div className={cn("flex w-full flex-col gap-2 text-white sm:flex-row", className)} style={{ height }} onKeyDown={(e) => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return; e.preventDefault(); const i = (panels.findIndex((p) => p.id === open) + s + panels.length) % panels.length; setOpen(panels[i].id); (e.currentTarget.children[i] as HTMLElement).focus(); }}>
      {panels.map((p) => {
        const on = p.id === open;
        return (
          <button key={p.id} type="button" aria-expanded={on} onClick={() => setOpen(p.id)} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(p.id)} style={{ flexGrow: on ? 6 : 1 }} className="group relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl text-left outline-none transition-[flex-grow] duration-500 [transition-timing-function:cubic-bezier(.25,.9,.3,1)] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none">
            <span aria-hidden className={cn("absolute inset-0 transition-transform duration-700 motion-reduce:transition-none [&>*]:size-full [&>*]:object-cover", on ? "scale-100" : "scale-110")}>{p.media}</span>
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(transparent_40%,rgb(0_0_0/.62))]" />
            <span className={cn("absolute bottom-4 left-4 w-[min(320px,calc(100vw-80px))] transition-[opacity,transform] duration-300 motion-reduce:transition-none", on ? "translate-y-0 opacity-100 delay-150" : "translate-y-3 opacity-0")}><span className="block text-lg font-medium leading-6">{p.title}</span><span className="mt-1 block text-[13px] leading-5 text-white/85">{p.text}</span></span>
            <span aria-hidden className={cn("absolute bottom-4 left-4 whitespace-nowrap text-[13px] font-medium transition-opacity duration-200 sm:left-1/2 sm:origin-left sm:-rotate-90", on ? "opacity-0" : "opacity-100 delay-200")}>{p.title}</span>
          </button>
        );
      })}
    </div>
  );
}
