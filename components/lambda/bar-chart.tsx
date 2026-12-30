"use client";

import * as React from "react";
import { AXIS, ChartFrame, ChartTooltip, SERIES, compact, plotClass, ticks, useActive, useWidth } from "@/components/lambda/chart-kit";

export interface BarChartProps {
  title: string;
  /** One name per value. Several series are stacked. */
  series: string[];
  data: { label: string; values: number[] }[];
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

/** Rounded at the top, square on the baseline. */
const column = (x: number, y: number, w: number, h: number, round: boolean) => {
  const r = round ? Math.min(4, h, w / 2) : 0;
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function BarChart({ title, series, data, format = compact, height = 220, className }: BarChartProps) {
  const [ref, width] = useWidth();
  const { active, setActive, bind } = useActive(data.length);
  const scale = ticks(Math.max(...data.map((d) => sum(d.values))));
  const top = scale[scale.length - 1];
  const box = { left: Math.max(...scale.map((t) => format(t).length)) * 6.5 + 10, top: 8, bottom: 24 };
  const plot = { w: width - box.left, h: height - box.top - box.bottom };
  const band = plot.w / data.length;
  const bar = Math.min(24, band * 0.6);
  const every = Math.ceil(data.length / Math.max(1, Math.floor(plot.w / 44)));
  const y = (v: number) => box.top + plot.h - (v / top) * plot.h;
  const stacked = series.length > 1;

  return (
    <ChartFrame
      title={title}
      className={className}
      legend={stacked ? series : undefined}
      table={{
        head: ["", ...series, ...(stacked ? ["Total"] : [])],
        rows: data.map((d) => [d.label, ...d.values.map(format), ...(stacked ? [format(sum(d.values))] : [])]),
      }}
    >
      <div ref={ref} role="group" aria-label={`${title}, bar chart. Arrow keys read each value.`} className={plotClass} {...bind}>
        <svg aria-hidden width="100%" height={height} className="block overflow-visible">
          {scale.map((t) => (
            <g key={t}>
              <line x1={box.left} x2={width} y1={y(t)} y2={y(t)} className="stroke-border" />
              <text x={box.left - 8} y={y(t) + 4} textAnchor="end" className={AXIS}>{format(t)}</text>
            </g>
          ))}
          {data.map((d, i) => {
            const left = box.left + band * i + (band - bar) / 2;
            let base = 0;
            return (
              <g key={d.label} onPointerEnter={() => setActive(i)} opacity={active === null || active === i ? 1 : 0.4} className="transition-opacity duration-150">
                <rect x={box.left + band * i} y={box.top} width={band} height={plot.h + box.bottom} fill="transparent" />
                {d.values.map((v, n) => {
                  const from = base;
                  base += v;
                  const gap = n > 0 ? 2 : 0;
                  const h = (v / top) * plot.h - gap;
                  return h > 0 && <path key={series[n]} d={column(left, y(from + v), bar, h, n === d.values.length - 1)} fill="currentColor" className={SERIES[n]} />;
                })}
                {i % every === 0 && <text x={left + bar / 2} y={height - 4} textAnchor="middle" className={AXIS}>{d.label}</text>}
              </g>
            );
          })}
        </svg>
        {active !== null && (
          <ChartTooltip
            x={box.left + band * (active + 0.5) + (band * (active + 0.5) > width / 2 ? -bar / 2 : bar / 2)}
            width={width}
            title={data[active].label}
            rows={[
              ...series.map((name, n) => ({ label: name, value: format(data[active].values[n]), color: stacked ? SERIES[n] : undefined })),
              ...(stacked ? [{ label: "Total", value: format(sum(data[active].values)) }] : []),
            ]}
          />
        )}
      </div>
    </ChartFrame>
  );
}
