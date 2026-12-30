import { useId } from "react";

/** Quiet landscapes drawn by hand, used where a real product would show a photo. */
const SKIES = {
  dawn: ["#f9d9c0", "#f2a88b", "#8f6f92", "#5b4b78", "#352f55", "#fff1dc"],
  noon: ["#cfe8f7", "#a9d3ee", "#7fb1b8", "#4f8a86", "#2e5f63", "#ffffff"],
  dusk: ["#2b2f63", "#7c4f8f", "#5a3f78", "#3b2d5e", "#221d40", "#ffd9a0"],
  forest: ["#e6efdd", "#c4dbb9", "#88b08a", "#4f8263", "#2a5746", "#fffbe6"],
};
export type SceneName = keyof typeof SKIES;

export function Landscape({ name = "dawn" }: { name?: SceneName }) {
  const [sky, low, far, mid, near, sun] = SKIES[name];
  // Its own id: a copy hidden with display none would otherwise blank every other copy
  const id = `sky-${name}-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={sky} /><stop offset="1" stopColor={low} /></linearGradient></defs>
      <rect width="400" height="400" fill={`url(#${id})`} />
      <circle cx="270" cy="128" r="40" fill={sun} />
      <path d="M0 244c50-14 78-66 118-66s52 44 88 44 60-58 104-58 62 46 90 54v182H0z" fill={far} />
      <path d="M0 292c60-6 96-52 150-46s74 46 124 40 84-44 126-44v158H0z" fill={mid} />
      <path d="M0 346c70-30 120-22 176-6s138 14 224-24v84H0z" fill={near} />
      <path d="M52 352l13-46 13 46zM86 356l10-36 10 36zM306 346l12-42 12 42z" fill={near} /><path d="M196 338c30 10 44 22 40 62h-58c20-18 26-38 18-62z" fill={sun} opacity=".35" />
    </svg>
  );
}
