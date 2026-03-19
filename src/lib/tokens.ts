// Supported stablecoins for Kolekti DCA
// MiniPay natively supports USDT, USDC, and USDm
// Mento has migrated from cUSD to USDm as primary USD stablecoin

export const SUPPORTED_STABLECOINS = {
  USDm: {
    symbol: "USDm" as const,
    name: "Mento Dollar",
    // Celo Sepolia testnet — USDm (Mento USD)
    address: "0x653fECAD40179aE91e2b5c4fBe1Bf034FF843C56" as `0x${string}`,
    decimals: 18,
    icon: "🟡",
    primary: true,
  },
  USDT: {
    symbol: "USDT" as const,
    name: "Tether USD",
    // Celo Sepolia USDT
    address: "0x1E0433C1769271ECcF4CFF9Ac8d56a11b908E7B1" as `0x${string}`,
    decimals: 6,
    icon: "💚",
  },
  USDC: {
    symbol: "USDC" as const,
    name: "USD Coin",
    // Celo Sepolia USDC
    address: "0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B" as `0x${string}`,
    decimals: 6,
    icon: "🔵",
  },
} as const;

export type StablecoinSymbol = keyof typeof SUPPORTED_STABLECOINS;

export const DEFAULT_STABLECOIN: StablecoinSymbol = "USDm";

export function getStablecoinConfig(symbol: StablecoinSymbol) {
  return SUPPORTED_STABLECOINS[symbol];
}

export function getStablecoinDecimals(symbol: StablecoinSymbol): number {
  return SUPPORTED_STABLECOINS[symbol].decimals;
}
