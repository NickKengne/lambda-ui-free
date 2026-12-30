"use client";

import type { ComponentType } from "react";
import { DitherObject, type DitherShape } from "@/components/lambda/dither-object";
import { ImageRipple } from "@/components/lambda/image-ripple";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { State } from "./demo-kit";

const DEMOS: Record<string, ComponentType> = {
  "image-ripple": () => <ImageRipple className="max-w-xl" src="/assets/photos/dusk-1.svg" alt="A moon over purple hills at dusk" />,
  "dither-object": () => <State of={"knot" as DitherShape}>{(v, set) => (
    <div className="flex w-full flex-col items-center gap-4">
      <DitherObject shape={v} className="max-w-[380px]" />
      <SegmentedControl aria-label="Object" value={v} onValueChange={(n) => set(n as DitherShape)} options={[{ value: "knot", label: "Knot" }, { value: "ring", label: "Ring" }, { value: "sphere", label: "Sphere" }, { value: "gem", label: "Gem" }, { value: "steps", label: "Steps" }]} />
    </div>
  )}</State>,
};

export default function ThreeDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
