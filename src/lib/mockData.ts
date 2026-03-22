// mockData.ts — DEPRECATED
// All mock/demo data has been deleted. This file exists only to surface stale imports.
// Migrate all imports to @/lib/format

export { formatCurrency, formatCompact, formatGold, generateProjection } from "./format";

export function generateMockTransactions(): never {
  throw new Error("[Kolekti] generateMockTransactions — mock data removed");
}
export function calculateHoldings(): never {
  throw new Error("[Kolekti] calculateHoldings — mock data removed");
}
export function generatePortfolioHistory(): never {
  throw new Error("[Kolekti] generatePortfolioHistory — mock data removed");
}
export function getAssetPriceHistories(): never {
  throw new Error("[Kolekti] getAssetPriceHistories — mock data removed");
}
export function getCurrentPrices(): never {
  throw new Error("[Kolekti] getCurrentPrices — mock data removed");
}
export function get24hChange(): never {
  throw new Error("[Kolekti] get24hChange — mock data removed");
}
export function assetLabel(): never {
  throw new Error("[Kolekti] assetLabel — mock data removed");
}
export function assetColor(): never {
  throw new Error("[Kolekti] assetColor — mock data removed");
}
