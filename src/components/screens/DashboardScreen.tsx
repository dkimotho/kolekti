"use client";

import React, { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DonutChart } from "@/components/charts/DonutChart";
import { PortfolioLineChart } from "@/components/charts/PortfolioLineChart";
import { useKolekti } from "@/store/useKolekti";
import {
  formatCurrency,
  assetLabel,
  assetColor,
  get24hChange,
  generateMockTransactions,
  calculateHoldings,
  generatePortfolioHistory,
  getAssetPriceHistories,
  getCurrentPrices,
} from "@/lib/mockData";

function AnimatedNumber({ value, prefix = "$" }: { value: number; prefix?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="tabular-nums"
    >
      {prefix}
      {value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </motion.span>
  );
}

function NextDCAPill({ frequency }: { frequency: string }) {
  const daysMap: Record<string, number> = { daily: 1, weekly: 7, monthly: 30 };
  const days = daysMap[frequency] || 7;
  const label =
    days === 1
      ? "Tomorrow"
      : `in ${days} days`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center gap-2 bg-forest-900 text-cream-50 px-4 py-2 rounded-full"
    >
      <div className="w-2 h-2 bg-gold-500 rounded-full animate-pulse" />
      <span className="text-sm font-medium">Next investment {label}</span>
    </motion.div>
  );
}

export function DashboardScreen() {
  const {
    config,
    holdings,
    prices,
    portfolioHistory,
    stableBalance,
    setHoldings,
    setTransactions,
    setPortfolioHistory,
    setPrices,
  } = useKolekti();

  // Initialize mock data on first load
  useEffect(() => {
    if (portfolioHistory.length === 0) {
      const txs = generateMockTransactions(config.amount, config.allocation);
      const h = calculateHoldings(txs);
      const history = generatePortfolioHistory(txs, getAssetPriceHistories());
      const p = getCurrentPrices();

      setTransactions(txs);
      setHoldings(h);
      setPortfolioHistory(history);
      setPrices(p);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const totalValue = useMemo(() => {
    return holdings.reduce((sum, h) => {
      const price =
        h.asset === "gold" ? prices.gold : h.asset === "btc" ? prices.btc : prices.eth;
      return sum + h.amount * price;
    }, 0);
  }, [holdings, prices]);

  const totalInvested = useMemo(() => {
    return holdings.reduce((sum, h) => sum + h.costBasis, 0);
  }, [holdings]);

  const pnl = totalValue - totalInvested;
  const pnlPct = totalInvested > 0 ? (pnl / totalInvested) * 100 : 0;
  const isPositive = pnl >= 0;

  const donutSegments = holdings.map((h) => ({
    label: assetLabel(h.asset),
    value:
      h.amount *
      (h.asset === "gold" ? prices.gold : h.asset === "btc" ? prices.btc : prices.eth),
    color: assetColor(h.asset),
  }));

  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      {/* USD Balance Card */}
      <Card className="bg-gradient-to-r from-forest-900 to-forest-800 text-cream-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-cream-300 font-medium">USD Balance</p>
            <p className="font-serif text-xl text-cream-50">
              {formatCurrency(stableBalance)}
            </p>
          </div>
          <div className="px-3 py-1 bg-cream-50/10 rounded-full">
            <span className="text-xs font-semibold text-cream-200">{config.stablecoin}</span>
          </div>
        </div>
      </Card>

      {/* Portfolio Header */}
      <div>
        <p className="text-sm text-forest-500 font-medium mb-1">Your Portfolio</p>
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-4xl text-forest-900">
            <AnimatedNumber value={totalValue} />
          </h1>
          <Badge variant={isPositive ? "success" : "error"}>
            {isPositive ? "+" : ""}
            {pnlPct.toFixed(1)}%
          </Badge>
        </div>
        <p className="text-sm text-forest-500 mt-1">
          {formatCurrency(totalInvested)} invested
        </p>
      </div>

      {/* Donut Chart */}
      <Card variant="elevated" padding="lg" className="flex flex-col items-center">
        <DonutChart segments={donutSegments} size={180} strokeWidth={22}>
          <div className="text-center">
            <p className="font-serif text-xl text-forest-900">
              <AnimatedNumber value={totalValue} />
            </p>
            <p className="text-xs text-forest-500">Total Value</p>
          </div>
        </DonutChart>

        {/* Legend */}
        <div className="flex gap-6 mt-4">
          {donutSegments.map((seg) => (
            <div key={seg.label} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-xs text-forest-600">{seg.label.split(" ")[0]}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Portfolio Chart */}
      <Card>
        <h3 className="font-serif text-lg text-forest-900 mb-3">Performance</h3>
        <PortfolioLineChart data={portfolioHistory} />
      </Card>

      {/* Next DCA pill */}
      {config.isActive && (
        <div className="flex justify-center">
          <NextDCAPill frequency={config.frequency} />
        </div>
      )}

      {/* Asset Cards */}
      <div className="space-y-3">
        <h3 className="font-serif text-lg text-forest-900">Your Assets</h3>
        {(["gold", "btc", "eth"] as const).map((asset) => {
          const holding = holdings.find((h) => h.asset === asset);
          const price =
            asset === "gold" ? prices.gold : asset === "btc" ? prices.btc : prices.eth;
          const change = get24hChange(asset);
          const value = (holding?.amount ?? 0) * price;
          const isLocked = asset !== "gold" && !holding;

          return (
            <Card
              key={asset}
              className={`flex items-center gap-4 ${isLocked ? "opacity-60" : ""}`}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: assetColor(asset) }}
              >
                {asset === "gold" ? "Au" : asset === "btc" ? "B" : "E"}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-forest-900">
                  {assetLabel(asset)}
                </p>
                <p className="text-xs text-forest-500">
                  {holding
                    ? `${holding.amount.toFixed(asset === "gold" ? 4 : 6)} units`
                    : "Coming Soon"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-forest-900 tabular-nums">
                  {formatCurrency(value)}
                </p>
                <Badge variant={change >= 0 ? "success" : "error"} size="sm">
                  {change >= 0 ? "+" : ""}
                  {change.toFixed(2)}%
                </Badge>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
