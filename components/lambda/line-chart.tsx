"use client";

import * as React from "react";
import { AXIS, ChartFrame, ChartTooltip, SERIES, compact, plotClass, ticks, useActive, useWidth } from "@/components/lambda/chart-kit";

export interface LineChartProps {
  title: string;
  labels: string[];
  /** Up to five series. */
  series: { name: string; values: number[] }[];
  format?: (value: number) => string;
  height?: number;
  className?: string;
}

export function LineChart({ title, labels, series, format = compact, height = 220, className }: LineChartProps) {
  const [ref, width] = useWidth();
  const { active, setActive, bind } = useActive(labels.length);
  const scale = ticks(Math.max(...series.flatMap((s) => s.values)));
  const top = scale[scale.length - 1];
  const box = { left: Math.max(...scale.map((t) => format(t).length)) * 6.5 + 10, right: 8, top: 8, bottom: 24 };
  const plot = { w: width - box.left - box.right, h: height - box.top - box.bottom };
  const x = (i: number) => box.left + (labels.length > 1 ? (i / (labels.length - 1)) * plot.w : plot.w / 2);
  const y = (v: number) => box.top + plot.h - (v / top) * plot.h;
  const every = Math.ceil(labels.length / Math.max(2, Math.floor(plot.w / 56)));

  return (
    <ChartFrame
      title={title}
      className={className}
      legend={series.length > 1 ? series.map((s) => s.name) : undefined}
      table={{ head: ["", ...series.map((s) => s.name)], rows: labels.map((label, i) => [label, ...series.map((s) => format(s.values[i]))]) }}
    >
      <div
        ref={ref}
        role="group"
        aria-label={`${title}, line chart. Arrow keys read each value.`}
        className={plotClass}
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
          setActive(Math.min(labels.length - 1, Math.max(0, Math.round(((px - box.left) / plot.w) * (labels.length - 1)))));
        }}
        {...bind}
      >
        <svg aria-hidden width="100%" height={height} className="block overflow-visible">
          {scale.map((t) => (
            <g key={t}>
              <line x1={box.left} x2={width - box.right} y1={y(t)} y2={y(t)} className="stroke-border" />
              <text x={box.left - 8} y={y(t) + 4} textAnchor="end" className={AXIS}>{format(t)}</text>
            </g>
          ))}
          {labels.map((label, i) => i % every === 0 && (
            <text key={label} x={x(i)} y={height - 4} textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"} className={AXIS}>{label}</text>
          ))}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={box.top} y2={box.top + plot.h} className="stroke-muted-foreground/50" />}
          {series.map((s, n) => {
            const line = s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join("");
            const dot = active ?? s.values.length - 1;
            return (
              <g key={s.name} className={SERIES[n]}>
                {series.length === 1 && <path d={`${line}L${x(labels.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill="currentColor" opacity={0.1} />}
                <path d={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                <circle cx={x(dot)} cy={y(s.values[dot])} r={4} fill="currentColor" strokeWidth={2} className="stroke-background" />
              </g>
            );
          })}
        </svg>
        {active !== null && (
          <ChartTooltip
            x={x(active)}
            width={width}
            title={labels[active]}
            rows={series.map((s, n) => ({ label: s.name, value: format(s.values[active]), color: series.length > 1 ? SERIES[n] : undefined }))}
          />
        )}
      </div>
    </ChartFrame>
  );
}
