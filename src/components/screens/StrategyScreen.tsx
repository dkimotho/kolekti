"use client";

import React, { useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DonutChart } from "@/components/charts/DonutChart";
import { ProjectionChart } from "@/components/charts/ProjectionChart";
import { useKolekti, Frequency, StablecoinSymbol } from "@/store/useKolekti";
import { assetColor, formatCurrency, generateProjection } from "@/lib/mockData";
import { SUPPORTED_STABLECOINS } from "@/lib/tokens";

const SUGGESTION_CHIPS = [5, 50, 500];

const frequencies: { id: Frequency; label: string }[] = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

const stablecoinOptions: { id: StablecoinSymbol; label: string; icon: string }[] = [
  { id: "USDm", label: "USDm", icon: SUPPORTED_STABLECOINS.USDm.icon },
  { id: "USDT", label: "USDT", icon: SUPPORTED_STABLECOINS.USDT.icon },
  { id: "USDC", label: "USDC", icon: SUPPORTED_STABLECOINS.USDC.icon },
];

function AllocationSlider({
  label,
  value,
  color,
  onChange,
}: {
  label: string;
  value: number;
  color: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-sm font-medium text-forest-800">{label}</span>
        </div>
        <span className="text-sm font-bold text-forest-900 tabular-nums">
          {value}%
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, ${color} ${value}%, #E8F5EE ${value}%)`,
        }}
      />
    </div>
  );
}

