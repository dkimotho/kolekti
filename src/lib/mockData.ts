import { Transaction, PortfolioHistory, Holding, Prices } from "@/store/useKolekti";

// Seeded random for consistent mock data
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Realistic price data with volatility
function generatePriceHistory(
  basePrice: number,
  volatility: number,
  days: number,
  trend: number = 0.0003
): number[] {
  const prices: number[] = [basePrice];
  for (let i = 1; i < days; i++) {
    const change = (seededRandom(i * 137 + basePrice) - 0.48) * volatility + trend;
    prices.push(Math.max(prices[i - 1] * (1 + change), basePrice * 0.5));
  }
  return prices;
}

const DAYS = 180;

const goldPrices = generatePriceHistory(2400, 0.008, DAYS, 0.0004);
const btcPrices = generatePriceHistory(58000, 0.035, DAYS, 0.0006);
const ethPrices = generatePriceHistory(3100, 0.04, DAYS, 0.0005);

export function generateMockTransactions(
  amount: number = 50,
  allocation: { gold: number; btc: number; eth: number } = { gold: 50, btc: 30, eth: 20 }
): Transaction[] {
  const transactions: Transaction[] = [];
  const now = new Date();

  // Generate weekly DCA transactions for 6 months
  for (let week = 25; week >= 0; week--) {
    const date = new Date(now);
    date.setDate(date.getDate() - week * 7);
    const dayIndex = DAYS - week * 7;
    if (dayIndex < 0 || dayIndex >= DAYS) continue;

    const assets: Array<{ type: "gold" | "btc" | "eth"; pct: number; price: number }> = [
      { type: "gold", pct: allocation.gold, price: goldPrices[dayIndex] },
      { type: "btc", pct: allocation.btc, price: btcPrices[dayIndex] },
      { type: "eth", pct: allocation.eth, price: ethPrices[dayIndex] },
    ];

    for (const { type, pct, price } of assets) {
      if (pct <= 0) continue;
      const usdAmount = (amount * pct) / 100;
      const units = usdAmount / price;
      transactions.push({
        id: `tx-${week}-${type}`,
        date: date.toISOString(),
        amount: usdAmount,
        asset: type,
        units,
        price,
      });
    }
  }

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function calculateHoldings(transactions: Transaction[]): Holding[] {
  const holdingsMap: Record<string, Holding> = {};

  for (const tx of transactions) {
    if (!holdingsMap[tx.asset]) {
      holdingsMap[tx.asset] = { asset: tx.asset, amount: 0, costBasis: 0 };
    }
    holdingsMap[tx.asset].amount += tx.units;
    holdingsMap[tx.asset].costBasis += tx.amount;
  }

  return Object.values(holdingsMap);
}

export function generatePortfolioHistory(
  transactions: Transaction[],
  prices: { gold: number[]; btc: number[]; eth: number[] }
): PortfolioHistory[] {
  const history: PortfolioHistory[] = [];
  const now = new Date();

  for (let day = DAYS - 1; day >= 0; day--) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);
    const dayIndex = DAYS - day - 1;

    // Calculate holdings up to this date
    const txsToDate = transactions.filter(
      (tx) => new Date(tx.date).getTime() <= date.getTime()
    );

    const holdings = calculateHoldings(txsToDate);
    const invested = txsToDate.reduce((sum, tx) => sum + tx.amount, 0);

    let value = 0;
    for (const h of holdings) {
      const priceArr = h.asset === "gold" ? prices.gold : h.asset === "btc" ? prices.btc : prices.eth;
      const price = priceArr[Math.min(dayIndex, priceArr.length - 1)];
      value += h.amount * price;
    }

    if (invested > 0) {
      history.push({
        date: date.toISOString().split("T")[0],
        value: Math.round(value * 100) / 100,
        invested: Math.round(invested * 100) / 100,
      });
    }
  }

  return history;
}

export function generateProjection(
  currentValue: number,
  monthlyAmount: number,
  months: number = 12
): { month: string; projected: number; invested: number }[] {
  const data: { month: string; projected: number; invested: number }[] = [];
  let cumInvested = currentValue;
  let cumValue = currentValue;
  const now = new Date();

  for (let m = 0; m <= months; m++) {
    const date = new Date(now);
    date.setMonth(date.getMonth() + m);
    const monthStr = date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });

    if (m > 0) {
      cumInvested += monthlyAmount;
      // Approximate 8% annualized return with some variance
      const monthlyReturn = 0.08 / 12;
      const variance = (seededRandom(m * 42) - 0.4) * 0.02;
      cumValue = (cumValue + monthlyAmount) * (1 + monthlyReturn + variance);
    }

    data.push({
      month: monthStr,
      projected: Math.round(cumValue * 100) / 100,
      invested: Math.round(cumInvested * 100) / 100,
    });
  }

  return data;
}

export function getCurrentPrices(): Prices {
  return {
    gold: goldPrices[DAYS - 1],
    btc: btcPrices[DAYS - 1],
    eth: ethPrices[DAYS - 1],
    lastUpdated: new Date().toISOString(),
  };
}

export function getAssetPriceHistories() {
  return { gold: goldPrices, btc: btcPrices, eth: ethPrices };
}

export function get24hChange(asset: "gold" | "btc" | "eth"): number {
  const prices = asset === "gold" ? goldPrices : asset === "btc" ? btcPrices : ethPrices;
  const current = prices[DAYS - 1];
  const yesterday = prices[DAYS - 2];
  return ((current - yesterday) / yesterday) * 100;
}

export function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCompact(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return formatCurrency(value);
}

export function assetLabel(asset: "gold" | "btc" | "eth"): string {
  return { gold: "Gold (cXAU)", btc: "Bitcoin", eth: "Ethereum" }[asset];
}

export function assetColor(asset: "gold" | "btc" | "eth"): string {
  return { gold: "#C9A84C", btc: "#F7931A", eth: "#627EEA" }[asset];
}
