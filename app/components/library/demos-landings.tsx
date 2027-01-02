"use client";

import type { ComponentType } from "react";
import { MusicLanding } from "@/components/lambda/music-landing";
import { TrackerLanding } from "@/components/lambda/tracker-landing";

const DEMOS: Record<string, ComponentType> = {
  "tracker-landing": () => <TrackerLanding signupHref="#" salesHref="#" />,
  "music-landing": () => <MusicLanding signupHref="#plans" />,
};

export default function LandingDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
