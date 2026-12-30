"use client";

import * as React from "react";
import { ChartFrame, plotClass, useWidth } from "@/components/lambda/chart-kit";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface RidgeGroup { label: string; values: number[] }
export interface RidgeDataset { value: string; label: string; groups: RidgeGroup[] }

export interface RidgelineProps {
  title: string;
  /** Each one switches all the ridges. They need the same groups in the same order. */
  datasets: RidgeDataset[];
  /** Ends of the scale. */
  domain: [number, number];
  /** Ticks along the bottom. */
  ticks?: number[];
  format?: (value: number) => string;
  /** How far a ridge may rise into the one above, in rows. */
  overlap?: number;
  rowHeight?: number;
  className?: string;
}

const STEPS = 72;
const quantile = (s: number[], q: number) => { const p = (s.length - 1) * q, a = Math.floor(p), b = Math.ceil(p); return s[a] + (s[b] - s[a]) * (p - a); };

/** A smooth curve of where the values fall, from a Gaussian kernel. */
function density(values: number[], [lo, hi]: [number, number]) {
  const n = values.length, mean = values.reduce((s, v) => s + v, 0) / n, sd = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / n) || 1;
  const bw = 1.06 * sd * Math.pow(n, -0.2);
  return Array.from({ length: STEPS }, (_, i) => { const x = lo + ((hi - lo) * i) / (STEPS - 1); return values.reduce((s, v) => s + Math.exp(-0.5 * ((x - v) / bw) ** 2), 0) / (n * bw * Math.sqrt(2 * Math.PI)); });
}

/** One ridge per group, overlapping. Point at a ridge to lift it and read its quartiles; switching datasets morphs every curve. */
export function Ridgeline({ title, datasets, domain, ticks, format = (v) => String(Math.round(v * 10) / 10), overlap = 1.6, rowHeight = 26, className }: RidgelineProps) {
  const [ref, width] = useWidth(640);
  const [set, setSet] = React.useState(datasets[0].value);
  const [on, setOn] = React.useState<number | null>(null);
  const data = datasets.find((d) => d.value === set)!;
  const LEFT = 44, plot = Math.max(200, width - LEFT);
  const target = React.useMemo(() => data.groups.map((g) => density(g.values, domain)), [data, domain]);
  const [curves, setCurves] = React.useState(target);
  const now = React.useRef(curves); now.current = curves;
  React.useEffect(() => {
    const a = now.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setCurves(target); return; }
    let frame = 0; const t0 = performance.now();
    const step = (t: number) => { const p = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - p, 3); setCurves(target.map((c, k) => c.map((y, i) => (a[k]?.[i] ?? 0) + (y - (a[k]?.[i] ?? 0)) * e))); if (p < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const peak = Math.max(...target.flat());
  const rows = data.groups.length, top = rowHeight * overlap, height = top + rows * rowHeight + 4;
  const x = (v: number) => LEFT + ((v - domain[0]) / (domain[1] - domain[0])) * plot;
  const stats = data.groups.map((g) => { const s = [...g.values].sort((a, b) => a - b); return { q1: quantile(s, 0.25), median: quantile(s, 0.5), q3: quantile(s, 0.75), min: s[0], max: s[s.length - 1] }; });
  const lit = on ?? null;

  return (
    <ChartFrame title={title} className={className}
      table={{ head: ["Group", "Median", "First quartile", "Third quartile", "Lowest", "Highest"], rows: data.groups.map((g, i) => [g.label, format(stats[i].median), format(stats[i].q1), format(stats[i].q3), format(stats[i].min), format(stats[i].max)]) }}>
      {datasets.length > 1 && <SegmentedControl aria-label="Dataset" value={set} onValueChange={setSet} options={datasets.map((d) => ({ value: d.value, label: d.label }))} className="mb-4" />}
      <div ref={ref} className={plotClass} tabIndex={0} aria-label={`${title}. Arrow keys move between groups.`} onPointerLeave={() => setOn(null)} onBlur={() => setOn(null)}
        onKeyDown={(e) => { const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); setOn((v) => Math.max(0, Math.min(rows - 1, (v ?? -1) + by))); } if (e.key === "Escape") setOn(null); }}>
        <svg aria-hidden width={width} height={height + 20} className="block overflow-visible">
          {(ticks ?? []).map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={0} y2={height} className="stroke-border" /><text x={x(t)} y={height + 14} textAnchor="middle" className="fill-muted-foreground text-[11px] tabular-nums">{format(t)}</text></g>)}
          {curves.map((c, k) => {
            const base = top + (k + 1) * rowHeight, scale = (rowHeight * (1 + overlap)) / Math.max(1e-9, peak);
            const pts = c.map((d, i) => `${(LEFT + (i / (STEPS - 1)) * plot).toFixed(1)},${(base - d * scale).toFixed(1)}`);
            const dim = lit !== null && lit !== k;
            return (
              <g key={k} onPointerEnter={() => setOn(k)} className="transition-opacity duration-200" opacity={dim ? 0.25 : 1} style={{ transform: lit === k ? "translateY(-4px)" : undefined, transition: "transform .25s cubic-bezier(.22,1,.36,1), opacity .2s" }}>
                <polygon points={`${LEFT},${base} ${pts.join(" ")} ${LEFT + plot},${base}`} className="fill-background" />
                <polygon points={`${LEFT},${base} ${pts.join(" ")} ${LEFT + plot},${base}`} className="fill-[hsl(var(--chart-1))]" fillOpacity={lit === k ? 0.45 : 0.22} />
                <polyline points={pts.join(" ")} fill="none" className="stroke-[hsl(var(--chart-1))]" strokeWidth={lit === k ? 1.75 : 1.25} />
                {lit === k && <>
                  <rect x={x(stats[k].q1)} y={base - 3} width={Math.max(1, x(stats[k].q3) - x(stats[k].q1))} height={3} rx={1.5} className="fill-foreground/60" />
                  <line x1={x(stats[k].median)} x2={x(stats[k].median)} y1={base - 10} y2={base} className="stroke-foreground" strokeWidth={2} />
                </>}
                <text x={0} y={base - 4} className={cn("text-[11px]", lit === k ? "fill-foreground font-medium" : "fill-muted-foreground")}>{data.groups[k].label}</text>
              </g>
            );
          })}
        </svg>
        <p className="mt-1 h-5 text-[12px] text-muted-foreground" aria-live="polite">
          {lit !== null ? <><span className="font-medium text-foreground">{data.groups[lit].label}</span> · median {format(stats[lit].median)} · middle half {format(stats[lit].q1)} to {format(stats[lit].q3)} · range {format(stats[lit].min)} to {format(stats[lit].max)}</> : "Point at a ridge to read it."}
        </p>
      </div>
    </ChartFrame>
  );
}
