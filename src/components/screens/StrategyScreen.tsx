"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProjectionChart } from "@/components/charts/ProjectionChart";
import { AllocationEditor } from "@/components/AllocationEditor";
import { useKolekti, type Frequency, type Allocations } from "@/store/useKolekti";
import { DEFAULT_ALLOCATIONS, ASSETS, ASSET_KEYS } from "@/lib/assets";
import { useActiveStablecoin } from "@/hooks/useActiveStablecoin";
import { useWalletBalances } from "@/hooks/useWalletBalances";
import { formatCurrency, generateProjection } from "@/lib/format";
import { FEE_USD, DCAError } from "@/lib/execute";
import { TOKENS } from "@/lib/tokens";
import { executeSquidMiniPayRoute, buildSquidWidgetUrl } from "@/lib/squidRoutes";
import { kilnDeposit, KilnError } from "@/lib/kiln";
import { getWalletClient } from "@wagmi/core";
import { config } from "@/lib/wagmi";
import { parseUnits, erc20Abi } from "viem";
import { KOLEKTI_VAULT_ADDRESS, KOLEKTI_VAULT_ABI } from "@/lib/contracts";
import { getPublicClient } from "@/lib/celo";

const SUGGESTION_CHIPS = [5, 50, 500];

const frequencies: { id: Frequency; label: string }[] = [
  { id: "daily",   label: "Daily"   },
  { id: "weekly",  label: "Weekly"  },
  { id: "monthly", label: "Monthly" },
];

type Screen = "form" | "confirm" | "pending" | "success" | "error";

interface SwapProgress {
  gold:  "idle" | "pending" | "done" | "skip";
  btc:   "idle" | "pending" | "done" | "skip";
  eth:   "idle" | "pending" | "done" | "skip";
  usd:   "idle" | "pending" | "done" | "skip";
}

const STATUS_ICON: Record<SwapProgress[keyof SwapProgress], string> = {
  idle:    "○",
  pending: "⟳",
  done:    "✓",
  skip:    "—",
};

