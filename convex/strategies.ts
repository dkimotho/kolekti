import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Save or update a strategy for a wallet
export const saveStrategy = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("strategies")
      .withIndex("by_wallet", (q) => q.eq("walletAddress", args.walletAddress))
      .first();

    const now = Date.now();
    const frequencyMs: Record<string, number> = {
      daily: 86400000,
      weekly: 604800000,
      monthly: 2592000000,
    };
    const nextExecution = now + (frequencyMs[args.frequency] || 604800000);

    if (existing) {
      await ctx.db.patch(existing._id, {
        amount: args.amount,
        stablecoin: args.stablecoin,
        frequency: args.frequency,
        allocations: args.allocations,
        isActive: args.isActive,
        nextExecutionAt: nextExecution,
      });
      return existing._id;
    }

    return await ctx.db.insert("strategies", {
      walletAddress: args.walletAddress,
      amount: args.amount,
      stablecoin: args.stablecoin,
      frequency: args.frequency,
      allocations: args.allocations,
      isActive: args.isActive,
      createdAt: now,
      nextExecutionAt: nextExecution,
    });
  },
});

// Get active strategy for a wallet
export const getStrategy = query({
  args: { walletAddress: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("strategies")
      .withIndex("by_wallet", (q) => q.eq("walletAddress", args.walletAddress))
      .first();
  },
});

// Log a DCA execution
export const logExecution = mutation({
  args: {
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
    priceAtExecution: v.object({
      gold: v.number(),
      btc: v.number(),
      eth: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("executions", {
      walletAddress: args.walletAddress,
      strategyId: args.strategyId,
      amount: args.amount,
      stablecoin: args.stablecoin,
      allocations: args.allocations,
      txHash: args.txHash,
      status: args.status,
      executedAt: Date.now(),
      priceAtExecution: args.priceAtExecution,
    });
  },
});

// Get execution history for a wallet (last 50)
export const getExecutionHistory = query({
  args: { walletAddress: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("executions")
      .withIndex("by_wallet", (q) => q.eq("walletAddress", args.walletAddress))
      .order("desc")
      .take(50);
  },
});
