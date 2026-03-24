// Four-asset portfolio config
// Gold and USD have on-Celo routes; BTC and ETH go cross-chain via Squid.

export const ASSETS = {
  Gold: {
    key: "gold" as const,
    label: "Gold",
    subtitle: "XAUt0 — Tether Gold",
    description: "Physical gold in Swiss vaults, tokenised 1:1",
    color: "#C9A84C",
    squidRoute: "https://xaut.minipay.squidrouter.com/",
    icon: "🥇",
  },
  BTC: {
    key: "btc" as const,
    label: "Bitcoin",
    subtitle: "BTC",
    description: "The world's leading digital store of value",
    color: "#F7931A",
    squidRoute: "https://btc.minipay.squidrouter.com/",
    icon: "₿",
  },
  ETH: {
    key: "eth" as const,
    label: "Ethereum",
    subtitle: "ETH",
    description: "The world's programmable money layer",
    color: "#627EEA",
    squidRoute: "https://eth.minipay.squidrouter.com/",
    icon: "Ξ",
  },
  USD: {
    key: "usd" as const,
    label: "USD Savings",
    subtitle: "USDT via Kiln × Aave",
    description: "Earn yield on your dollars — flexible, no lockup",
    color: "#26A17B",
    // TODO: replace with Kiln deposit URL once credentials obtained
    kilnProtocol: "aave-celo",
    icon: "$",
  },
} as const;

export type AssetKey = keyof typeof ASSETS;
export const ASSET_KEYS: AssetKey[] = ["Gold", "BTC", "ETH", "USD"];

export interface Allocations {
  gold: number; // 0–100
  btc:  number;
  eth:  number;
  usd:  number; // USD savings via Kiln/Aave
}

export const DEFAULT_ALLOCATIONS: Allocations = {
  gold: 40,
  btc:  20,
  eth:  20,
  usd:  20,
};

/** Map AssetKey → allocations field name */
export function assetKeyToField(key: AssetKey): keyof Allocations {
  return ASSETS[key].key as keyof Allocations;
}

/** Rebalance allocations when one slider moves.
 *  Distributes the delta proportionally across all other non-zero assets.
 *  Always returns a total of exactly 100. */
export function rebalance(
  current: Allocations,
  changedKey: AssetKey,
  newValue: number
): Allocations {
  const field = assetKeyToField(changedKey);
  const clamped = Math.max(0, Math.min(100, Math.round(newValue)));
  const delta = clamped - current[field];

  const otherKeys = ASSET_KEYS.filter((k) => k !== changedKey);
  const otherFields = otherKeys.map(assetKeyToField);
  const activeOthers = otherFields.filter((f) => current[f] > 0);

  const totalOthers = activeOthers.reduce((s, f) => s + current[f], 0);

  const updated: Allocations = { ...current, [field]: clamped };

  if (totalOthers > 0 && delta !== 0) {
    activeOthers.forEach((f) => {
      const proportion = current[f] / totalOthers;
      updated[f] = Math.max(0, Math.round(current[f] - delta * proportion));
    });
  }

  // Fix rounding drift — always land on exactly 100
  const total = (Object.keys(updated) as (keyof Allocations)[]).reduce(
    (s, f) => s + updated[f],
    0
  );
  const diff = 100 - total;
  if (diff !== 0) {
    // Absorb rounding error into the largest active non-changed field
    const target = activeOthers.sort((a, b) => updated[b] - updated[a])[0];
    if (target) updated[target] = Math.max(0, updated[target] + diff);
  }

  return updated;
}