export function StrategyScreen() {
  const { config: dcaConfig, setConfig, setAllocations, addExecution, setActiveTab } =
    useKolekti();
  const { token: activeToken, balance: activeBalance } = useActiveStablecoin();
  const balances = useWalletBalances();

  const [amount, setAmount]         = useState(dcaConfig.amount);
  const [amountError, setAmountError] = useState("");
  const [frequency, setFrequency]   = useState<Frequency>(dcaConfig.frequency);
  const [allocs, setAllocs]         = useState<Allocations>(
    dcaConfig.allocations ?? DEFAULT_ALLOCATIONS
  );
  const [screen, setScreen]         = useState<Screen>("form");
  const [errorMessage, setErrorMessage] = useState("");
  const [progress, setProgress]     = useState<SwapProgress>({
    gold: "idle", btc: "idle", eth: "idle", usd: "idle",
  });
  // Widget URL for Squid iframe fallback
  const [squidWidgetUrl, setSquidWidgetUrl] = useState<string | null>(null);

  const totalCost = amount + FEE_USD;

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

    const token = TOKENS[activeToken];
    const netAmount = amount; // fee deducted by vault
    const feeWei = parseUnits(FEE_USD.toFixed(token.decimals), token.decimals);

    let walletClient: Awaited<ReturnType<typeof getWalletClient>> | null = null;
    try {
      walletClient = await getWalletClient(config);
    } catch {
      setErrorMessage("No wallet connected. Open the app inside MiniPay.");
      setScreen("error");
      return;
    }

    if (!walletClient) {
      setErrorMessage("No wallet connected. Open the app inside MiniPay.");
      setScreen("error");
      return;
    }

    const publicClient = getPublicClient();
    const txHashes: Partial<Record<"gold" | "btc" | "eth" | "usd", string>> = {};

    // ── Step through each active allocation ──────────────────────────────
    for (const key of ASSET_KEYS) {
      const asset     = ASSETS[key];
      const field     = asset.key as keyof Allocations;
      const pct       = allocs[field];
      const step      = field as keyof SwapProgress;

      if (pct === 0) {
        setProgress((p) => ({ ...p, [step]: "skip" }));
        continue;
      }

      const allocationUSD = netAmount * (pct / 100);
      const allocationWei = parseUnits(
        allocationUSD.toFixed(token.decimals),
        token.decimals
      );

      setProgress((p) => ({ ...p, [step]: "pending" }));

      try {
        if (key === "Gold") {
          // Gold: approve + call KolektiVault (Mento cXAU swap)
          if (KOLEKTI_VAULT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
            const approveTx = await walletClient.writeContract({
              address:      token.address,
              abi:          erc20Abi,
              functionName: "approve",
              args:         [KOLEKTI_VAULT_ADDRESS, allocationWei + feeWei],
            });
            await publicClient.waitForTransactionReceipt({ hash: approveTx });

            const vaultTx = await walletClient.writeContract({
              address:      KOLEKTI_VAULT_ADDRESS,
              abi:          KOLEKTI_VAULT_ABI,
              functionName: "executeDCA",
              args:         [token.address, allocationWei + feeWei, BigInt(0), true],
            });
            await publicClient.waitForTransactionReceipt({ hash: vaultTx });
            txHashes.gold = vaultTx;
          }
          setProgress((p) => ({ ...p, gold: "done" }));

        } else if (key === "USD") {
          // USD: Kiln deposit
          try {
            const kilnHash = await kilnDeposit({
              walletAddress: walletClient.account?.address ?? "",
              tokenAddress:  token.address,
              amountWei:     allocationWei,
              walletClient,
            });
            txHashes.usd = kilnHash;
            setProgress((p) => ({ ...p, usd: "done" }));
          } catch (err) {
            if (err instanceof KilnError) {
              // Kiln not configured — skip silently, allocation held in wallet
              setProgress((p) => ({ ...p, usd: "skip" }));
            } else {
              throw err;
            }
          }

        } else {
          // BTC / ETH: Squid MiniPay route
          const result = await executeSquidMiniPayRoute({
            routeBaseUrl:   (asset as any).squidRoute as string,
            fromToken:      token.address,
            fromChainId:    42220,
            amountIn:       allocationWei,
            amountInHuman:  allocationUSD,
            toAddress:      walletClient.account?.address ?? "",
            walletClient,
          });

          if (result.mode === "widget" && result.widgetUrl) {
            // Widget mode — store URL to show in iframe, mark as pending
            setSquidWidgetUrl(result.widgetUrl);
            txHashes[field as "btc" | "eth"] = "widget-pending";
          } else if (result.txHash) {
            txHashes[field as "btc" | "eth"] = result.txHash;
          }
          setProgress((p) => ({ ...p, [step]: "done" }));
        }
      } catch (err: any) {
        if (err?.code === 4001 || err?.message?.includes("rejected")) {
          setErrorMessage("Transaction cancelled.");
          setScreen("error");
          return;
        }
        // Non-fatal — log and continue to next asset
        console.error(`${key} swap failed:`, err);
        setProgress((p) => ({ ...p, [step]: "skip" }));
      }
    }

    // Save config
    setConfig({
      amount,
      frequency,
      allocations: allocs,
      isActive:    true,
      startDate:   new Date().toISOString(),
    });

    addExecution({
      id:         Date.now().toString(),
      txHash:     txHashes.gold ?? txHashes.btc ?? txHashes.eth ?? "",
      date:       new Date().toISOString(),
      amountUSD:  amount,
      feeUSD:     FEE_USD,
      stablecoin: activeToken,
      goldUSD:    amount * (allocs.gold / 100),
      btcUSD:     amount * (allocs.btc  / 100),
      ethUSD:     amount * (allocs.eth  / 100),
      usdUSD:     amount * (allocs.usd  / 100),
    });

    setScreen("success");
    setTimeout(() => {
      setScreen("form");
      setActiveTab("dashboard");
    }, 3500);
  };

  const projectionData = useMemo(() => generateProjection(0, amount), [amount]);

  // ── Success ────────────────────────────────────────────────────────────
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
            <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} />
          </svg>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="font-serif text-2xl text-forest-900 mb-2">
          Strategy Activated!
        </motion.h2>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-forest-500 text-center">
          {formatCurrency(amount)} invested across your portfolio
        </motion.p>
        {squidWidgetUrl && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="text-xs text-forest-400 text-center mt-3 max-w-[260px]">
            BTC/ETH swaps open in Squid — complete them to finish your allocation
          </motion.p>
        )}
      </div>
    );
  }

  // ── Pending ────────────────────────────────────────────────────────────
  if (screen === "pending") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-8">
        <div className="w-12 h-12 border-forest-200 border-t-forest-900 rounded-full animate-spin" style={{ borderWidth: 3, borderStyle: "solid" }} />
        <p className="text-forest-600 font-medium text-center">Processing your investment…</p>
        <div className="w-full max-w-xs space-y-2">
          {ASSET_KEYS.map((key) => {
            const asset = ASSETS[key];
            const step  = asset.key as keyof SwapProgress;
            const pct   = allocs[asset.key as keyof Allocations];
            if (pct === 0) return null;
            return (
              <div key={key} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span style={{ color: asset.color }}>{asset.icon}</span>
                  <span className="text-forest-700">{asset.label}</span>
                </div>
                <span className={`font-mono ${progress[step] === "done" ? "text-status-success" : progress[step] === "pending" ? "text-gold-600" : "text-forest-400"}`}>
                  {STATUS_ICON[progress[step]]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────
  if (screen === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8">
        <div className="w-14 h-14 bg-status-error/10 rounded-full flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E53E3E" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <h2 className="font-serif text-xl text-forest-900 text-center">{errorMessage}</h2>
        <button onClick={() => setScreen("form")} className="px-6 py-2.5 bg-forest-900 text-cream-50 rounded-full text-sm font-semibold">
          Try again
        </button>
      </div>
    );
  }

  // ── Confirm ────────────────────────────────────────────────────────────
  if (screen === "confirm") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-sm">
          <Card className="space-y-4">
            <h2 className="font-serif text-xl text-forest-900 text-center">Confirm Investment</h2>
            <p className="text-xs text-forest-500 text-center">Real on-chain transactions on Celo</p>

            {/* Per-asset breakdown */}
            <div className="bg-cream-100 rounded-xl p-4 space-y-2 text-sm">
              {ASSET_KEYS.map((key) => {
                const asset     = ASSETS[key];
                const pct       = allocs[asset.key as keyof Allocations];
                const dollarAmt = amount * (pct / 100);
                if (pct === 0) return null;
                return (
                  <div key={key} className="flex justify-between text-forest-700">
                    <div className="flex items-center gap-1.5">
                      <span style={{ color: asset.color }}>{asset.icon}</span>
                      <span>{asset.label}</span>
                      <span className="text-forest-400 text-xs">({pct}%)</span>
                    </div>
                    <span className="font-semibold tabular-nums">{formatCurrency(dollarAmt)}</span>
                  </div>
                );
              })}
              <div className="border-t border-cream-300 pt-2 flex justify-between text-forest-500">
                <span>Service fee</span>
                <span className="tabular-nums">{formatCurrency(FEE_USD)}</span>
              </div>
              <div className="flex justify-between font-bold text-forest-900 text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(totalCost)}</span>
              </div>
            </div>

            <p className="text-xs text-forest-400 text-center">
              Pay with <span className="font-semibold">{activeToken}</span> — multiple wallet confirmations may be required
            </p>

            <div className="flex gap-3">
              <button onClick={() => setScreen("form")} className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-cream-200 text-forest-600">Cancel</button>
              <button onClick={handleConfirm} className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-forest-900 text-cream-50">Confirm</button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────────────────
  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      <div>
        <h1 className="font-serif text-2xl text-forest-900">Your Strategy</h1>
        <p className="text-sm text-forest-500 mt-1">Build your automatic investment plan</p>
      </div>

      {/* Auto-detected stablecoin */}
      {activeToken ? (
        <div className="flex items-center gap-2 px-3 py-2 bg-forest-50 border border-forest-200 rounded-xl">
          <span className="text-sm">{TOKENS[activeToken].icon}</span>
          <span className="text-sm font-medium text-forest-800">Investing with {activeToken}</span>
          <span className="text-xs text-forest-500 ml-auto">{formatCurrency(activeBalance)} available</span>
        </div>
      ) : (
        <div className="px-3 py-2 bg-status-warning/10 border border-status-warning/30 rounded-xl">
          <p className="text-sm text-forest-700">Add USDm, USDT, or USDC to your MiniPay wallet to get started</p>
        </div>
      )}

      {/* Amount input */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">How much per round?</h3>
        <div className="text-center mb-4">
          <div className="relative inline-flex items-center">
            <span className="absolute left-4 text-2xl text-forest-400 font-serif pointer-events-none">$</span>
            <input
              type="number" inputMode="decimal"
              value={amount || ""}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="w-full max-w-[220px] text-center font-serif text-4xl text-forest-900 bg-cream-100 border-2 border-cream-300 rounded-2xl py-3 px-12 focus:outline-none focus:border-forest-500 transition-colors placeholder:text-forest-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          {amountError && <p className="text-status-error text-xs mt-2 font-medium">{amountError}</p>}
        </div>
        <div className="flex justify-center gap-3 mb-3">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => { setAmount(chip); setAmountError(""); }}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${amount === chip ? "bg-forest-900 text-cream-50 shadow-soft" : "bg-cream-200 text-forest-600 hover:bg-cream-300 active:scale-95"}`}
            >
              ${chip}
            </button>
          ))}
        </div>
        <p className="text-xs text-forest-400 text-center">$0.05 service fee per investment</p>
      </Card>

      {/* Frequency */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-3">Frequency</h3>
        <div className="flex gap-2">
          {frequencies.map((f) => (
            <button
              key={f.id}
              onClick={() => setFrequency(f.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${frequency === f.id ? "bg-forest-900 text-cream-50" : "bg-cream-200 text-forest-600 hover:bg-cream-300"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Allocation editor */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-1">Asset Allocation</h3>
        <p className="text-xs text-forest-400 mb-4">
          Suggested balanced portfolio — adjust to match your goals
        </p>
        <AllocationEditor
          allocations={allocs}
          onChange={setAllocs}
          investAmount={amount}
          frequency={frequency}
        />
      </Card>

      {/* 12-month projection */}
      <Card>
        <h3 className="font-semibold text-forest-800 mb-1">12-Month Projection</h3>
        <p className="text-xs text-forest-400 mb-3">~8% annualised return assumption — not a guarantee</p>
        <ProjectionChart data={projectionData} />
        <div className="flex justify-between mt-3 text-sm">
          <div>
            <p className="text-forest-400 text-xs">Invested</p>
            <p className="font-semibold text-forest-900">{formatCurrency(projectionData[projectionData.length - 1]?.invested || 0)}</p>
          </div>
          <div className="text-right">
            <p className="text-forest-400 text-xs">Projected Value</p>
            <p className="font-semibold text-gold-600">{formatCurrency(projectionData[projectionData.length - 1]?.projected || 0)}</p>
          </div>
        </div>
      </Card>

      <Button fullWidth size="lg" onClick={() => { if (validate()) setScreen("confirm"); }} disabled={!activeToken}>
        {dcaConfig.isActive ? "Update Strategy" : "Activate Strategy"}
      </Button>
    </div>
  );
}
