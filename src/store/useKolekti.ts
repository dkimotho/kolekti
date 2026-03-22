import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Frequency = "daily" | "weekly" | "monthly";
export type StablecoinSymbol = "USDm" | "USDT" | "USDC";

export interface DCAConfig {
  amount: number;       // investment amount per execution in USD (excluding fee)
  frequency: Frequency;
  isActive: boolean;
  startDate: string;
}

// A completed on-chain DCA execution stored locally for instant history display
// (supplemented by useVaultHistory for full chain history)
export interface LocalExecution {
  id: string;
  txHash: string;
  date: string;
  amountUSD: number;    // invested amount
  feeUSD: number;       // $0.05
  cxauReceived: number; // cXAU units
  stablecoin: StablecoinSymbol;
}

interface KolektiState {
  // Wallet (synced from wagmi)
  address: string | null;
  isConnected: boolean;

  // DCA config (saved locally)
  config: DCAConfig;

  // Local execution cache (augmented by on-chain history)
  executions: LocalExecution[];

  // UI state
  hasOnboarded: boolean;
  activeTab: "dashboard" | "strategy" | "history" | "onramp";

  // Actions
  setAddress: (address: string | null) => void;
  setConnected: (connected: boolean) => void;
  setConfig: (config: Partial<DCAConfig>) => void;
  addExecution: (exec: LocalExecution) => void;
  setHasOnboarded: (val: boolean) => void;
  setActiveTab: (tab: KolektiState["activeTab"]) => void;
}

export const useKolekti = create<KolektiState>()(
  persist(
    (set) => ({
      address: null,
      isConnected: false,

      config: {
        amount: 50,
        frequency: "weekly",
        isActive: false,
        startDate: new Date().toISOString(),
      },

      executions: [],
      hasOnboarded: false,
      activeTab: "dashboard",

      setAddress: (address) => set({ address }),
      setConnected: (isConnected) => set({ isConnected }),

      setConfig: (partial) =>
        set((state) => ({ config: { ...state.config, ...partial } })),

      addExecution: (exec) =>
        set((state) => ({ executions: [exec, ...state.executions] })),

      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
      setActiveTab: (activeTab) => set({ activeTab }),
    }),
    {
      name: "kolekti-storage",
      partialize: (state) => ({
        config: state.config,
        hasOnboarded: state.hasOnboarded,
        executions: state.executions,
      }),
    }
  )
);
