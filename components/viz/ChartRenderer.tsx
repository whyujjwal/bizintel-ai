'use client';

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { ChartData } from '@/lib/types';

const DEFAULT_COLORS = ['#00d4ff', '#3b82f6', '#34d399', '#f87171', '#a78bfa', '#fbbf24'];

interface Props {
  data: ChartData;
}

/* ── Custom tooltip ─────────────────────────────────────────────── */

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'rgba(8,16,32,0.9)',
        border: '1px solid rgba(0,212,255,0.15)',
        borderRadius: 12,
        backdropFilter: 'blur(12px)',
        padding: '10px 14px',
      }}
    >
      <p
        style={{
          color: 'var(--text-primary)',
          fontSize: 11,
          fontFamily: 'var(--font-jetbrains)',
          marginBottom: 4,
          fontWeight: 600,
        }}
      >
        {label}
      </p>
      {payload.map((entry: any, i: number) => (
        <p
          key={i}
          style={{
            color: entry.color ?? 'var(--text-secondary)',
            fontSize: 11,
            fontFamily: 'var(--font-jetbrains)',
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
        </p>
      ))}
    </div>
  );
}

/* ── Axis defaults ──────────────────────────────────────────────── */

const axisTickStyle = {
  fill: '#4a5568',
  fontSize: 11,
  fontFamily: 'var(--font-jetbrains)',
};

const gridProps = {
  strokeDasharray: '3 3',
  stroke: 'rgba(0,212,255,0.06)',
};

/* ── Component ──────────────────────────────────────────────────── */

export default function ChartRenderer({ data }: Props) {
  const colors = useMemo(
    () =>
      data.series.map((s, i) => s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]),
    [data.series],
  );

  const showLegend = data.config?.showLegend ?? false;
  const showGrid = data.config?.showGrid ?? true;

  if (!data.data?.length) {
    return (
      <div className="flex items-center justify-center h-[300px] text-[var(--text-muted)] text-xs" style={{ fontFamily: 'var(--font-jetbrains)' }}>
        No chart data available
      </div>
    );
  }

  /* ── Bar chart ────────────────────────────────────────────────── */
  if (data.chartType === 'bar') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data.data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          {showGrid && <CartesianGrid {...gridProps} />}
          <XAxis dataKey={data.xKey} tick={axisTickStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,212,255,0.04)' }} />
          {showLegend && <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-jetbrains)' }} />}
          {data.series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              fill={colors[i]}
              radius={[4, 4, 0, 0]}
              stackId={data.config?.stacked ? 'stack' : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  /* ── Line chart ───────────────────────────────────────────────── */
  if (data.chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data.data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          {showGrid && <CartesianGrid {...gridProps} />}
          <XAxis dataKey={data.xKey} tick={axisTickStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-jetbrains)' }} />}
          {data.series.map((s, i) => (
            <Line
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stroke={colors[i]}
              type="monotone"
              strokeWidth={2}
              dot={{ r: 3, fill: colors[i], strokeWidth: 0 }}
              activeDot={{ r: 5, fill: colors[i], strokeWidth: 2, stroke: '#0a1628' }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  /* ── Pie chart ────────────────────────────────────────────────── */
  if (data.chartType === 'pie') {
    const seriesKey = data.series[0]?.key;
    if (!seriesKey) return null;

    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-jetbrains)' }} />}
          <Pie
            data={data.data}
            dataKey={seriesKey}
            nameKey={data.xKey}
            cx="50%"
            cy="50%"
            outerRadius={110}
            innerRadius={50}
            paddingAngle={2}
            label={({ name, percent }: any) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
            labelLine={{ stroke: 'rgba(0,212,255,0.2)' }}
            style={{ fontSize: 10, fontFamily: 'var(--font-jetbrains)', fill: '#94a3b8' }}
          >
            {data.data.map((_, i) => (
              <Cell key={i} fill={DEFAULT_COLORS[i % DEFAULT_COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    );
  }

  /* ── Radar chart ──────────────────────────────────────────────── */
  if (data.chartType === 'radar') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data.data} cx="50%" cy="50%" outerRadius="75%">
          <PolarGrid stroke="rgba(0,212,255,0.1)" />
          <PolarAngleAxis dataKey={data.xKey} tick={axisTickStyle} />
          <PolarRadiusAxis tick={axisTickStyle} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-jetbrains)' }} />}
          {data.series.map((s, i) => (
            <Radar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stroke={colors[i]}
              fill={colors[i]}
              fillOpacity={0.15}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <div className="flex items-center justify-center h-[300px] text-[var(--text-muted)] text-xs" style={{ fontFamily: 'var(--font-jetbrains)' }}>
      Unsupported chart type: {data.chartType}
    </div>
  );
}
