"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useKolekti } from "@/store/useKolekti";
import { OnboardingScreen } from "@/components/screens/OnboardingScreen";
import { DashboardScreen } from "@/components/screens/DashboardScreen";
import { StrategyScreen } from "@/components/screens/StrategyScreen";
import { HistoryScreen } from "@/components/screens/HistoryScreen";
import { OnrampScreen } from "@/components/screens/OnrampScreen";
import { WalletGate } from "@/components/WalletGate";
import { NetworkGuard } from "@/components/NetworkGuard";
import { TabBar } from "@/components/ui/TabBar";
import { useAccount } from "wagmi";

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const StrategyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const HistoryIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const OnrampIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const tabs = [
  { id: "dashboard", label: "Home",     icon: <HomeIcon />     },
  { id: "strategy",  label: "Strategy", icon: <StrategyIcon /> },
  { id: "history",   label: "History",  icon: <HistoryIcon />  },
  { id: "onramp",    label: "Onramp",   icon: <OnrampIcon />   },
];

function AppContent() {
  const { hasOnboarded, setHasOnboarded, activeTab, setActiveTab, setConnected, setAddress } =
    useKolekti();
  const { address, isConnected } = useAccount();

  useEffect(() => {
    setConnected(isConnected);
    setAddress(address ?? null);
  }, [isConnected, address, setConnected, setAddress]);

  if (!hasOnboarded) {
    return (
      <OnboardingScreen
        onComplete={() => setHasOnboarded(true)}
        onConnect={() => {
          setConnected(true);
          setHasOnboarded(true);
        }}
      />
    );
  }

  const screens: Record<string, React.ReactNode> = {
    dashboard: <DashboardScreen />,
    strategy:  <StrategyScreen />,
    history:   <HistoryScreen />,
    onramp:    <OnrampScreen />,
  };

  return (
    <div className="min-h-screen bg-cream-200 bg-african-pattern">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-cream-200/90 backdrop-blur-lg border-b border-cream-300">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-forest-900 rounded-lg flex items-center justify-center">
              <span className="text-gold-500 font-bold text-sm">K</span>
            </div>
            <span className="font-serif text-lg text-forest-900">Kolekti</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Celo mainnet indicator */}
            <span className="text-xs font-semibold text-forest-600 bg-forest-100 px-2 py-0.5 rounded-full">
              Celo
            </span>
            <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-status-success" : "bg-status-warning"}`} />
            <span className="text-xs text-forest-500 font-medium">
              {isConnected ? `${address?.slice(0, 6)}…${address?.slice(-4)}` : "Disconnected"}
            </span>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {screens[activeTab]}
        </motion.div>
      </AnimatePresence>

      <TabBar
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as any)}
      />
    </div>
  );
}

export default function Home() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-cream-200 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-forest-200 border-t-forest-900 rounded-full"
          style={{ borderWidth: 3, borderStyle: "solid" }}
        />
      </div>
    );
  }

  return (
    <WalletGate>
      <NetworkGuard>
        <AppContent />
      </NetworkGuard>
    </WalletGate>
  );
}
