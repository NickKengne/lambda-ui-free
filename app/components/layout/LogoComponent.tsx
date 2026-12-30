import { useId } from "react";

/** Front face of the lambda. Every other face is this outline extruded by (7, -5). */
export const FRONT = "M14 8L26 8L54 56L42 56L32 38.86L22 56L10 56L26 28.57Z";

/** Flat, single-colour lambda in the same space as LogoMark. Inherits currentColor. */
export function LogoShapes() {
  return <path d={FRONT} fill="currentColor" />;
}

/** The 3D mark: ink front face (flips with the theme) and an iridescent edge. */
export function LogoMark({ className }: { className?: string }) {
  // Gradient ids must be unique, the mark is rendered several times per page
  const id = useId().replace(/:/g, "");
  const url = (name: string) => `url(#${id}${name})`;

  return (
    <svg
      viewBox="8 1 54 57"
      fill="none"
      strokeWidth={1.2}
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}edge`} gradientUnits="userSpaceOnUse" x1="28" y1="4" x2="60" y2="54">
          <stop stopColor="#8fb4ff" />
          <stop offset=".45" stopColor="#b79cf5" />
          <stop offset=".75" stopColor="#f3a3ac" />
          <stop offset="1" stopColor="#f5cf8a" />
        </linearGradient>
        <linearGradient id={`${id}top`} gradientUnits="userSpaceOnUse" x1="14" y1="8" x2="32" y2="3">
          <stop stopColor="#dbe7ff" />
          <stop offset="1" stopColor="#a9c5ff" />
        </linearGradient>
        <linearGradient id={`${id}inner`} gradientUnits="userSpaceOnUse" x1="38" y1="36" x2="26" y2="56">
          <stop stopColor="#6d62c9" />
          <stop offset="1" stopColor="#e58fa4" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} gradientUnits="userSpaceOnUse" x1="14" y1="8" x2="50" y2="58">
          <stop stopColor="#fff" stopOpacity=".34" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}shade`} gradientUnits="userSpaceOnUse" x1="30" y1="30" x2="19" y2="49">
          <stop stopOpacity=".3" />
          <stop offset="1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M32 38.86L22 56L29 51L39 33.86Z" fill={url("inner")} stroke={url("inner")} />
      <path d="M14 8L26 8L33 3L21 3Z" fill={url("top")} stroke={url("top")} />
      <path d="M26 8L54 56L61 51L33 3Z" fill={url("edge")} stroke={url("edge")} />
      <path d={FRONT} fill="currentColor" stroke="currentColor" />
      <path d="M25.3 28.57L32 40.04L22.35 56.6L8.96 56.6Z" fill={url("shade")} />
      <path d={FRONT} fill={url("sheen")} />
    </svg>
  );
}

export function LogoComponent() {
  return (
    <span className="flex items-center gap-2 text-ink">
      <LogoMark className="h-[26px] w-auto shrink-0" />
      <span className="whitespace-nowrap text-base font-medium tracking-[-0.03em]">Lambda UI</span>
    </span>
  );
}
