"use client";

import { useEffect, useState } from "react";

// Gold price in USD — fetched from CoinGecko public API (no key required)
// cXAU tracks XAU (gold) price 1:1 via Mento
const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=gold&vs_currencies=usd";

// Fallback price if API is unavailable
const FALLBACK_PRICE = 2650;

export interface GoldPrice {
  priceUSD: number;
  isLoading: boolean;
  lastUpdated: string | null;
}

export function useGoldPrice(): GoldPrice {
  const [priceUSD, setPriceUSD] = useState<number>(FALLBACK_PRICE);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchPrice() {
      try {
        const res = await fetch(COINGECKO_URL);
        if (!res.ok) throw new Error("price fetch failed");
        const json = await res.json();
        const price = json?.gold?.usd as number | undefined;
        if (price && !cancelled) {
          setPriceUSD(price);
          setLastUpdated(new Date().toISOString());
        }
      } catch {
        // Keep fallback price — don't show error to user
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchPrice();

    // Refresh every 5 minutes
    const interval = setInterval(fetchPrice, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { priceUSD, isLoading, lastUpdated };
}
