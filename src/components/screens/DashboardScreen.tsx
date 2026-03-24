"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PortfolioLineChart } from "@/components/charts/PortfolioLineChart";
import { useKolekti } from "@/store/useKolekti";
import { useAccount } from "wagmi";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { useLivePrices } from "@/hooks/useLivePrices";
import { useVaultHistory } from "@/hooks/useVaultHistory";
import { kilnGetApy, kilnGetPosition, type KilnPosition } from "@/lib/kiln";
import { formatCurrency, formatGold } from "@/lib/format";

// ── Kiln position hook ────────────────────────────────────────────────────────
function useKilnPosition(address: string | undefined) {
  const [position, setPosition] = useState<KilnPosition>({
    principal: 0, yield: 0, totalValue: 0, apy: 3.5,
  });
  const [apy, setApy] = useState(3.5);

  useEffect(() => {
    kilnGetApy().then(setApy).catch(() => {});
    if (address) {
      kilnGetPosition(address).then(setPosition).catch(() => {});
    }
  }, [address]);

  return { position, apy };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function AnimatedNumber({ value }: { value: number }) {
  return (
    <motion.span
      key={Math.round(value)}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="tabular-nums"
    >
      {value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </motion.span>
  );
}

function Change24h({ pct }: { pct: number }) {
  if (pct === 0) return null;
  const positive = pct >= 0;
  return (
    <span className={`text-xs font-medium ${positive ? "text-status-success" : "text-status-error"}`}>
      {positive ? "+" : ""}{pct.toFixed(2)}%
    </span>
  );
}

function NextDCAPill({ frequency }: { frequency: string }) {
  const daysMap: Record<string, number> = { daily: 1, weekly: 7, monthly: 30 };
  const days = daysMap[frequency] ?? 7;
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

// ── Asset cards ───────────────────────────────────────────────────────────────

interface AssetCardProps {
  icon: string;
  label: string;
  color: string;
  balance: string;
  valueUSD: number;
  change24h?: number;
  extra?: React.ReactNode;
  isLoading?: boolean;
}

function AssetCard({ icon, label, color, balance, valueUSD, change24h, extra, isLoading }: AssetCardProps) {
  return (
    <Card className="flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center gap-2">
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
          style={{ backgroundColor: color }}
        >
          {icon}
        </span>
        <span className="text-sm font-semibold text-forest-900 truncate">{label}</span>
      </div>
      <div>
        <p className="text-xs text-forest-500 truncate">{isLoading ? "—" : balance}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <p className="font-semibold text-forest-900 tabular-nums text-sm">
            {isLoading ? "—" : formatCurrency(valueUSD)}
          </p>
          {!isLoading && change24h !== undefined && <Change24h pct={change24h} />}
        </div>
      </div>
      {extra}
    </Card>
  );
}

// ── Holdings donut (actual balances, not target) ──────────────────────────────

interface HoldingsDonutProps {
  goldUSD: number;
  btcUSD: number;
  ethUSD: number;
  usdSavingsUSD: number;
  totalUSD: number;
}

const SEGMENT_COLORS = {
  gold:    "#C9A84C",
  btc:     "#F7931A",
  eth:     "#627EEA",
  savings: "#26A17B",
};

function HoldingsDonut({ goldUSD, btcUSD, ethUSD, usdSavingsUSD, totalUSD }: HoldingsDonutProps) {
  const segments = [
    { name: "Gold",        value: goldUSD,       color: SEGMENT_COLORS.gold    },
    { name: "Bitcoin",     value: btcUSD,        color: SEGMENT_COLORS.btc     },
    { name: "Ethereum",    value: ethUSD,        color: SEGMENT_COLORS.eth     },
    { name: "USD Savings", value: usdSavingsUSD, color: SEGMENT_COLORS.savings },
  ].filter((s) => s.value > 0);

  if (segments.length === 0) return null;

  // Fallback single segment if only one asset
  const data = segments.length === 1
    ? [segments[0], { name: "", value: 0.001, color: "#E8F5EE" }]
    : segments;

  return (
    <div className="relative w-[180px] h-[180px] mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={82}
            paddingAngle={2}
            dataKey="value"
            animationBegin={0}
            animationDuration={400}
            isAnimationActive={true}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {/* Centre total */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
        <span className="text-xs text-forest-500">Portfolio</span>
        <span className="font-serif text-xl text-forest-900 tabular-nums leading-tight">
          ${totalUSD.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
        </span>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function DashboardScreen() {
  const { config } = useKolekti();
  const { address } = useAccount();
  const balances   = useWalletBalances();
  const prices     = useLivePrices();
  const { history } = useVaultHistory(address as `0x${string}` | undefined);
  const { position: kilnPos, apy: kilnApy } = useKilnPosition(address);

  // ── USD values per asset ──────────────────────────────────────────────────
  const goldUSD      = balances.cXAU * prices.gold;
  const usdSavingsUSD = kilnPos.totalValue;
  // BTC/ETH: placeholder — wallet balances for bridged tokens not yet configured
  const btcUSD = 0;
  const ethUSD = 0;

  const totalPortfolioUSD = goldUSD + btcUSD + ethUSD + usdSavingsUSD;

  // ── P&L from on-chain DCA history ────────────────────────────────────────
  const totalInvestedUSD = useMemo(
    () => history.reduce((sum, e) => sum + e.amountIn, 0),
    [history]
  );
  const pnl      = totalPortfolioUSD - totalInvestedUSD;
  const pnlPct   = totalInvestedUSD > 0 ? (pnl / totalInvestedUSD) * 100 : 0;
  const isPositive = pnl >= 0;

  // ── Chart data ────────────────────────────────────────────────────────────
  const chartData = useMemo(() => {
    if (history.length === 0) return [];
    let cumInvested = 0;
    return [...history].reverse().map((e) => {
      cumInvested += e.amountIn;
      return {
        date:     new Date(e.timestamp * 1000).toISOString().split("T")[0],
        value:    cumInvested * 1.08,
        invested: cumInvested,
      };
    });
  }, [history]);

  // ── Available stablecoin (input balance) ──────────────────────────────────
  const stablecoinBalance =
    balances.USDm > 0 ? balances.USDm :
    balances.USDT > 0 ? balances.USDT :
    balances.USDC;
  const stablecoinLabel =
    balances.USDm > 0 ? "USDm" :
    balances.USDT > 0 ? "USDT" : "USDC";

  const hasHoldings = goldUSD > 0 || usdSavingsUSD > 0;

  return (
    <div className="px-4 pt-6 pb-24 space-y-5">

      {/* Available balance */}
      <Card className="bg-gradient-to-r from-forest-900 to-forest-800 text-cream-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-cream-300 font-medium">Available Balance</p>
            <p className="font-serif text-xl text-cream-50">
              {balances.isLoading ? "—" : formatCurrency(stablecoinBalance)}
            </p>
          </div>
          <div className="px-3 py-1 bg-cream-50/10 rounded-full">
            <span className="text-xs font-semibold text-cream-200">{stablecoinLabel}</span>
          </div>
        </div>
      </Card>

      {/* Portfolio header */}
      <div>
        <p className="text-sm text-forest-500 font-medium mb-1">Total Portfolio</p>
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-4xl text-forest-900">
            {prices.isLoading ? (
              <span className="text-forest-300">—</span>
            ) : (
              <>$<AnimatedNumber value={totalPortfolioUSD} /></>
            )}
          </h1>
          {totalInvestedUSD > 0 && (
            <Badge variant={isPositive ? "success" : "error"}>
              {isPositive ? "+" : ""}{pnlPct.toFixed(1)}%
            </Badge>
          )}
        </div>
        {totalInvestedUSD > 0 && (
          <p className="text-xs text-forest-400 mt-0.5">
            {formatCurrency(totalInvestedUSD)} invested
          </p>
        )}
      </div>

      {/* Holdings donut */}
      {hasHoldings && !prices.isLoading && (
        <Card>
          <HoldingsDonut
            goldUSD={goldUSD}
            btcUSD={btcUSD}
            ethUSD={ethUSD}
            usdSavingsUSD={usdSavingsUSD}
            totalUSD={totalPortfolioUSD}
          />
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-3">
            {goldUSD > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SEGMENT_COLORS.gold }} />
                <span className="text-xs text-forest-600">Gold</span>
              </div>
            )}
            {btcUSD > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SEGMENT_COLORS.btc }} />
                <span className="text-xs text-forest-600">Bitcoin</span>
              </div>
            )}
            {ethUSD > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SEGMENT_COLORS.eth }} />
                <span className="text-xs text-forest-600">Ethereum</span>
              </div>
            )}
            {usdSavingsUSD > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SEGMENT_COLORS.savings }} />
                <span className="text-xs text-forest-600">USD Savings</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 4 asset cards — 2×2 grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Gold */}
        <AssetCard
          icon="🥇"
          label="Gold"
          color={SEGMENT_COLORS.gold}
          balance={balances.cXAU > 0 ? formatGold(balances.cXAU) : "No holdings"}
          valueUSD={goldUSD}
          change24h={prices.change24h.gold}
          isLoading={balances.isLoading || prices.isLoading}
        />

        {/* Bitcoin */}
        <AssetCard
          icon="₿"
          label="Bitcoin"
          color={SEGMENT_COLORS.btc}
          balance="Via Squid"
          valueUSD={btcUSD}
          change24h={prices.change24h.btc}
          isLoading={prices.isLoading}
          extra={
            btcUSD === 0 ? (
              <p className="text-xs text-forest-400">DCA to acquire</p>
            ) : undefined
          }
        />

        {/* Ethereum */}
        <AssetCard
          icon="Ξ"
          label="Ethereum"
          color={SEGMENT_COLORS.eth}
          balance="Via Squid"
          valueUSD={ethUSD}
          change24h={prices.change24h.eth}
          isLoading={prices.isLoading}
          extra={
            ethUSD === 0 ? (
              <p className="text-xs text-forest-400">DCA to acquire</p>
            ) : undefined
          }
        />

        {/* USD Savings */}
        <AssetCard
          icon="$"
          label="USD Savings"
          color={SEGMENT_COLORS.savings}
          balance={
            kilnPos.principal > 0
              ? formatCurrency(kilnPos.principal)
              : "Via Kiln"
          }
          valueUSD={usdSavingsUSD}
          isLoading={false}
          extra={
            <div className="space-y-0.5">
              {kilnPos.yield > 0 && (
                <p className="text-xs text-status-success font-medium">
                  +{formatCurrency(kilnPos.yield)} yield
                </p>
              )}
              <p className="text-xs text-forest-400">
                ~{kilnApy.toFixed(1)}% APY · Aave
              </p>
            </div>
          }
        />
      </div>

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

      {/* Empty state */}
      {!hasHoldings && !balances.isLoading && (
        <Card className="text-center py-8">
          <div className="text-3xl mb-3">🌱</div>
          <p className="font-semibold text-forest-900 mb-1">Start building your portfolio</p>
          <p className="text-sm text-forest-500">
            {stablecoinBalance > 0
              ? "Set up a strategy to invest in Gold, BTC, ETH and USD Savings automatically"
              : "Add USDm, USDT, or USDC to your MiniPay wallet to get started"}
          </p>
        </Card>
      )}

      {/* No stablecoin warning */}
      {!balances.isLoading && stablecoinBalance === 0 && !hasHoldings && (
        <Card className="border border-status-warning/30 bg-status-warning/5">
          <p className="text-sm text-forest-700 font-medium text-center">
            Add USDT, USDC, or USDm to your MiniPay wallet to get started
          </p>
        </Card>
      )}
    </div>
  );
}
