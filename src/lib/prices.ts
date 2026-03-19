import { Prices } from "@/store/useKolekti";

const COINGECKO_API = "https://api.coingecko.com/api/v3";

export async function fetchLivePrices(): Promise<Prices> {
  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true`,
      { next: { revalidate: 30 } }
    );

    if (!response.ok) throw new Error("CoinGecko API error");

    const data = await response.json();

    // For gold price, use a fixed recent price since free APIs are limited
    // In production, this would come from Mento/Redstone oracle
    const goldPrice = 2650;

    return {
      gold: goldPrice,
      btc: data.bitcoin?.usd ?? 67000,
      eth: data.ethereum?.usd ?? 3500,
      lastUpdated: new Date().toISOString(),
    };
  } catch {
    // Fallback to reasonable defaults
    return {
      gold: 2650,
      btc: 67000,
      eth: 3500,
      lastUpdated: new Date().toISOString(),
    };
  }
}

export function usePriceRefresh(
  setPrices: (prices: Partial<Prices>) => void,
  intervalMs: number = 30000
) {
  if (typeof window === "undefined") return;

  const refresh = async () => {
    const prices = await fetchLivePrices();
    setPrices(prices);
  };

  refresh();
  const id = setInterval(refresh, intervalMs);
  return () => clearInterval(id);
}
