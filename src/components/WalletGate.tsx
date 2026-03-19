"use client";

import { useEffect, useState } from "react";
import { isMiniPay } from "@/lib/minipay";
import { useAutoConnect } from "@/hooks/useAutoConnect";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useKolekti } from "@/store/useKolekti";

export function WalletGate({ children }: { children: React.ReactNode }) {
  useAutoConnect();
  const { isConnected } = useAccount();
  const [demoMode, setDemoMode] = useState(false);
  const [inMiniPay, setInMiniPay] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const { setConnected, setAddress, setStableBalance } = useKolekti();

  // Detect MiniPay after mount — window.ethereum is not available on first render
  useEffect(() => {
    setInMiniPay(isMiniPay());
  }, []);

  // If still not connected after 8s in MiniPay, show a retry button instead of spinning forever
  useEffect(() => {
    if (!inMiniPay || isConnected) return;
    const timer = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(timer);
  }, [inMiniPay, isConnected]);

  const enterDemoMode = () => {
    setDemoMode(true);
    setConnected(true);
    setAddress("0xDe0b295669a9FD93d5F28D9Ec85E40f4cb697BAe");
    setStableBalance(1250.00);
  };

  if (!isConnected && !demoMode) {
    if (inMiniPay) {
      if (timedOut) {
        return (
          <div className="min-h-screen bg-cream-200 flex flex-col items-center justify-center gap-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-10 h-10 bg-forest-900 rounded-lg flex items-center justify-center">
                <span className="text-gold-500 font-bold text-lg">K</span>
              </div>
              <span className="font-serif text-2xl text-forest-900">Kolekti</span>
            </div>
            <p className="text-sm text-forest-500 font-medium">Could not connect to MiniPay</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-forest-900 text-cream-200 rounded-full text-sm font-semibold"
            >
              Retry
            </button>
          </div>
        );
      }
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
