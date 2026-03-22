"use client";

import { useAccount, useReadContracts } from "wagmi";
import { erc20Abi } from "viem";
import { TOKENS, CXAU_ADDRESS, CXAU_DECIMALS } from "@/lib/tokens";

const STABLECOINS = Object.values(TOKENS);

export interface WalletBalances {
  USDm: number;
  USDT: number;
  USDC: number;
  cXAU: number;
  isLoading: boolean;
  refetch: () => void;
}

export function useWalletBalances(): WalletBalances {
  const { address } = useAccount();

  const stablecoinContracts = STABLECOINS.map((token) => ({
    address: token.address as `0x${string}`,
    abi: erc20Abi,
    functionName: "balanceOf" as const,
    args: [address!] as [`0x${string}`],
  }));

  const cxauContract = {
    address: CXAU_ADDRESS,
    abi: erc20Abi,
    functionName: "balanceOf" as const,
    args: [address!] as [`0x${string}`],
  };

  const { data, isLoading, refetch } = useReadContracts({
    contracts: [...stablecoinContracts, cxauContract],
    query: {
      enabled: !!address,
      refetchInterval: 30_000,
    },
  });

  if (!address || isLoading || !data) {
    return { USDm: 0, USDT: 0, USDC: 0, cXAU: 0, isLoading: !!address && isLoading, refetch };
  }

  const [usdmRaw, usdtRaw, usdcRaw, cxauRaw] = data;

  const parse = (raw: typeof usdmRaw, decimals: number) => {
    const val = raw?.result as bigint | undefined;
    return val ? Number(val) / 10 ** decimals : 0;
  };

  return {
    USDm:  parse(usdmRaw, 18),
    USDT:  parse(usdtRaw,  6),
    USDC:  parse(usdcRaw,  6),
    cXAU:  parse(cxauRaw, CXAU_DECIMALS),
    isLoading: false,
    refetch,
  };
}
