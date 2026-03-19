import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AssetType = "gold" | "btc" | "eth";
export type Frequency = "daily" | "weekly" | "monthly";
export type StablecoinSymbol = "USDm" | "USDT" | "USDC";

export interface Allocation {
  gold: number; // percentage 0-100
  btc: number;
  eth: number;
}

export interface DCAConfig {
  amount: number; // investment amount per execution in USD (no cap)
  allocation: Allocation;
  frequency: Frequency;
  stablecoin: StablecoinSymbol;
  isActive: boolean;
  startDate: string;
}

export interface Holding {
  asset: AssetType;
  amount: number; // units held
  costBasis: number; // total USD invested
}

export interface Transaction {
  id: string;
  date: string;
  amount: number; // USD spent
  asset: AssetType;
  units: number; // units received
  price: number; // price at execution
}

export interface Prices {
  gold: number;
  btc: number;
  eth: number;
  lastUpdated: string;
}

export interface PortfolioHistory {
  date: string;
  value: number;
  invested: number;
}

interface KolektiState {
  // Wallet
  address: string | null;
  isConnected: boolean;
  stableBalance: number;

  // DCA config
  config: DCAConfig;

  // Portfolio
  holdings: Holding[];
  transactions: Transaction[];
  portfolioHistory: PortfolioHistory[];

  // Prices
  prices: Prices;

  // UI state
  hasOnboarded: boolean;
  activeTab: "dashboard" | "strategy" | "history" | "onramp";

  // Actions
  setAddress: (address: string | null) => void;
  setConnected: (connected: boolean) => void;
  setStableBalance: (balance: number) => void;
  setConfig: (config: Partial<DCAConfig>) => void;
  setAllocation: (allocation: Partial<Allocation>) => void;
  setHoldings: (holdings: Holding[]) => void;
  addTransaction: (tx: Transaction) => void;
  setTransactions: (txs: Transaction[]) => void;
  setPortfolioHistory: (history: PortfolioHistory[]) => void;
  setPrices: (prices: Partial<Prices>) => void;
  setHasOnboarded: (val: boolean) => void;
  setActiveTab: (tab: KolektiState["activeTab"]) => void;
}

export const useKolekti = create<KolektiState>()(
  persist(
    (set) => ({
      // Wallet
      address: null,
      isConnected: false,
      stableBalance: 0,

      // DCA config
      config: {
        amount: 50,
        allocation: { gold: 50, btc: 30, eth: 20 },
        frequency: "weekly",
        stablecoin: "USDm" as StablecoinSymbol,
        isActive: false,
        startDate: new Date().toISOString(),
      },

      // Portfolio
      holdings: [],
      transactions: [],
      portfolioHistory: [],

      // Prices
      prices: {
        gold: 2650,
        btc: 67000,
        eth: 3500,
        lastUpdated: new Date().toISOString(),
      },

      // UI
      hasOnboarded: false,
      activeTab: "dashboard",

      // Actions
      setAddress: (address) => set({ address }),
      setConnected: (isConnected) => set({ isConnected }),
      setStableBalance: (stableBalance) => set({ stableBalance }),

      setConfig: (partial) =>
        set((state) => ({
          config: { ...state.config, ...partial },
        })),

      setAllocation: (partial) =>
        set((state) => ({
          config: {
            ...state.config,
            allocation: { ...state.config.allocation, ...partial },
          },
        })),

      setHoldings: (holdings) => set({ holdings }),
      addTransaction: (tx) =>
        set((state) => ({
          transactions: [tx, ...state.transactions],
        })),
      setTransactions: (transactions) => set({ transactions }),
      setPortfolioHistory: (portfolioHistory) => set({ portfolioHistory }),

      setPrices: (partial) =>
        set((state) => ({
          prices: { ...state.prices, ...partial, lastUpdated: new Date().toISOString() },
        })),

      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
      setActiveTab: (activeTab) => set({ activeTab }),
    }),
    {
      name: "kolekti-storage",
      partialize: (state) => ({
        config: state.config,
        hasOnboarded: state.hasOnboarded,
        holdings: state.holdings,
        transactions: state.transactions,
        portfolioHistory: state.portfolioHistory,
      }),
    }
  )
);
