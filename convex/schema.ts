import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Four-asset allocation object — all fields 0–100, must sum to 100
const allocationsV = v.object({
  gold: v.number(),
  btc:  v.number(),
  eth:  v.number(),
  usd:  v.number(), // USD savings via Kiln/Aave — added in v2
});

const pricesV = v.object({
  gold: v.number(),
  btc:  v.number(),
  eth:  v.number(),
  usd:  v.number(),
});

export default defineSchema({
  strategies: defineTable({
    walletAddress:    v.string(),
    amount:           v.number(),
    stablecoin:       v.string(),
    frequency:        v.string(),
    allocations:      allocationsV,
    isActive:         v.boolean(),
    createdAt:        v.number(),
    nextExecutionAt:  v.number(),
  }).index("by_wallet", ["walletAddress"]),

  executions: defineTable({
    walletAddress:     v.string(),
    strategyId:        v.id("strategies"),
    amount:            v.number(),
    stablecoin:        v.string(),
    allocations:       allocationsV,
    txHash:            v.optional(v.string()),
    status:            v.string(),  // "pending" | "complete" | "failed"
    executedAt:        v.number(),
    priceAtExecution:  pricesV,
    // Per-asset tx hashes (each swap can have its own hash)
    txHashGold:  v.optional(v.string()),
    txHashBtc:   v.optional(v.string()),
    txHashEth:   v.optional(v.string()),
    txHashUsd:   v.optional(v.string()),
  }).index("by_wallet", ["walletAddress"]),
});
