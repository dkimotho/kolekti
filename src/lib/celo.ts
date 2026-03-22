// Celo Mainnet — chain ID 42220
// All blockchain interactions go through the KolektiVault contract.
// Direct Mento calls are not made from the frontend.

import { createPublicClient, http, formatUnits } from "viem";
import { celo } from "wagmi/chains";
import { erc20Abi } from "viem";
import { CXAU_ADDRESS, CXAU_DECIMALS, SUPPORTED_STABLECOINS, type StablecoinSymbol } from "./tokens";

export function getPublicClient() {
  return createPublicClient({
    chain: celo,
    transport: http("https://forno.celo.org"),
  });
}

/** Read a stablecoin balance for an address. Returns 0 on error. */
export async function getStableBalance(
  address: `0x${string}`,
  stablecoin: StablecoinSymbol = "USDm"
): Promise<number> {
  const client = getPublicClient();
  const tokenConfig = SUPPORTED_STABLECOINS[stablecoin];

  try {
    const balance = await client.readContract({
      address: tokenConfig.address,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [address],
    });
    return parseFloat(formatUnits(balance, tokenConfig.decimals));
  } catch {
    return 0;
  }
}

/** Read cXAU balance for an address. Returns 0 on error. */
export async function getCXAUBalance(address: `0x${string}`): Promise<number> {
  const client = getPublicClient();
  try {
    const balance = await client.readContract({
      address: CXAU_ADDRESS,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [address],
    });
    return parseFloat(formatUnits(balance, CXAU_DECIMALS));
  } catch {
    return 0;
  }
}
