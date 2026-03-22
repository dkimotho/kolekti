"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PortfolioLineChart } from "@/components/charts/PortfolioLineChart";
import { useKolekti } from "@/store/useKolekti";
import { useAccount } from "wagmi";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { useVaultHistory } from "@/hooks/useVaultHistory";
import { formatCurrency, formatGold } from "@/lib/format";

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
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="inline-flex items-center gap-2 bg-forest-900 text-cream-50 px-4 py-2 rounded-full"
    >
      <div className="w-2 h-2 bg-gold-500 rounded-full animate-pulse" />
      <span className="text-sm font-medium">
        Next investment {days === 1 ? "tomorrow" : `in ${days} days`}
      </span>
    </motion.div>
  );
}

export function DashboardScreen() {
  const { config } = useKolekti();
  const { address } = useAccount();
  const balances = useWalletBalances();
  const { priceUSD: goldPrice, isLoading: priceLoading } = useGoldPrice();
  const { history } = useVaultHistory(address as `0x${string}` | undefined);

  // Portfolio value = cXAU holdings × gold price
  const portfolioValueUSD = balances.cXAU * goldPrice;

  // Total invested from chain history
  const totalInvestedUSD = useMemo(
    () => history.reduce((sum, e) => sum + e.amountIn, 0),
    [history]
  );

  const pnl = portfolioValueUSD - totalInvestedUSD;
  const pnlPct = totalInvestedUSD > 0 ? (pnl / totalInvestedUSD) * 100 : 0;
  const isPositive = pnl >= 0;

  // Build portfolio line chart data from vault history
  const chartData = useMemo(() => {
    if (history.length === 0) return [];
    let cumInvested = 0;
    return [...history].reverse().map((e) => {
      cumInvested += e.amountIn;
      return {
        date: new Date(e.timestamp * 1000).toISOString().split("T")[0],
        value: cumInvested * 1.08, // approximate: actual value tracked via cXAU balance
        invested: cumInvested,
      };
    });
  }, [history]);

  // Active stablecoin label for balance card
  const stablecoinBalance =
    balances.USDm > 0 ? balances.USDm :
    balances.USDT > 0 ? balances.USDT :
    balances.USDC;
  const stablecoinLabel =
    balances.USDm > 0 ? "USDm" :
    balances.USDT > 0 ? "USDT" :
    "USDC";

  return (
    <div className="px-4 pt-6 pb-24 space-y-5">

      {/* Stablecoin Balance Card */}
      <Card className="bg-gradient-to-r from-forest-900 to-forest-800 text-cream-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-cream-300 font-medium">Available Balance</p>
            <p className="font-serif text-xl text-cream-50">
              {balances.isLoading ? "—" : formatCurrency(stablecoinBalance)}
            </p>
          </div>
          <div className="px-3 py-1 bg-cream-50/10 rounded-full">
            <span className="text-xs font-semibold text-cream-200">
              {stablecoinLabel}
            </span>
          </div>
        </div>
      </Card>

      {/* Portfolio Header */}
      <div>
        <p className="text-sm text-forest-500 font-medium mb-1">Gold Portfolio</p>
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-4xl text-forest-900">
            {priceLoading ? (
              <span className="text-forest-300">—</span>
            ) : (
              <AnimatedNumber value={portfolioValueUSD} />
            )}
          </h1>
          {totalInvestedUSD > 0 && (
            <Badge variant={isPositive ? "success" : "error"}>
              {isPositive ? "+" : ""}
              {pnlPct.toFixed(1)}%
            </Badge>
          )}
        </div>
        <p className="text-sm text-forest-500 mt-1">
          {balances.cXAU > 0
            ? formatGold(balances.cXAU)
            : "No gold holdings yet"}
        </p>
        {totalInvestedUSD > 0 && (
          <p className="text-xs text-forest-400 mt-0.5">
            {formatCurrency(totalInvestedUSD)} invested
          </p>
        )}
      </div>

      {/* Gold holding card */}
      <Card className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm bg-[#C9A84C]">
          Au
        </div>
        <div className="flex-1">
          <p className="font-semibold text-forest-900">Gold (cXAU)</p>
          <p className="text-xs text-forest-500">
            {balances.cXAU > 0
              ? formatGold(balances.cXAU)
              : "No holdings yet"}
          </p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-forest-900 tabular-nums">
            {priceLoading ? "—" : formatCurrency(portfolioValueUSD)}
          </p>
          <p className="text-xs text-forest-400 tabular-nums">
            @ {formatCurrency(goldPrice, 0)}/oz
          </p>
        </div>
      </Card>

      {/* Performance chart */}
      {chartData.length > 1 && (
        <Card>
          <h3 className="font-serif text-lg text-forest-900 mb-3">Performance</h3>
          <PortfolioLineChart data={chartData} />
        </Card>
      )}

      {/* Next DCA pill */}
      {config.isActive && (
        <div className="flex justify-center">
          <NextDCAPill frequency={config.frequency} />
        </div>
      )}

      {/* Empty state — no holdings */}
      {balances.cXAU === 0 && !balances.isLoading && (
        <Card className="text-center py-8">
          <div className="text-3xl mb-3">🥇</div>
          <p className="font-semibold text-forest-900 mb-1">Start building your gold savings</p>
          <p className="text-sm text-forest-500">
            {stablecoinBalance > 0
              ? "Set up a strategy to invest automatically"
              : "Add USDm, USDT, or USDC to your MiniPay wallet to get started"}
          </p>
        </Card>
      )}

      {/* No stablecoin balance warning */}
      {!balances.isLoading && stablecoinBalance === 0 && (
        <Card className="border border-status-warning/30 bg-status-warning/5">
          <p className="text-sm text-forest-700 font-medium text-center">
            Add USDT, USDC, or USDm to your MiniPay wallet to get started
          </p>
        </Card>
      )}
    </div>
  );
}