export function StrategyScreen() {
  const { config, setConfig, setActiveTab, portfolioHistory } = useKolekti();
  const [amount, setAmount] = useState(config.amount);
  const [amountError, setAmountError] = useState("");
  const [gold, setGold] = useState(config.allocation.gold);
  const [btc, setBtc] = useState(config.allocation.btc);
  const [eth, setEth] = useState(config.allocation.eth);
  const [frequency, setFrequency] = useState<Frequency>(config.frequency);
  const [stablecoin, setStablecoin] = useState<StablecoinSymbol>(config.stablecoin);
  const [isActivating, setIsActivating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAmountChange = (value: string) => {
    setAmountError("");
    if (value === "") {
      setAmount(0);
      return;
    }
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0) {
      setAmount(num);
    }
  };

  // Enforce 100% total
  const handleAllocationChange = useCallback(
    (asset: "gold" | "btc" | "eth", newVal: number) => {
      const clampedVal = Math.min(100, Math.max(0, newVal));
      if (asset === "gold") {
        const remaining = 100 - clampedVal;
        const btcRatio = btc / (btc + eth || 1);
        setGold(clampedVal);
        setBtc(Math.round(remaining * btcRatio));
        setEth(remaining - Math.round(remaining * btcRatio));
      } else if (asset === "btc") {
        const remaining = 100 - clampedVal;
        const goldRatio = gold / (gold + eth || 1);
        setBtc(clampedVal);
        setGold(Math.round(remaining * goldRatio));
        setEth(remaining - Math.round(remaining * goldRatio));
      } else {
        const remaining = 100 - clampedVal;
        const goldRatio = gold / (gold + btc || 1);
        setEth(clampedVal);
        setGold(Math.round(remaining * goldRatio));
        setBtc(remaining - Math.round(remaining * goldRatio));
      }
    },
    [gold, btc, eth]
  );

  const donutSegments = [
    { label: "Gold", value: gold, color: assetColor("gold") },
    { label: "Bitcoin", value: btc, color: assetColor("btc") },
    { label: "Ethereum", value: eth, color: assetColor("eth") },
  ];

  const currentValue = useMemo(() => {
    if (portfolioHistory.length > 0) {
      return portfolioHistory[portfolioHistory.length - 1].value;
    }
    return 0;
  }, [portfolioHistory]);

  const projectionData = useMemo(
    () => generateProjection(currentValue, amount),
    [currentValue, amount]
  );

  const handleActivate = async () => {
    if (!amount || amount <= 0) {
      setAmountError("Please enter an amount greater than $0");
      return;
    }

    setIsActivating(true);

    setConfig({
      amount,
      allocation: { gold, btc, eth },
      frequency,
      stablecoin,
      isActive: true,
      startDate: new Date().toISOString(),
    });

    // Simulate transaction
    await new Promise((r) => setTimeout(r, 1500));

    setIsActivating(false);
    setShowSuccess(true);

    setTimeout(() => {
      setShowSuccess(false);
      setActiveTab("dashboard");
    }, 2000);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-8">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-20 h-20 bg-forest-900 rounded-full flex items-center justify-center mb-6"
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <motion.path
              d="M5 13l4 4L19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            />
          </svg>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="font-serif text-2xl text-forest-900 mb-2"
        >
          Strategy Activated!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-forest-500 text-center"
        >
          Your {formatCurrency(amount)}/{frequency} DCA is now running
        </motion.p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      <div>
        <h1 className="font-serif text-2xl text-forest-900">Your Strategy</h1>
        <p className="text-sm text-forest-500 mt-1">
          Configure your automatic investment plan
        </p>
      </div>

      {/* Amount input — free-text, no cap, no slider */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">
          How much would you like to invest each time?
        </h3>
        <div className="text-center mb-4">
          <div className="relative inline-flex items-center">
            <span className="absolute left-4 text-2xl text-forest-400 font-serif pointer-events-none">$</span>
            <input
              type="number"
              inputMode="decimal"
              value={amount || ""}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="w-full max-w-[220px] text-center font-serif text-4xl text-forest-900 bg-cream-100 border-2 border-cream-300 rounded-2xl py-3 px-12 focus:outline-none focus:border-forest-500 transition-colors placeholder:text-forest-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          {amountError && (
            <p className="text-status-error text-xs mt-2 font-medium">{amountError}</p>
          )}
        </div>

        {/* Suggestion chips */}
        <div className="flex justify-center gap-3 mb-3">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => {
                setAmount(chip);
                setAmountError("");
              }}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                amount === chip
                  ? "bg-forest-900 text-cream-50 shadow-soft"
                  : "bg-cream-200 text-forest-600 hover:bg-cream-300 active:scale-95"
              }`}
            >
              ${chip}
            </button>
          ))}
        </div>

        <p className="text-xs text-forest-400 text-center">
          Enter any amount in USD. No minimums.
        </p>
      </Card>

      {/* Pay with selector */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">Pay with</h3>
        <div className="flex gap-2">
          {stablecoinOptions.map((sc) => (
            <button
              key={sc.id}
              onClick={() => setStablecoin(sc.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                stablecoin === sc.id
                  ? "bg-forest-900 text-cream-50"
                  : "bg-cream-200 text-forest-600 hover:bg-cream-300"
              }`}
            >
              <span>{sc.icon}</span>
              <span>{sc.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Allocation */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-4">Asset Allocation</h3>

        <div className="flex justify-center mb-4">
          <DonutChart segments={donutSegments} size={140} strokeWidth={18}>
            <div className="text-center">
              <span className="font-serif text-sm text-forest-900">
                {gold}/{btc}/{eth}
              </span>
            </div>
          </DonutChart>
        </div>

        <div className="space-y-4">
          <AllocationSlider
            label="Gold (cXAU)"
            value={gold}
            color={assetColor("gold")}
            onChange={(v) => handleAllocationChange("gold", v)}
          />
          <AllocationSlider
            label="Bitcoin"
            value={btc}
            color={assetColor("btc")}
            onChange={(v) => handleAllocationChange("btc", v)}
          />
          <AllocationSlider
            label="Ethereum"
            value={eth}
            color={assetColor("eth")}
            onChange={(v) => handleAllocationChange("eth", v)}
          />
        </div>
      </Card>

      {/* Frequency */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">Frequency</h3>
        <div className="flex gap-2">
          {frequencies.map((f) => (
            <button
              key={f.id}
              onClick={() => setFrequency(f.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                frequency === f.id
                  ? "bg-forest-900 text-cream-50"
                  : "bg-cream-200 text-forest-600 hover:bg-cream-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Projection */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-1">12-Month Projection</h3>
        <p className="text-xs text-forest-400 mb-3">
          Based on historical average returns
        </p>
        <ProjectionChart data={projectionData} />
        <div className="flex justify-between mt-3 text-sm">
          <div>
            <p className="text-forest-400 text-xs">Invested</p>
            <p className="font-semibold text-forest-900">
              {formatCurrency(projectionData[projectionData.length - 1]?.invested || 0)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-forest-400 text-xs">Projected Value</p>
            <p className="font-semibold text-gold-600">
              {formatCurrency(projectionData[projectionData.length - 1]?.projected || 0)}
            </p>
          </div>
        </div>
      </Card>

      {/* CTA */}
      <Button
        fullWidth
        size="lg"
        onClick={handleActivate}
        loading={isActivating}
      >
        {config.isActive ? "Update Strategy" : "Activate Strategy"}
      </Button>
    </div>
  );
}
