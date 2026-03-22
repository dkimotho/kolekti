"use client";

import { useAccount, useReadContracts } from "wagmi";
import { erc20Abi } from "viem";
import { TOKENS, type StablecoinSymbol } from "@/lib/tokens";

// Priority order: USDm first (Mento-native), then USDT, then USDC
const PRIORITY: StablecoinSymbol[] = ["USDm", "USDT", "USDC"];

// Minimum balance to be considered usable (must exceed $0.05 fee)
const MIN_USABLE = 0.06;

export interface ActiveStablecoin {
  token: StablecoinSymbol | null;
  balance: number;
  isLoading: boolean;
  refetch: () => void;
}

export function useActiveStablecoin(): ActiveStablecoin {
  const { address } = useAccount();

  const contracts = PRIORITY.map((symbol) => ({
    address: TOKENS[symbol].address as `0x${string}`,
    abi: erc20Abi,
    functionName: "balanceOf" as const,
    args: [address!] as [`0x${string}`],
  }));

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
    query: {
      enabled: !!address,
      refetchInterval: 30_000,
    },
  });

  if (!address) return { token: null, balance: 0, isLoading: false, refetch };
  if (isLoading || !data) return { token: null, balance: 0, isLoading: true, refetch };

  for (let i = 0; i < PRIORITY.length; i++) {
    const raw = data[i]?.result as bigint | undefined;
    const symbol = PRIORITY[i];
    const decimals = TOKENS[symbol].decimals;
    const balance = raw ? Number(raw) / 10 ** decimals : 0;

    if (balance >= MIN_USABLE) {
      return { token: symbol, balance, isLoading: false, refetch };
    }
  }

  return { token: null, balance: 0, isLoading: false, refetch };
}
