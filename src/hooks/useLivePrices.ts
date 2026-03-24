"use client";

import { useEffect, useState } from "react";

// CoinGecko IDs for each asset (gold = XAU)
const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=gold,bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true";

export interface AssetPrices {
  gold:  number;
  btc:   number;
  eth:   number;
  usd:   number; // stablecoin — always 1
  isLoading: boolean;
  lastUpdated: string | null;
  // 24h change % per asset
  change24h: {
    gold: number;
    btc:  number;
    eth:  number;
    usd:  number;
  };
}

const FALLBACK: AssetPrices = {
  gold:  2650,
  btc:   95000,
  eth:   3500,
  usd:   1,
  isLoading: false,
  lastUpdated: null,
  change24h: { gold: 0, btc: 0, eth: 0, usd: 0 },
};

export function useLivePrices(): AssetPrices {
  const [prices, setPrices] = useState<AssetPrices>({ ...FALLBACK, isLoading: true });

  useEffect(() => {
    let cancelled = false;

    async function fetch_() {
      try {
        const res = await fetch(COINGECKO_URL);
        if (!res.ok) throw new Error("price fetch failed");
        const data = await res.json();

        if (!cancelled) {
          setPrices({
            gold:  data?.gold?.usd      ?? FALLBACK.gold,
            btc:   data?.bitcoin?.usd   ?? FALLBACK.btc,
            eth:   data?.ethereum?.usd  ?? FALLBACK.eth,
            usd:   1,
            isLoading: false,
            lastUpdated: new Date().toISOString(),
            change24h: {
              gold: data?.gold?.usd_24h_change      ?? 0,
              btc:  data?.bitcoin?.usd_24h_change   ?? 0,
              eth:  data?.ethereum?.usd_24h_change  ?? 0,
              usd:  0,
            },
          });
        }
      } catch {
        if (!cancelled) {
          setPrices((prev) => ({ ...prev, isLoading: false }));
        }
      }
    }

    fetch_();
    const interval = setInterval(fetch_, 5 * 60 * 1000); // refresh every 5 min
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return prices;
}
