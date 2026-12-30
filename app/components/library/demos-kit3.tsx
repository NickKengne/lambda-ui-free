"use client";

import { useState, type ComponentType } from "react";
import { DateReel } from "@/components/lambda/date-reel";

const DEMOS: Record<string, ComponentType> = {
  "date-reel": function DateReelDemo() { const [d, setD] = useState(new Date(2027, 2, 14)); return <DateReel value={d} onChange={setD} years={[2020, 2032]} />; },
};

export default function Kit3Demo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
