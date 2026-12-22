"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartColors } from "./colors";

const axis = { fontSize: 11, fill: "#7b8494", fontFamily: "inherit" };
const tooltipStyle = {
  contentStyle: { borderRadius: 10, border: "1px solid #e1e5ec", boxShadow: "0 8px 24px rgb(4 5 21 / 0.08)", fontSize: 12 },
  labelStyle: { fontWeight: 600, color: "#040515" },
};

/** Two-series trend (e.g. revenue solid vs expenses dashed) with a soft area under the first series. */
export function TrendChart({
  data,
  xKey,
  series,
  height = 190,
  showYAxis = false,
}: {
  data: Record<string, string | number>[];
  xKey: string;
  series: { key: string; label: string; color: string; dashed?: boolean; area?: boolean }[];
  height?: number;
  showYAxis?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: showYAxis ? -12 : 4, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.12} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.04} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={chartColors.line} vertical={false} />
        <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} interval={0} padding={{ left: 12, right: 12 }} />
        <YAxis hide={!showYAxis} tick={axis} axisLine={false} tickLine={false} width={40} />
        <Tooltip {...tooltipStyle} />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "6 4" : undefined}
            fill={s.area === false ? "transparent" : `url(#fill-${s.key})`}
            dot={false}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function SimpleLineChart({
  data,
  xKey,
  series,
  height = 200,
}: {
  data: Record<string, string | number>[];
  xKey: string;
  series: { key: string; label: string; color: string; dashed?: boolean }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={chartColors.line} vertical={false} />
        <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} interval={0} />
        <YAxis tick={axis} axisLine={false} tickLine={false} width={40} />
        <Tooltip {...tooltipStyle} />
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} strokeDasharray={s.dashed ? "6 4" : undefined} dot={false} isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarsChart({
  data,
  xKey,
  series,
  height = 200,
  stacked,
  horizontal,
  showYAxis = true,
}: {
  data: Record<string, string | number>[];
  xKey: string;
  series: { key: string; label: string; color: string }[];
  height?: number;
  stacked?: boolean;
  horizontal?: boolean;
  showYAxis?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 8, left: horizontal ? 8 : -12, bottom: 0 }} barGap={4}>
        <CartesianGrid stroke={chartColors.line} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" tick={axis} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey={xKey} tick={axis} axisLine={false} tickLine={false} width={110} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} interval={0} />
            <YAxis hide={!showYAxis} tick={axis} axisLine={false} tickLine={false} width={40} />
          </>
        )}
        <Tooltip {...tooltipStyle} cursor={{ fill: "#f8f9fb" }} />
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            fill={s.color}
            stackId={stacked ? "a" : undefined}
            radius={stacked && i < series.length - 1 ? 0 : horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            maxBarSize={horizontal ? 18 : 22}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
  size = 150,
  thickness = 24,
  center,
}: {
  data: { name: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  center?: React.ReactNode;
}) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={size / 2 - thickness} outerRadius={size / 2} paddingAngle={1.5} stroke="none" startAngle={90} endAngle={-270} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      {center && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}
