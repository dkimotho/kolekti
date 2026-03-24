"use client";

import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { ASSETS, ASSET_KEYS, rebalance, type AssetKey, type Allocations } from "@/lib/assets";
import { kilnGetApy } from "@/lib/kiln";
import { formatCurrency } from "@/lib/format";
import type { Frequency } from "@/store/useKolekti";

export interface AllocationEditorProps {
  allocations: Allocations;
  onChange: (updated: Allocations) => void;
  investAmount: number;
  frequency: Frequency;
}

const FREQ_LABEL: Record<Frequency, string> = {
  daily:   "day",
  weekly:  "week",
  monthly: "month",
};

/** Donut centre custom label — renders inside the hole */
function DonutCentre({ amount, frequency }: { amount: number; frequency: Frequency }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none"
    >
      <span className="font-serif text-2xl text-forest-900 tabular-nums leading-none">
        {formatCurrency(amount, 0)}
      </span>
      <span className="text-xs text-forest-500 mt-0.5">
        per {FREQ_LABEL[frequency]}
      </span>
    </div>
  );
}

/** Custom tooltip for pie slices */
function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-forest-900 text-cream-50 px-3 py-1.5 rounded-xl text-xs shadow-elevated">
      <span className="font-semibold">{item.name}</span>
      <span className="ml-2">{item.value}%</span>
    </div>
  );
}

export function AllocationEditor({
  allocations,
  onChange,
  investAmount,
  frequency,
}: AllocationEditorProps) {
  const [kilnApy, setKilnApy] = useState<number | null>(null);

  // Fetch Kiln APY once on mount
  useEffect(() => {
    kilnGetApy().then(setKilnApy).catch(() => setKilnApy(3.5));
  }, []);

  // Build pie data from current allocations
  const pieData = ASSET_KEYS.map((key) => ({
    name:  ASSETS[key].label,
    value: allocations[ASSETS[key].key as keyof Allocations],
    color: ASSETS[key].color,
    key,
  })).filter((d) => d.value > 0);

  // Handle slider change for one asset
  const handleSliderChange = (changedKey: AssetKey, newValue: number) => {
    onChange(rebalance(allocations, changedKey, newValue));
  };

  const total = ASSET_KEYS.reduce(
    (s, k) => s + allocations[ASSETS[k].key as keyof Allocations],
    0
  );

  return (
    <div className="space-y-5">
      {/* ── Donut chart ────────────────────────────────────────────────────── */}
      <div className="relative flex items-center justify-center">
        <div className="w-[200px] h-[200px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                animationBegin={0}
                animationDuration={400}
                isAnimationActive={true}
              >
                {pieData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Centre label overlay */}
          <DonutCentre amount={investAmount} frequency={frequency} />
        </div>
      </div>

      {/* Legend dots */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {ASSET_KEYS.map((key) => {
          const asset = ASSETS[key];
          const pct = allocations[asset.key as keyof Allocations];
          if (pct === 0) return null;
          return (
            <div key={key} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: asset.color }}
              />
              <span className="text-xs text-forest-600">{asset.label}</span>
            </div>
          );
        })}
      </div>

      {/* ── Slider rows ────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {ASSET_KEYS.map((key) => {
          const asset     = ASSETS[key];
          const field     = asset.key as keyof Allocations;
          const pct       = allocations[field];
          const dollarAmt = investAmount * (pct / 100);

          return (
            <div key={key} className="space-y-1.5">
              {/* Row header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: asset.color }}
                  >
                    {asset.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-forest-900 leading-tight">
                      {asset.label}
                    </p>
                    <p className="text-xs text-forest-400 leading-tight truncate">
                      {asset.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Kiln APY badge — only on USD row */}
                  {key === "USD" && kilnApy !== null && pct > 0 && (
                    <span className="text-xs font-semibold text-[#26A17B] bg-[#26A17B]/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                      ~{kilnApy.toFixed(1)}% APY
                    </span>
                  )}
                  <div className="text-right">
                    <span className="text-sm font-bold text-forest-900 tabular-nums">
                      {pct}%
                    </span>
                    <p className="text-xs text-forest-400 tabular-nums">
                      {formatCurrency(dollarAmt, 2)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Slider */}
              <div className="relative">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={pct}
                  onChange={(e) => handleSliderChange(key, parseInt(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${asset.color} ${pct}%, #E8F5EE ${pct}%)`,
                  }}
                  aria-label={`${asset.label} allocation`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Total line */}
      <div className="flex justify-between items-center pt-2 border-t border-cream-300">
        <span className="text-sm text-forest-500">Total</span>
        <div className="flex items-center gap-3">
          {total !== 100 && (
            <span className="text-xs text-status-error font-medium">{total}% — must be 100</span>
          )}
          <span className="text-sm font-bold text-forest-900 tabular-nums">
            {formatCurrency(investAmount, 2)}
          </span>
        </div>
      </div>
    </div>
  );
}
