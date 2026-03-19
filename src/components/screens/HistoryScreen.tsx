"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useKolekti, AssetType } from "@/store/useKolekti";
import { formatCurrency, assetLabel, assetColor } from "@/lib/mockData";

type Filter = "all" | AssetType;

export function HistoryScreen() {
  const { transactions } = useKolekti();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((tx) => tx.asset === filter);
  }, [transactions, filter]);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "gold", label: "Gold" },
    { id: "btc", label: "BTC" },
    { id: "eth", label: "ETH" },
  ];

  if (transactions.length === 0) {
    return (
      <div className="px-4 pt-6 pb-24">
        <h1 className="font-serif text-2xl text-forest-900 mb-8">History</h1>
        <div className="flex flex-col items-center justify-center py-20">
          {/* Empty state illustration */}
          <div className="relative w-32 h-32 mb-6">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 flex items-center justify-center"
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
                <circle cx="55" cy="35" r="2" fill="#F7931A" opacity="0.7" />
                <circle cx="25" cy="38" r="2" fill="#627EEA" opacity="0.7" />
              </svg>
            </motion.div>
          </div>
          <h3 className="font-serif text-xl text-forest-900 mb-2">
            No investments yet
          </h3>
          <p className="text-sm text-forest-500 text-center max-w-[240px]">
            Your first investment is coming soon. Set up your strategy to get started!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-24 space-y-4">
      <h1 className="font-serif text-2xl text-forest-900">History</h1>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              filter === f.id
                ? "bg-forest-900 text-cream-50"
                : "bg-cream-300 text-forest-600 hover:bg-cream-400"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      <AnimatePresence mode="popLayout">
        {filtered.map((tx, i) => (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, delay: i * 0.03 }}
          >
            <Card className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs"
                style={{ backgroundColor: assetColor(tx.asset) }}
              >
                {tx.asset === "gold" ? "Au" : tx.asset === "btc" ? "B" : "E"}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-forest-900">
                  {assetLabel(tx.asset)}
                </p>
                <p className="text-xs text-forest-400">
                  {new Date(tx.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm text-forest-900 tabular-nums">
                  -{formatCurrency(tx.amount)}
                </p>
                <p className="text-xs text-forest-400 tabular-nums">
                  @ {formatCurrency(tx.price, tx.asset === "gold" ? 2 : 0)}
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      <p className="text-xs text-forest-400 text-center pt-2">
        {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
