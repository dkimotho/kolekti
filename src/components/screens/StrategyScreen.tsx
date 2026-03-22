"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProjectionChart } from "@/components/charts/ProjectionChart";
import { useKolekti, type Frequency } from "@/store/useKolekti";
import { useActiveStablecoin } from "@/hooks/useActiveStablecoin";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { formatCurrency, generateProjection } from "@/lib/format";
import { executeDCA, FEE_USD, DCAError } from "@/lib/execute";
import { TOKENS } from "@/lib/tokens";

const SUGGESTION_CHIPS = [5, 50, 500];

const frequencies: { id: Frequency; label: string }[] = [
  { id: "daily",   label: "Daily"   },
  { id: "weekly",  label: "Weekly"  },
  { id: "monthly", label: "Monthly" },
];

type Screen = "form" | "confirm" | "pending" | "success" | "error";

export function StrategyScreen() {
  const { config, setConfig, addExecution, setActiveTab } = useKolekti();
  const { token: activeToken, balance: activeBalance } = useActiveStablecoin();
  const balances = useWalletBalances();

  const [amount, setAmount] = useState(config.amount);
  const [amountError, setAmountError] = useState("");
  const [frequency, setFrequency] = useState<Frequency>(config.frequency);
  const [screen, setScreen] = useState<Screen>("form");
  const [errorMessage, setErrorMessage] = useState("");

  const totalCost = amount + FEE_USD; // what the user approves

  const handleAmountChange = (value: string) => {
    setAmountError("");
    if (value === "") { setAmount(0); return; }
    const num = parseFloat(value);
    if (!isNaN(num) && num >= 0) setAmount(num);
  };

  const validate = (): boolean => {
    if (!amount || amount <= 0) {
      setAmountError("Please enter an amount greater than $0");
      return false;
    }
    if (!activeToken) {
      setAmountError("Add USDm, USDT, or USDC to your MiniPay wallet first");
      return false;
    }
    const available = balances[activeToken];
    if (available < totalCost) {
      setAmountError(
        `Your ${activeToken} balance (${formatCurrency(available)}) is too low. ` +
        `You need at least ${formatCurrency(totalCost)}.`
      );
      return false;
    }
    return true;
  };

  const handleConfirm = async () => {
    if (!activeToken) return;
    setScreen("pending");

    try {
      const result = await executeDCA({
        tokenSymbol: activeToken,
        amountIn: amount,
      });

      // Save to local store
      setConfig({
        amount,
        frequency,
        isActive: true,
        startDate: new Date().toISOString(),
      });

      addExecution({
        id: result.hash,
        txHash: result.hash,
        date: new Date().toISOString(),
        amountUSD: amount,
        feeUSD: FEE_USD,
        cxauReceived: result.cxauReceived ? Number(result.cxauReceived) / 1e18 : 0,
        stablecoin: activeToken,
      });

      setScreen("success");
      setTimeout(() => {
        setScreen("form");
        setActiveTab("dashboard");
      }, 3000);
    } catch (err) {
      const msg = err instanceof DCAError
        ? err.userMessage
        : "Transaction failed. Please try again.";
      setErrorMessage(msg);
      setScreen("error");
    }
  };

  const projectionData = useMemo(
    () => generateProjection(0, amount),
    [amount]
  );

  // ── Success ───────────────────────────────────────────────────────────────
  if (screen === "success") {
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
          Gold Purchased!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-forest-500 text-center"
        >
          {formatCurrency(amount)} invested into Gold (cXAU) on Celo
        </motion.p>
      </div>
    );
  }

  // ── Pending ───────────────────────────────────────────────────────────────
  if (screen === "pending") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div
          className="w-12 h-12 border-forest-200 border-t-forest-900 rounded-full animate-spin"
          style={{ borderWidth: 3, borderStyle: "solid" }}
        />
        <p className="text-forest-600 font-medium">Swap in progress…</p>
        <p className="text-sm text-forest-400">Approve both transactions in your wallet</p>
      </div>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (screen === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8">
        <div className="w-14 h-14 bg-status-error/10 rounded-full flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E53E3E" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h2 className="font-serif text-xl text-forest-900 text-center">{errorMessage}</h2>
        <button
          onClick={() => setScreen("form")}
          className="px-6 py-2.5 bg-forest-900 text-cream-50 rounded-full text-sm font-semibold"
        >
          Try again
        </button>
      </div>
    );
  }

  // ── Confirmation modal ────────────────────────────────────────────────────
  if (screen === "confirm") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          <Card className="space-y-4">
            <h2 className="font-serif text-xl text-forest-900 text-center">Confirm Investment</h2>
            <p className="text-xs text-forest-500 text-center">
              This will execute a real on-chain transaction on Celo.
            </p>

            {/* Fee breakdown */}
            <div className="bg-cream-100 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-forest-700">
                <span>Investment</span>
                <span className="font-semibold tabular-nums">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between text-forest-500">
                <span>Service fee</span>
                <span className="tabular-nums">{formatCurrency(FEE_USD)}</span>
              </div>
              <div className="border-t border-cream-300 pt-2 flex justify-between font-semibold text-forest-900">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totalCost)}</span>
              </div>
              <div className="flex justify-between text-forest-400 text-xs pt-1">
                <span>Pay with</span>
                <span>{activeToken}</span>
              </div>
              <div className="flex justify-between text-forest-400 text-xs">
                <span>You receive</span>
                <span>Gold (cXAU)</span>
              </div>
            </div>

            <p className="text-xs text-forest-400 text-center">
              Two wallet confirmations required — approve + swap
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setScreen("form")}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-cream-200 text-forest-600"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-forest-900 text-cream-50"
              >
                Confirm
              </button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ── Main form ─────────────────────────────────────────────────────────────
  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      <div>
        <h1 className="font-serif text-2xl text-forest-900">Your Strategy</h1>
        <p className="text-sm text-forest-500 mt-1">
          Configure your automatic gold investment
        </p>
      </div>

      {/* Stablecoin auto-detected */}
      {activeToken ? (
        <div className="flex items-center gap-2 px-3 py-2 bg-forest-50 border border-forest-200 rounded-xl">
          <span className="text-sm">{TOKENS[activeToken].icon}</span>
          <span className="text-sm font-medium text-forest-800">
            Investing with {activeToken}
          </span>
          <span className="text-xs text-forest-500 ml-auto">
            {formatCurrency(activeBalance)} available
          </span>
        </div>
      ) : (
        <div className="px-3 py-2 bg-status-warning/10 border border-status-warning/30 rounded-xl">
          <p className="text-sm text-forest-700">
            Add USDT, USDC, or USDm to your MiniPay wallet to get started
          </p>
        </div>
      )}

      {/* Amount input */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">
          How much would you like to invest?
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

        <div className="flex justify-center gap-3 mb-3">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => { setAmount(chip); setAmountError(""); }}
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

        {/* Fee notice */}
        <p className="text-xs text-forest-400 text-center">
          $0.05 service fee applies per investment
        </p>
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

      {/* 12-month projection */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-1">12-Month Projection</h3>
        <p className="text-xs text-forest-400 mb-3">
          Based on ~8% annualised return assumption — not a guarantee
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

      <Button
        fullWidth
        size="lg"
        onClick={() => {
          if (validate()) setScreen("confirm");
        }}
        disabled={!activeToken}
      >
        {config.isActive ? "Update Strategy" : "Activate Strategy"}
      </Button>
    </div>
  );
}
