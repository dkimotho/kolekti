import { createPublicClient, createWalletClient, custom, http, parseAbi, formatUnits, parseUnits, defineChain } from "viem";
import { SUPPORTED_STABLECOINS, type StablecoinSymbol } from "./tokens";

// Celo Sepolia Testnet (Chain ID: 44787)
export const celoSepolia = defineChain({
  id: 44787,
  name: "Celo Sepolia",
  nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://alfajores-forno.celo-testnet.org"] },
  },
  blockExplorers: {
    default: { name: "Celoscan", url: "https://alfajores.celoscan.io" },
  },
  testnet: true,
});

// Contract addresses on Celo Sepolia testnet
export const ADDRESSES = {
  // Mento Broker for swaps
  broker: "0xB3a1BF50e14Be7e8E01a9E2AE1e732e0aB40e496" as `0x${string}`,
  // cXAU — placeholder, would be the actual cXAU address on Celo
  cXAU: "0x0000000000000000000000000000000000000000" as `0x${string}`,
  // Kolekti DCA contract (to be deployed on Celo Sepolia)
  kolektiDCA: "0x0000000000000000000000000000000000000000" as `0x${string}`,
};

const ERC20_ABI = parseAbi([
  "function balanceOf(address owner) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
]);

export function getPublicClient() {
  return createPublicClient({
    chain: celoSepolia,
    transport: http(),
  });
}

export function getWalletClient() {
  if (typeof window === "undefined" || !window.ethereum) return null;

  return createWalletClient({
    chain: celoSepolia,
    transport: custom(window.ethereum),
  });
}

export async function getStableBalance(
  address: `0x${string}`,
  stablecoin: StablecoinSymbol = "USDm"
): Promise<number> {
  const client = getPublicClient();
  const tokenConfig = SUPPORTED_STABLECOINS[stablecoin];

  try {
    const balance = await client.readContract({
      address: tokenConfig.address,
      abi: ERC20_ABI,
      functionName: "balanceOf",
      args: [address],
    });

    return parseFloat(formatUnits(balance, tokenConfig.decimals));
  } catch {
    return 0;
  }
}

export async function approveStablecoin(
  address: `0x${string}`,
  spender: `0x${string}`,
  amount: number,
  stablecoin: StablecoinSymbol = "USDm"
): Promise<`0x${string}` | null> {
  const walletClient = getWalletClient();
  if (!walletClient) return null;

  const tokenConfig = SUPPORTED_STABLECOINS[stablecoin];
  const amountWei = parseUnits(amount.toString(), tokenConfig.decimals);

  try {
    const hash = await walletClient.writeContract({
      account: address,
      address: tokenConfig.address,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [spender, amountWei],
    });

    return hash;
  } catch {
    return null;
  }
}

// Placeholder for actual Mento swap — would call Mento Broker in production
export async function executeDCASwap(
  address: `0x${string}`,
  amountUSD: number,
  _asset: "gold" | "btc" | "eth",
  stablecoin: StablecoinSymbol = "USDm"
): Promise<{ hash: string; success: boolean; message: string }> {
  // For hackathon demo: simulate the swap
  // In production, this would:
  // 1. Check allowance
  // 2. Approve stablecoin if needed
  // 3. Call Mento Broker.swapIn() for stablecoin -> cXAU

  const walletClient = getWalletClient();
  if (!walletClient) {
    return { hash: "", success: false, message: "No wallet connected" };
  }

  try {
    const tokenConfig = SUPPORTED_STABLECOINS[stablecoin];
    const amountWei = parseUnits(amountUSD.toString(), tokenConfig.decimals);

    const hash = await walletClient.writeContract({
      account: address,
      address: tokenConfig.address,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [ADDRESSES.broker, amountWei],
    });

    return {
      hash,
      success: true,
      message: `Approved ${amountUSD} ${stablecoin} for DCA swap`,
    };
  } catch (error: any) {
    return {
      hash: "",
      success: false,
      message: error?.message || "Transaction failed",
    };
  }
}
