"use client";

import { useEffect, useState } from "react";
import { getPublicClient } from "@/lib/celo";
import { KOLEKTI_VAULT_ADDRESS, KOLEKTI_VAULT_ABI } from "@/lib/contracts";
import { CXAU_DECIMALS } from "@/lib/tokens";

export interface VaultExecution {
  txHash: string;
  tokenIn: string;
  amountIn: number;    // USD
  fee: number;         // USD
  cxauReceived: number; // cXAU units
  timestamp: number;   // unix seconds
}

export function useVaultHistory(address: `0x${string}` | undefined) {
  const [history, setHistory] = useState<VaultExecution[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!address || KOLEKTI_VAULT_ADDRESS === "0x0000000000000000000000000000000000000000") {
      setHistory([]);
      return;
    }

    let cancelled = false;

    async function fetchHistory() {
      setIsLoading(true);
      try {
        const client = getPublicClient();
        const currentBlock = await client.getBlockNumber();
        // Scan last ~6 months of blocks (~30 days × 6 × ~17280 blocks/day on Celo)
        const fromBlock = currentBlock - BigInt(3_110_400);

        const logs = await client.getLogs({
          address: KOLEKTI_VAULT_ADDRESS,
          event: KOLEKTI_VAULT_ABI.find((x) => "name" in x && x.name === "DCAExecuted") as any,
          args: { user: address },
          fromBlock: fromBlock > BigInt(0) ? fromBlock : BigInt(0),
          toBlock: "latest",
        });

        if (cancelled) return;

        const parsed: VaultExecution[] = logs.map((log: any) => {
          const args = log.args as {
            amountIn: bigint;
            fee: bigint;
            cXAUReceived: bigint;
            timestamp: bigint;
            tokenIn: string;
          };
          return {
            txHash: log.transactionHash,
            tokenIn: args.tokenIn,
            amountIn: Number(args.amountIn) / 1e18,
            fee: Number(args.fee) / 1e18,
            cxauReceived: Number(args.cXAUReceived) / 10 ** CXAU_DECIMALS,
            timestamp: Number(args.timestamp),
          };
        }).reverse(); // newest first

        setHistory(parsed);
      } catch {
        // Vault not deployed yet or RPC error — show empty state
        setHistory([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchHistory();
    return () => { cancelled = true; };
  }, [address]);

  return { history, isLoading };
}
