"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Analytics01Icon, GridTableIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

/**
 * Series colors, in a fixed order, checked for color blindness and contrast in both themes.
 * Marks use currentColor. The colors are the shared --chart-1 to --chart-5 theme variables,
 * the same names shadcn themes use, so a theme change recolors every chart.
 */
export const SERIES = ["text-chart-1", "text-chart-2", "text-chart-3", "text-chart-4", "text-chart-5"];

/**
 * The same colors where a class cannot go: SVG attributes, inline styles, gradients. Tailwind 4 keeps a whole color in
 * --color-chart-1, Tailwind 3 keeps the numbers for hsl() in --chart-1. They are written out because Tailwind 4 only
 * defines the variables it can read in the source.
 */
const COLORS = [
  "var(--color-chart-1, hsl(var(--chart-1)))",
  "var(--color-chart-2, hsl(var(--chart-2)))",
  "var(--color-chart-3, hsl(var(--chart-3)))",
  "var(--color-chart-4, hsl(var(--chart-4)))",
  "var(--color-chart-5, hsl(var(--chart-5)))",
];

/** Color of a series by position, from 0. It starts over after five. */
export const chartColor = (index: number) => COLORS[index % COLORS.length];

export const AXIS = "fill-muted-foreground text-[11px] tabular-nums";

export const compact = (value: number) =>
  value.toLocaleString("en-US", Math.abs(value) >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 2 });

/** Round ticks from zero to just above the maximum. */
export function ticks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= raw)!;
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => +(i * step).toPrecision(12));
}

/** Width of an element, so SVG text keeps its size at every width. */
export function useWidth(initial = 480) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(initial);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => el.clientWidth && setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** One active data point, reached with the pointer or the arrow keys. */
export function useActive(count: number, { across = 1, down = 1 } = {}) {
  const [active, setActive] = React.useState<number | null>(null);
  const last = React.useRef(0);
  const set = (index: number | null) => {
    if (index !== null) last.current = index;
    setActive(index);
  };
  return {
    active,
    setActive: set,
    bind: {
      tabIndex: 0,
      onFocus: (e: React.FocusEvent<HTMLElement>) => e.currentTarget.matches(":focus-visible") && set(Math.min(last.current, count - 1)),
      onBlur: () => set(null),
      onPointerLeave: () => set(null),
      onKeyDown: (e: React.KeyboardEvent) => {
        const move = { ArrowRight: across, ArrowLeft: -across, ArrowDown: down, ArrowUp: -down }[e.key];
        if (e.key === "Escape") set(null);
        if (!move) return;
        e.preventDefault();
        const next = (active ?? last.current) + move;
        if (next >= 0 && next < count) set(next);
      },
    },
  };
}

export const plotClass = "relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

export interface ChartFrameProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  /** Names of the series, in color order. Leave out for a single series. */
  legend?: string[];
  /** The same values as text. Shown by the button in the corner. */
  table: { head: string[]; rows: (string | number)[][] };
}

export function ChartFrame({ title, legend, table, className, children, ...props }: ChartFrameProps) {
  const [asTable, setAsTable] = React.useState(false);
  return (
    <figure className={cn("w-full text-[13px] text-foreground", className)} {...props}>
      <figcaption className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-medium">{title}</span>
        <button
          type="button"
          aria-label={asTable ? "Show the chart" : "Show as a table"}
          title={asTable ? "Show the chart" : "Show as a table"}
          onClick={() => setAsTable((v) => !v)}
          className="order-2 ml-auto grid size-6 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <HugeiconsIcon icon={asTable ? Analytics01Icon : GridTableIcon} aria-hidden className="size-3.5" />
        </button>
        {legend && (
          <span className="order-3 flex w-full flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {legend.map((name, i) => (
              <span key={name} className="inline-flex items-center gap-1.5">
                <span aria-hidden className={cn("size-2 rounded-[2px] bg-current", SERIES[i])} /> {name}
              </span>
            ))}
          </span>
        )}
      </figcaption>
      {asTable ? (
        <div className="max-h-72 overflow-auto" tabIndex={0}>
          <table className="w-full text-left text-xs">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr>{table.head.map((h, i) => <th key={h} scope="col" className={cn("border-b border-border py-1.5 font-normal text-muted-foreground", i > 0 && "text-right")}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i} className={cn("border-b border-border/60 py-1.5", i > 0 && "text-right tabular-nums")}>
                      {typeof cell === "number" ? cell.toLocaleString("en-US") : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </figure>
  );
}

export interface ChartTooltipProps {
  /** Position inside the plot, in pixels. */
  x: number;
  y?: number;
  /** Width of the plot. The tooltip flips past the middle. */
  width: number;
  title: string;
  rows: { label: string; value: string; color?: string }[];
}

export function ChartTooltip({ x, y = 0, width, title, rows }: ChartTooltipProps) {
  const flip = x > width / 2;
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 w-max max-w-[200px] rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
      style={{ top: y, left: x, transform: `translateX(${flip ? "calc(-100% - 10px)" : "10px"})` }}
    >
      <p className="mb-0.5 text-muted-foreground">{title}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-1.5 leading-5">
          {row.color && <span aria-hidden className={cn("h-0.5 w-2.5 rounded-full bg-current", row.color)} />}
          <span className="font-medium tabular-nums">{row.value}</span>
          <span className="text-muted-foreground">{row.label}</span>
        </p>
      ))}
    </div>
  );
}
