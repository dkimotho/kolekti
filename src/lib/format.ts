// Formatting utilities — no mock data, no fake prices

export function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return formatCurrency(value);
}

export function formatGold(units: number): string {
  return `${units.toFixed(6)} cXAU`;
}

/** Generate a deterministic 12-month projection for the strategy preview.
 *  This is a planning aid — not historical performance data. */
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
      // ~8% annualised return assumption for projection display
      const monthlyReturn = 0.08 / 12;
      cumValue = (cumValue + monthlyAmount) * (1 + monthlyReturn);
    }

    data.push({
      month: monthStr,
      projected: Math.round(cumValue * 100) / 100,
      invested: Math.round(cumInvested * 100) / 100,
    });
  }

  return data;
}
