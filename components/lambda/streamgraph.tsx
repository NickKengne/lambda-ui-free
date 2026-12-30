"use client";

import * as React from "react";
import { ChartFrame, ChartTooltip, SERIES, plotClass, useWidth } from "@/components/lambda/chart-kit";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface StreamSeries { name: string; values: number[] }

export interface StreamgraphProps {
  title: string;
  /** One label per value, such as a week. */
  labels: string[];
  /** Five at most, one color each. */
  series: StreamSeries[];
  /** Slices from the end, such as { value: "3m", label: "3M", last: 13 }. */
  ranges?: { value: string; label: string; last: number }[];
  /** Labels under the axis, as indexes of labels. Every eighth by default. */
  axisEvery?: number;
  unit?: string;
  height?: number;
  className?: string;
}

const POINTS = 64;

/** Resamples a series to a fixed number of points, so any two ranges can morph. */
const resample = (v: number[]) => Array.from({ length: POINTS }, (_, i) => { const t = (i / (POINTS - 1)) * (v.length - 1), a = Math.floor(t), b = Math.min(v.length - 1, a + 1); return v[a] + (v[b] - v[a]) * (t - a); });

/** Stacks around a wiggle baseline, so the streams stay as flat as they can. */
function stack(series: number[][]) {
  const n = series[0]?.length ?? 0, base: number[] = [];
  for (let i = 0; i < n; i++) {
    const total = series.reduce((s, v) => s + v[i], 0);
    let g = 0;
    series.forEach((v, k) => { const below = series.slice(0, k).reduce((s, u) => s + u[i], 0); g += (2 * below + v[i]) * v[i]; });
    base.push(total ? -g / (2 * total) : 0);
  }
  // Centred version of the wiggle offset, which reads better on short ranges
  const centre = Array.from({ length: n }, (_, i) => -series.reduce((s, v) => s + v[i], 0) / 2);
  return series.map((_, k) => Array.from({ length: n }, (_, i) => { const y0 = (base[i] + centre[i]) / 2 + series.slice(0, k).reduce((s, v) => s + v[i], 0); return [y0, y0 + series[k][i]] as const; }));
}

const smooth = (pts: [number, number][]) => pts.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [px, py] = pts[i - 1], m = (px + x) / 2;
  return `${d}C${m} ${py} ${m} ${y} ${x} ${y}`;
}, "");

/** Layered streams on a wiggle baseline that morph between ranges. Pick a layer to isolate it and read it week by week. */
export function Streamgraph({ title, labels, series, ranges, axisEvery, unit = "", height = 260, className }: StreamgraphProps) {
  const [ref, width] = useWidth(640);
  const [range, setRange] = React.useState(ranges?.[ranges.length - 1]?.value);
  const [only, setOnly] = React.useState<number | null>(null);
  const [at, setAt] = React.useState<number | null>(null);
  const last = ranges?.find((r) => r.value === range)?.last ?? labels.length;
  const from = labels.length - last;
  const cut = series.map((s) => s.values.slice(from));
  const shownLabels = labels.slice(from);
  const target = React.useMemo(() => cut.map((v, k) => resample(only === null || only === k ? v : v.map(() => 0))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, from, only]);
  const [values, setValues] = React.useState(target);
  const now = React.useRef(values); now.current = values;
  React.useEffect(() => {
    const a = now.current, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { setValues(target); return; }
    let frame = 0; const t0 = performance.now();
    const step = (t: number) => { const p = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - p, 3); setValues(target.map((v, k) => v.map((y, i) => (a[k]?.[i] ?? y) + (y - (a[k]?.[i] ?? y)) * e))); if (p < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const layers = stack(values);
  const lo = Math.min(...layers.flatMap((l) => l.map((p) => p[0]))), hi = Math.max(...layers.flatMap((l) => l.map((p) => p[1])));
  const sx = (i: number) => (i / (POINTS - 1)) * width, sy = (v: number) => 8 + ((v - lo) / Math.max(1, hi - lo)) * (height - 16);
  const paths = layers.map((l) => { const top = l.map((p, i) => [sx(i), sy(p[1])] as [number, number]), bottom = l.map((p, i) => [sx(i), sy(p[0])] as [number, number]).reverse(); return `${smooth(top)}L${bottom[0][0]} ${bottom[0][1]}${smooth(bottom).slice(1).replace(/^[^C]*/, "")}Z`; });
  const every = axisEvery ?? Math.max(1, Math.round(shownLabels.length / 6));
  const total = cut.reduce((s, v) => s + v.reduce((a, b) => a + b, 0), 0);

  return (
    <ChartFrame title={title} legend={undefined} className={className}
      table={{ head: ["Period", ...series.map((s) => s.name)], rows: shownLabels.map((l, i) => [l, ...cut.map((v) => v[i])]) }}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground"><span className="font-medium tabular-nums text-foreground">{total.toLocaleString("en-US")}</span> {unit}</p>
        {ranges && <SegmentedControl aria-label="Range" value={range} onValueChange={setRange} options={ranges.map((r) => ({ value: r.value, label: r.label }))} />}
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {series.map((s, k) => (
          <button key={s.name} type="button" aria-pressed={only === k} onClick={() => setOnly(only === k ? null : k)}
            className={cn("inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40", only === k ? "border-foreground/40 text-foreground" : "border-border text-muted-foreground hover:text-foreground", only !== null && only !== k && "opacity-50")}>
            <span aria-hidden className={cn("size-2 rounded-full bg-current", SERIES[k % SERIES.length])} />{s.name}
          </button>
        ))}
      </div>
      <div ref={ref} className={plotClass} tabIndex={0} aria-label={`${title}. Use the arrow keys to read each period.`}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.round(((e.clientX - b.left) / b.width) * (shownLabels.length - 1))); }}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); setAt((v) => Math.max(0, Math.min(shownLabels.length - 1, (v ?? shownLabels.length - 1) + by))); } }}>
        <svg aria-hidden width={width} height={height} className="block overflow-visible">
          {paths.map((d, k) => <path key={k} d={d} className={cn("fill-current transition-opacity duration-200", SERIES[k % SERIES.length])} fillOpacity={only === null ? 0.78 : only === k ? 0.9 : 0} />)}
          {at !== null && <line x1={(at / Math.max(1, shownLabels.length - 1)) * width} x2={(at / Math.max(1, shownLabels.length - 1)) * width} y1={0} y2={height} className="stroke-foreground/40" strokeDasharray="3 3" />}
        </svg>
        {at !== null && (
          <ChartTooltip x={(at / Math.max(1, shownLabels.length - 1)) * width} y={8} width={width} title={shownLabels[at]}
            rows={series.map((s, k) => ({ s, k })).filter(({ k }) => only === null || only === k).map(({ s, k }) => ({ label: s.name, value: `${cut[k][at].toLocaleString("en-US")}`, color: SERIES[k % SERIES.length] }))} />
        )}
        <div className="relative mt-2 h-4 text-[11px] tabular-nums text-muted-foreground">
          {shownLabels.map((l, i) => (i % every === 0 ? <span key={i} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: (i / Math.max(1, shownLabels.length - 1)) * width }}>{l}</span> : null))}
        </div>
      </div>
    </ChartFrame>
  );
}
