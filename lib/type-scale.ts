/** Text sizes, with their line height. The site uses them, and the installable theme gives the same ones to a project. */
export const TYPE_SCALE: Record<string, [size: string, options: { lineHeight: string }]> = {
  xs: ["0.75rem", { lineHeight: "1.4" }],
  sm: ["0.8125rem", { lineHeight: "1.5" }],
  base: ["0.9375rem", { lineHeight: "1.55" }],
  lg: ["1.0625rem", { lineHeight: "1.55" }],
  xl: ["1.25rem", { lineHeight: "1.4" }],
  "2xl": ["1.375rem", { lineHeight: "1.3" }],
  "3xl": ["1.75rem", { lineHeight: "1.15" }],
  "4xl": ["2.5rem", { lineHeight: "1.1" }],
  "5xl": ["3rem", { lineHeight: "1.08" }],
  "6xl": ["4.25rem", { lineHeight: "1.065" }],
  "7xl": ["4.5rem", { lineHeight: "1.065" }],
};
