import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  strategies: defineTable({
    walletAddress: v.string(),
    amount: v.number(),
    stablecoin: v.string(),
    frequency: v.string(),
    allocations: v.object({
      gold: v.number(),
      btc: v.number(),
      eth: v.number(),
    }),
    isActive: v.boolean(),
    createdAt: v.number(),
    nextExecutionAt: v.number(),
  }).index("by_wallet", ["walletAddress"]),

  executions: defineTable({
    walletAddress: v.string(),
    strategyId: v.id("strategies"),
    amount: v.number(),
    stablecoin: v.string(),
    allocations: v.object({
      gold: v.number(),
      btc: v.number(),
      eth: v.number(),
    }),
    txHash: v.optional(v.string()),
    status: v.string(),
    executedAt: v.number(),
    priceAtExecution: v.object({
      gold: v.number(),
      btc: v.number(),
      eth: v.number(),
    }),
  }).index("by_wallet", ["walletAddress"]),
});
