"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatCurrency } from "@/lib/format";

interface PortfolioHistory {
  date: string;
  value: number;
  invested: number;
}

interface PortfolioLineChartProps {
  data: PortfolioHistory[];
}

type TimeRange = "1W" | "1M" | "3M" | "ALL";

function filterByRange(data: PortfolioHistory[], range: TimeRange): PortfolioHistory[] {
  if (range === "ALL") return data;
  const now = new Date();
  const days = { "1W": 7, "1M": 30, "3M": 90 }[range];
  const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return data.filter((d) => new Date(d.date) >= cutoff);
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-forest-900 text-cream-50 px-3 py-2 rounded-xl text-sm shadow-elevated">
      <p className="font-semibold">{formatCurrency(payload[0]?.value)}</p>
      <p className="text-cream-300 text-xs">
        Invested: {formatCurrency(payload[1]?.value || 0)}
      </p>
    </div>
  );
}

export function PortfolioLineChart({ data }: PortfolioLineChartProps) {
  const [range, setRange] = useState<TimeRange>("ALL");
  const filtered = filterByRange(data, range);

  const ranges: TimeRange[] = ["1W", "1M", "3M", "ALL"];

  return (
    <div>
      {/* Range selector */}
      <div className="flex gap-1 mb-4">
        {ranges.map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
              range === r
                ? "bg-forest-900 text-cream-50"
                : "bg-cream-300 text-forest-600 hover:bg-cream-400"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[180px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filtered}>
            <defs>
              <linearGradient id="valueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D3D2B" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#0D3D2B" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EE" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#78C297" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(d) =>
                new Date(d).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }
              interval="preserveStartEnd"
            />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#0D3D2B"
              strokeWidth={2}
              fill="url(#valueGradient)"
              animationDuration={1500}
            />
            <Area
              type="monotone"
              dataKey="invested"
              stroke="#C9A84C"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="none"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
