"use client";

import { useState } from "react";
import { isMiniPay } from "@/lib/minipay";
import { useAutoConnect } from "@/hooks/useAutoConnect";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useKolekti } from "@/store/useKolekti";

export function WalletGate({ children }: { children: React.ReactNode }) {
  useAutoConnect();
  const { isConnected } = useAccount();
  const [demoMode, setDemoMode] = useState(false);
  const { setConnected, setAddress, setStableBalance } = useKolekti();

  const enterDemoMode = () => {
    setDemoMode(true);
    setConnected(true);
    setAddress("0xDe0b295669a9FD93d5F28D9Ec85E40f4cb697BAe");
    setStableBalance(1250.00);
  };

  if (!isConnected && !demoMode) {
    if (isMiniPay()) {
      return (
        <div className="min-h-screen bg-cream-200 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-3 border-forest-200 border-t-forest-900 rounded-full animate-spin" style={{ borderWidth: 3 }} />
          <p className="text-sm text-forest-500 font-medium">Connecting to MiniPay...</p>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-cream-200 flex flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-forest-900 rounded-lg flex items-center justify-center">
            <span className="text-gold-500 font-bold text-lg">K</span>
          </div>
          <span className="font-serif text-2xl text-forest-900">Kolekti</span>
        </div>
        <p className="text-sm text-forest-500 opacity-60">Dev mode — connect a wallet to test</p>
        <ConnectButton />
        <button
          onClick={enterDemoMode}
          className="mt-4 px-6 py-2.5 bg-gold-500 text-forest-900 rounded-full text-sm font-semibold hover:bg-gold-400 transition-colors"
        >
          🎮 Enter Demo Mode
        </button>
        <p className="text-xs text-forest-400 mt-1">Preview all screens with mock data</p>
      </div>
    );
  }

  return <>{children}</>;
}
