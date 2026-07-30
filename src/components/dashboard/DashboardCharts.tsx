import React from 'react';
import { cn, formatNumber } from '../../utils/dashboard';

type ChartSeries = {
  key: string;
  label: string;
  color: string;
};

type ChartPoint = {
  label: string;
  [key: string]: string | number;
};

function getBounds(values: number[]) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  return { max, min, range };
}

function buildPolyline(values: number[], width: number, height: number, padding = 16) {
  const { max, min, range } = getBounds(values);
  return values
    .map((value, index) => {
      const x = padding + (index * (width - padding * 2)) / Math.max(values.length - 1, 1);
      const y = height - padding - ((value - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');
}

export function Sparkline({
  values,
  color,
  className,
}: {
  values: number[];
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 120 44" className={cn('h-11 w-24', className)} aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={buildPolyline(values, 120, 44, 5)}
      />
    </svg>
  );
}

export function MultiLineChart({
  data,
  series,
  className,
}: {
  data: ChartPoint[];
  series: ChartSeries[];
  className?: string;
}) {
  const width = 760;
  const height = 280;
  const padding = { top: 20, right: 14, bottom: 30, left: 12 };
  const numericValues = data.flatMap((point) =>
    series.map((entry) => Number(point[entry.key] || 0))
  );
  const max = Math.max(...numericValues, 1);
  const min = 0;
  const range = max - min || 1;

  const pointX = (index: number) =>
    padding.left + (index * (width - padding.left - padding.right)) / Math.max(data.length - 1, 1);

  const pointY = (value: number) =>
    height - padding.bottom - ((value - min) / range) * (height - padding.top - padding.bottom);

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex flex-wrap gap-5">
        {series.map((entry) => (
          <div key={entry.key} className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.label}
          </div>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[280px] w-full"
        role="img"
        aria-label="Line chart showing dashboard analytics"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding.top + ratio * (height - padding.top - padding.bottom);
          return (
            <line
              key={ratio}
              x1={padding.left}
              x2={width - padding.right}
              y1={y}
              y2={y}
              stroke="#e4e7ec"
              strokeDasharray="4 4"
            />
          );
        })}

        {series.map((entry) => {
          const values = data.map((point) => Number(point[entry.key] || 0));
          const points = values.map((value, index) => `${pointX(index)},${pointY(value)}`).join(' ');

          return (
            <g key={entry.key}>
              <polyline
                fill="none"
                stroke={entry.color}
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={points}
              />
              {values.map((value, index) => (
                <circle
                  key={`${entry.key}-${index}`}
                  cx={pointX(index)}
                  cy={pointY(value)}
                  r="3.5"
                  fill="white"
                  stroke={entry.color}
                  strokeWidth="2"
                />
              ))}
            </g>
          );
        })}

        {data.map((point, index) => (
          <text
            key={point.label}
            x={pointX(index)}
            y={height - 6}
            textAnchor={index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}
            fontSize="12"
            fill="#667085"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function BarTrendChart({
  data,
  color = '#1677ff',
}: {
  data: Array<{ label: string; value: number }>;
  color?: string;
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-52 items-end gap-4">
        {data.map((item) => (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-3">
            <div className="flex h-full w-full items-end rounded-t-[14px] bg-slate-100 px-2">
              <div
                className="w-full rounded-t-[12px]"
                style={{
                  height: `${Math.max((item.value / max) * 100, 6)}%`,
                  backgroundColor: color,
                }}
              />
            </div>
            <span className="text-xs text-slate-500">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DonutChart({
  segments,
  centerLabel,
  centerValue,
}: {
  segments: Array<{ label: string; value: number; color: string }>;
  centerLabel: string;
  centerValue: string;
}) {
  const total = segments.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
      <div className="relative mx-auto h-56 w-56">
        <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label="Donut chart with story insights">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="#eef2f7" strokeWidth="26" />
          {segments.map((segment) => {
            const dash = (segment.value / total) * circumference;
            const result = (
              <circle
                key={segment.label}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="26"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 100 100)"
                strokeLinecap="round"
              />
            );
            offset += dash;
            return result;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-4xl font-semibold tracking-tight text-slate-950">{centerValue}</p>
          <p className="mt-1 text-sm text-slate-500">{centerLabel}</p>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {segments.map((segment) => {
          const percentage = total ? Math.round((segment.value / total) * 100) : 0;

          return (
            <div key={segment.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
                <span className="text-sm font-medium text-slate-700">{segment.label}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-950">{formatNumber(segment.value)}</p>
                <p className="text-xs text-slate-400">{percentage}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
