// Fonbnk payment link generator for Phase 2 M-PESA onramp
import type { StablecoinSymbol } from "./tokens";

interface FonbnkPaymentParams {
  amount: number;
  currency: "KES" | "NGN" | "GHS" | "TZS";
  walletAddress: string;
  chain: "celo";
  stablecoin?: StablecoinSymbol;
}

export function generateFonbnkPaymentLink(params: FonbnkPaymentParams): string {
  // Placeholder — in production, this would generate a real Fonbnk payment link
  // via their API: https://docs.fonbnk.com
  const baseUrl = "https://fonbnk.com/pay";
  const searchParams = new URLSearchParams({
    amount: params.amount.toString(),
    currency: params.currency,
    wallet: params.walletAddress,
    chain: params.chain,
    token: params.stablecoin || "USDm",
  });

  return `${baseUrl}?${searchParams.toString()}`;
}

export function getExchangeRate(currency: "KES" | "NGN" | "GHS" | "TZS"): number {
  // Approximate exchange rates to USD
  const rates: Record<string, number> = {
    KES: 153,
    NGN: 1580,
    GHS: 15.5,
    TZS: 2650,
  };
  return rates[currency] || 1;
}
