// kiln.ts — Kiln USD yield integration (Aave on Celo mainnet)
//
// STATUS: STUBBED — Kiln's public API docs for the MiniPay/Celo integration
// are not publicly available at time of implementation (2026-03).
// The Kiln MiniPay product (kiln.fi) earns yield on USDT via Aave on Celo.
//
// TO ACTIVATE:
//   1. Contact Kiln at https://www.kiln.fi to get API credentials
//   2. Replace all TODO: INSERT ENDPOINT comments with real URLs
//   3. Set KILN_API_KEY in .env.local
//   4. Verify the deposit contract address on Celo mainnet
//
// The UI is fully wired — only the API calls need filling in.

import type { WalletClient } from "viem";

const KILN_API_BASE = process.env.NEXT_PUBLIC_KILN_API_BASE ?? "https://api.kiln.fi/v1";
const KILN_API_KEY  = process.env.KILN_API_KEY ?? "";

// USDT on Celo mainnet (the yield-bearing asset)
const USDT_CELO = "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e";

// USDm address for MiniPay feeCurrency
const USDM_ADDRESS = "0x37f750B7cC259A2f741AF45294f6a16572CF5cAd";

export interface KilnDepositParams {
  walletAddress: string;
  tokenAddress: string;    // USDT on Celo
  amountWei: bigint;
  walletClient: WalletClient;
}

export interface KilnPosition {
  principal: number;       // USDT deposited
  yield: number;           // accrued yield
  totalValue: number;
  apy: number;
}

/** Deposit stablecoins into Kiln's Aave yield product on Celo.
 *
 *  TODO: Replace stubbed implementation once Kiln API credentials obtained.
 *  Contact: https://www.kiln.fi */
export async function kilnDeposit(params: KilnDepositParams): Promise<string> {
  if (!KILN_API_KEY) {
    // Fallback: open Kiln MiniPay mini app URL
    // TODO: INSERT correct Kiln MiniPay mini app URL
    throw new KilnError(
      "Kiln API key not configured",
      "USD Savings via Kiln is not yet active. Your USD allocation will be held in your wallet."
    );
  }

  // TODO: INSERT ENDPOINT — verify at https://docs.kiln.fi
  const res = await fetch(`${KILN_API_BASE}/defi/celo/deposit`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KILN_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      account_id: params.walletAddress,
      token:      USDT_CELO,
      amount:     params.amountWei.toString(),
      protocol:   "aave",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new KilnError(`Kiln API error: ${err}`, "USD deposit failed. Please try again.");
  }

  const { transaction } = await res.json();

  // Submit via MiniPay-compatible transaction format
  // @ts-ignore — Celo-specific feeCurrency not in viem types; account inferred from walletClient
  const txHash = await params.walletClient.sendTransaction({
    account: params.walletClient.account,
    to:      transaction.to,
    data:    transaction.data,
    value:   BigInt(transaction.value ?? 0),
    type:    "legacy",
    feeCurrency: USDM_ADDRESS,
  } as any);

  return txHash;
}

/** Fetch current Aave/Celo yield rate from Kiln.
 *  Returns a hardcoded fallback (≈ 3.5%) if API not configured. */
export async function kilnGetApy(): Promise<number> {
  if (!KILN_API_KEY) {
    return 3.5; // realistic Aave/Celo USDT APY estimate
  }

  try {
    // TODO: INSERT ENDPOINT — verify at https://docs.kiln.fi
    const res = await fetch(`${KILN_API_BASE}/defi/celo/yields?protocol=aave`, {
      headers: { Authorization: `Bearer ${KILN_API_KEY}` },
    });
    if (!res.ok) return 3.5;
    const data = await res.json();
    return (data?.apy as number) ?? 3.5;
  } catch {
    return 3.5;
  }
}

/** Fetch user's current Kiln position (principal + accrued yield).
 *  Returns zeros if API not configured or user has no position. */
export async function kilnGetPosition(walletAddress: string): Promise<KilnPosition> {
  const empty: KilnPosition = { principal: 0, yield: 0, totalValue: 0, apy: 3.5 };

  if (!KILN_API_KEY || !walletAddress) return empty;

  try {
    // TODO: INSERT ENDPOINT — verify at https://docs.kiln.fi
    const res = await fetch(
      `${KILN_API_BASE}/defi/celo/positions?account=${walletAddress}&protocol=aave`,
      { headers: { Authorization: `Bearer ${KILN_API_KEY}` } }
    );
    if (!res.ok) return empty;
    const data = await res.json();
    const position = data?.positions?.[0];
    if (!position) return empty;
    return {
      principal:  Number(position.principal ?? 0),
      yield:      Number(position.earned_rewards ?? 0),
      totalValue: Number(position.balance ?? 0),
      apy:        Number(position.apy ?? 3.5),
    };
  } catch {
    return empty;
  }
}

export class KilnError extends Error {
  constructor(message: string, public readonly userMessage: string) {
    super(message);
    this.name = "KilnError";
  }
}
