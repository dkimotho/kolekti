import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Allocations, DEFAULT_ALLOCATIONS } from "@/lib/assets";

export type Frequency = "daily" | "weekly" | "monthly";
export type StablecoinSymbol = "USDm" | "USDT" | "USDC";
export type { Allocations };

export interface DCAConfig {
  amount: number;           // investment amount per execution in USD (excluding fee)
  frequency: Frequency;
  allocations: Allocations; // percentage split across 4 assets (must sum to 100)
  isActive: boolean;
  startDate: string;
}

export interface LocalExecution {
  id: string;
  txHash: string;
  date: string;
  amountUSD: number;
  feeUSD: number;
  stablecoin: StablecoinSymbol;
  // Per-asset breakdowns (amounts in USD)
  goldUSD:  number;
  btcUSD:   number;
  ethUSD:   number;
  usdUSD:   number;
}

interface KolektiState {
  address: string | null;
  isConnected: boolean;
  config: DCAConfig;
  executions: LocalExecution[];
  hasOnboarded: boolean;
  activeTab: "dashboard" | "strategy" | "history" | "onramp";

  setAddress:       (address: string | null) => void;
  setConnected:     (connected: boolean) => void;
  setConfig:        (config: Partial<DCAConfig>) => void;
  setAllocations:   (allocations: Allocations) => void;
  addExecution:     (exec: LocalExecution) => void;
  setHasOnboarded:  (val: boolean) => void;
  setActiveTab:     (tab: KolektiState["activeTab"]) => void;
}

export const useKolekti = create<KolektiState>()(
  persist(
    (set) => ({
      address:     null,
      isConnected: false,

      config: {
        amount:      50,
        frequency:   "weekly",
        allocations: DEFAULT_ALLOCATIONS,
        isActive:    false,
        startDate:   new Date().toISOString(),
      },

      executions:    [],
      hasOnboarded:  false,
      activeTab:     "dashboard",

      setAddress:    (address)     => set({ address }),
      setConnected:  (isConnected) => set({ isConnected }),

      setConfig: (partial) =>
        set((state) => ({ config: { ...state.config, ...partial } })),

      setAllocations: (allocations) =>
        set((state) => ({ config: { ...state.config, allocations } })),

      addExecution: (exec) =>
        set((state) => ({ executions: [exec, ...state.executions] })),

      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
      setActiveTab:    (activeTab)    => set({ activeTab }),
    }),
    {
      name: "kolekti-storage",
      partialize: (state) => ({
        config:       state.config,
        hasOnboarded: state.hasOnboarded,
        executions:   state.executions,
      }),
    }
  )
);
