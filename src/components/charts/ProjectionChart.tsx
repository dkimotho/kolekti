"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/mockData";

interface ProjectionChartProps {
  data: { month: string; projected: number; invested: number }[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-forest-900 text-cream-50 px-3 py-2 rounded-xl text-sm shadow-elevated">
      <p className="text-cream-300 text-xs">{label}</p>
      <p className="font-semibold text-gold-400">
        Projected: {formatCurrency(payload[0]?.value)}
      </p>
      <p className="text-cream-200 text-xs">
        Invested: {formatCurrency(payload[1]?.value)}
      </p>
    </div>
  );
}

export function ProjectionChart({ data }: ProjectionChartProps) {
  return (
    <div className="h-[160px] -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="projGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C9A84C" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#C9A84C" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EE" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10, fill: "#78C297" }}
            tickLine={false}
            axisLine={false}
            interval={2}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="projected"
            stroke="#C9A84C"
            strokeWidth={2}
            fill="url(#projGradient)"
            animationDuration={2000}
          />
          <Area
            type="monotone"
            dataKey="invested"
            stroke="#9FD4B5"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            fill="none"
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
