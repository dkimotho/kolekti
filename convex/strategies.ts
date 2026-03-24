import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const allocationsV = v.object({
  gold: v.number(),
  btc:  v.number(),
  eth:  v.number(),
  usd:  v.number(),
});

const pricesV = v.object({
  gold: v.number(),
  btc:  v.number(),
  eth:  v.number(),
  usd:  v.number(),
});

// Save or update a strategy for a wallet
export const saveStrategy = mutation({
  args: {
    walletAddress: v.string(),
    amount:        v.number(),
    stablecoin:    v.string(),
    frequency:     v.string(),
    allocations:   allocationsV,
    isActive:      v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("strategies")
      .withIndex("by_wallet", (q) => q.eq("walletAddress", args.walletAddress))
      .first();

    const now = Date.now();
    const frequencyMs: Record<string, number> = {
      daily:   86_400_000,
      weekly:  604_800_000,
      monthly: 2_592_000_000,
    };
    const nextExecution = now + (frequencyMs[args.frequency] ?? 604_800_000);

    if (existing) {
      await ctx.db.patch(existing._id, {
        amount:          args.amount,
        stablecoin:      args.stablecoin,
        frequency:       args.frequency,
        allocations:     args.allocations,
        isActive:        args.isActive,
        nextExecutionAt: nextExecution,
      });
      return existing._id;
    }

    return await ctx.db.insert("strategies", {
      walletAddress:   args.walletAddress,
      amount:          args.amount,
      stablecoin:      args.stablecoin,
      frequency:       args.frequency,
      allocations:     args.allocations,
      isActive:        args.isActive,
      createdAt:       now,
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

// Log a DCA execution round (one record per full round, per-asset hashes stored separately)
export const logExecution = mutation({
  args: {
    walletAddress:    v.string(),
    strategyId:       v.id("strategies"),
    amount:           v.number(),
    stablecoin:       v.string(),
    allocations:      allocationsV,
    txHash:           v.optional(v.string()),
    status:           v.string(),
    priceAtExecution: pricesV,
    txHashGold:       v.optional(v.string()),
    txHashBtc:        v.optional(v.string()),
    txHashEth:        v.optional(v.string()),
    txHashUsd:        v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("executions", {
      walletAddress:    args.walletAddress,
      strategyId:       args.strategyId,
      amount:           args.amount,
      stablecoin:       args.stablecoin,
      allocations:      args.allocations,
      txHash:           args.txHash,
      status:           args.status,
      executedAt:       Date.now(),
      priceAtExecution: args.priceAtExecution,
      txHashGold:       args.txHashGold,
      txHashBtc:        args.txHashBtc,
      txHashEth:        args.txHashEth,
      txHashUsd:        args.txHashUsd,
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
