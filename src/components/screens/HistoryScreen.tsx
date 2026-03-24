"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { useAccount } from "wagmi";
import { useVaultHistory } from "@/hooks/useVaultHistory";
import { useKolekti } from "@/store/useKolekti";
import { formatCurrency, formatGold } from "@/lib/format";

export function HistoryScreen() {
  const { address } = useAccount();
  const { history, isLoading } = useVaultHistory(address as `0x${string}` | undefined);
  const { executions: localExecutions } = useKolekti();

  // Merge chain history with local executions (local fills in immediately post-swap)
  // Chain history takes precedence; local adds any that aren't on chain yet
  const chainHashes = new Set(history.map((e) => e.txHash));
  const pendingLocal = localExecutions.filter((e) => !chainHashes.has(e.txHash));

  const allEntries = [
    ...history.map((e) => ({
      id: e.txHash,
      txHash: e.txHash,
      date: new Date(e.timestamp * 1000).toISOString(),
      amountUSD: e.amountIn,
      feeUSD: e.fee,
      cxauReceived: e.cxauReceived,
    })),
    ...pendingLocal.map((e) => ({
      id: e.id,
      txHash: e.txHash,
      date: e.date,
      amountUSD: e.amountUSD,
      feeUSD: e.feeUSD,
      cxauReceived: 0, // LocalExecution uses per-asset USD fields; no cXAU amount stored
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading) {
    return (
      <div className="px-4 pt-6 pb-24">
        <h1 className="font-serif text-2xl text-forest-900 mb-8">History</h1>
        <div className="flex justify-center py-20">
          <div
            className="w-8 h-8 border-forest-200 border-t-forest-900 rounded-full animate-spin"
            style={{ borderWidth: 3, borderStyle: "solid" }}
          />
        </div>
      </div>
    );
  }

  if (allEntries.length === 0) {
    return (
      <div className="px-4 pt-6 pb-24">
        <h1 className="font-serif text-2xl text-forest-900 mb-8">History</h1>
        <div className="flex flex-col items-center justify-center py-20">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="mb-6"
          >
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="35" fill="#E8F5EE" />
              <path
                d="M30 45 L38 53 L52 35"
                fill="none"
                stroke="#9FD4B5"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="40" cy="25" r="3" fill="#C9A84C" />
            </svg>
          </motion.div>
          <h3 className="font-serif text-xl text-forest-900 mb-2">No investments yet</h3>
          <p className="text-sm text-forest-500 text-center max-w-[240px]">
            Activate a strategy to start investing in Gold automatically.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-24 space-y-4">
      <h1 className="font-serif text-2xl text-forest-900">History</h1>

      <AnimatePresence mode="popLayout">
        {allEntries.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, delay: i * 0.03 }}
          >
            <Card className="space-y-2">
              {/* Main row */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#C9A84C] flex items-center justify-center text-white font-bold text-xs">
                  Au
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-forest-900">Gold (cXAU)</p>
                  <p className="text-xs text-forest-400">
                    {new Date(entry.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm text-forest-900 tabular-nums">
                    -{formatCurrency(entry.amountUSD)}
                  </p>
                  {entry.cxauReceived > 0 && (
                    <p className="text-xs text-forest-400 tabular-nums">
                      +{formatGold(entry.cxauReceived)}
                    </p>
                  )}
                </div>
              </div>

              {/* Fee line */}
              <div className="flex justify-between text-xs text-forest-400 pl-12">
                <span>Service fee</span>
                <span className="tabular-nums">{formatCurrency(entry.feeUSD)}</span>
              </div>

              {/* Tx hash link */}
              {entry.txHash && (
                <div className="pl-12">
                  <a
                    href={`https://celoscan.io/tx/${entry.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-forest-400 hover:text-forest-700 underline font-mono"
                  >
                    {entry.txHash.slice(0, 10)}…{entry.txHash.slice(-6)}
                  </a>
                </div>
              )}
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      <p className="text-xs text-forest-400 text-center pt-2">
        {allEntries.length} investment{allEntries.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
