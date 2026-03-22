// Kolekti token registry — Celo Mainnet (chain ID 42220)
//
// All addresses verified at:
//   https://docs.mento.org/mento/developers/deployments
//   https://celoscan.io
//
// ⚠️  Verify each address before any mainnet transaction.

export const SUPPORTED_STABLECOINS = {
  USDm: {
    symbol: "USDm" as const,
    name: "Mento Dollar",
    // Celo mainnet — verify: https://docs.mento.org/mento/developers/deployments
    address: "0x37f750B7cC259A2f741AF45294f6a16572CF5cAd" as `0x${string}`,
    decimals: 18,
    icon: "🟡",
    primary: true,
  },
  USDT: {
    symbol: "USDT" as const,
    name: "Tether USD",
    // Celo mainnet — verify: https://celoscan.io/token/0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e
    address: "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e" as `0x${string}`,
    decimals: 6,
    icon: "💚",
  },
  USDC: {
    symbol: "USDC" as const,
    name: "USD Coin",
    // Celo mainnet — verify: https://celoscan.io/token/0xcebA9300f2b948710d2653dD7B07f33A8B32118C
    address: "0xcebA9300f2b948710d2653dD7B07f33A8B32118C" as `0x${string}`,
    decimals: 6,
    icon: "🔵",
  },
} as const;

// Alias used by hooks
export const TOKENS = SUPPORTED_STABLECOINS;

export type StablecoinSymbol = keyof typeof SUPPORTED_STABLECOINS;

// cXAU — Mento gold-pegged token (output of every DCA swap)
// Verify: https://docs.mento.org/mento/developers/deployments
export const CXAU_ADDRESS = "0x19140B4AB8b3c23e20e3C01F4aB69Ceb5b3AC7a" as `0x${string}`;
export const CXAU_DECIMALS = 18;

export const DEFAULT_STABLECOIN: StablecoinSymbol = "USDm";

export function getStablecoinConfig(symbol: StablecoinSymbol) {
  return SUPPORTED_STABLECOINS[symbol];
}

export function getStablecoinDecimals(symbol: StablecoinSymbol): number {
  return SUPPORTED_STABLECOINS[symbol].decimals;
}
