// execute.ts — DCA execution via KolektiVault
// All transactions go through the vault. No direct Mento calls from frontend.

import { getWalletClient, getPublicClient } from "@wagmi/core";
import { parseUnits, erc20Abi } from "viem";
import { config } from "./wagmi";
import { KOLEKTI_VAULT_ADDRESS, KOLEKTI_VAULT_ABI } from "./contracts";
import { TOKENS, type StablecoinSymbol } from "./tokens";

export const FEE_USD = 0.05; // $0.05 service fee, matches contract FEE_USD constant

export interface ExecuteDCAParams {
  tokenSymbol: StablecoinSymbol;
  amountIn: number;       // user's investment amount, EXCLUDING fee
  slippageBps?: number;   // default 50 = 0.5%
}

export interface ExecuteDCAResult {
  hash: `0x${string}`;
  cxauReceived?: bigint;
}

export class DCAError extends Error {
  constructor(
    message: string,
    public readonly userMessage: string
  ) {
    super(message);
    this.name = "DCAError";
  }
}

/** Execute one DCA round through KolektiVault.
 *
 *  Steps:
 *  1. ERC-20 approve vault for amountIn + $0.05 fee
 *  2. Call vault.executeDCA() — vault handles fee deduction + Mento swap
 */
export async function executeDCA({
  tokenSymbol,
  amountIn,
  slippageBps = 50,
}: ExecuteDCAParams): Promise<ExecuteDCAResult> {
  if (KOLEKTI_VAULT_ADDRESS === "0x0000000000000000000000000000000000000000") {
    throw new DCAError(
      "Vault not deployed",
      "The Kolekti contract is not yet deployed. Check back soon."
    );
  }

  const token = TOKENS[tokenSymbol];
  const totalAmount = amountIn + FEE_USD;
  const amountInWei = parseUnits(totalAmount.toFixed(token.decimals), token.decimals);

  // Minimum cXAU out — set to 0 for now; proper slippage requires on-chain price quote
  const amountOutMin = BigInt(0);

  let walletClient: Awaited<ReturnType<typeof getWalletClient>>;
  let publicClient: Awaited<ReturnType<typeof getPublicClient>>;

  try {
    walletClient = await getWalletClient(config);
    publicClient = getPublicClient(config);
  } catch {
    throw new DCAError("No wallet", "No wallet connected. Open the app inside MiniPay.");
  }

  if (!walletClient) {
    throw new DCAError("No wallet", "No wallet connected. Open the app inside MiniPay.");
  }

  // Step 1 — Approve
  let approveTx: `0x${string}`;
  try {
    approveTx = await walletClient.writeContract({
      address: token.address,
      abi: erc20Abi,
      functionName: "approve",
      args: [KOLEKTI_VAULT_ADDRESS, amountInWei],
    });
  } catch (err: any) {
    if (err?.code === 4001 || err?.message?.includes("rejected")) {
      throw new DCAError("User rejected approve", "Transaction cancelled.");
    }
    throw new DCAError(err?.message ?? "approve failed", "Approval failed. Check your balance.");
  }

  await publicClient.waitForTransactionReceipt({ hash: approveTx });

  // Step 2 — Execute DCA via vault
  let dcaTx: `0x${string}`;
  try {
    dcaTx = await walletClient.writeContract({
      address: KOLEKTI_VAULT_ADDRESS,
      abi: KOLEKTI_VAULT_ABI,
      functionName: "executeDCA",
      args: [token.address, amountInWei, amountOutMin, true],
    });
  } catch (err: any) {
    if (err?.code === 4001 || err?.message?.includes("rejected")) {
      throw new DCAError("User rejected swap", "Transaction cancelled.");
    }
    if (err?.message?.includes("insufficient")) {
      throw new DCAError("Insufficient balance", "Your balance is too low for this investment amount.");
    }
    if (err?.message?.includes("slippage") || err?.message?.includes("amountOutMin")) {
      throw new DCAError("Slippage", "Price moved too much. Try a smaller amount.");
    }
    if (err?.message?.includes("network") || err?.message?.includes("timeout")) {
      throw new DCAError("Network error", "Connection failed. Check you are on Celo mainnet.");
    }
    throw new DCAError(err?.message ?? "swap failed", "Transaction failed. Please try again.");
  }

  const receipt = await publicClient.waitForTransactionReceipt({ hash: dcaTx });

  // Parse cXAU received from DCAExecuted event
  let cxauReceived: bigint | undefined;
  for (const log of receipt.logs) {
    try {
      // DCAExecuted topic: keccak256("DCAExecuted(address,address,uint256,uint256,uint256,uint256,uint256)")
      if (log.topics[0] === "0x" + "dca_executed_topic_placeholder") {
        // In production: decode log.data to get cXAUReceived
        // For now, receipt confirmation is sufficient
      }
    } catch { /* ignore decode errors */ }
  }

  return { hash: dcaTx, cxauReceived };
}
