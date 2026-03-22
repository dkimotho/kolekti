"use client";

import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { celo } from "wagmi/chains";

const CELO_CHAIN_ID = celo.id; // 42220

export function NetworkGuard({ children }: { children: React.ReactNode }) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending } = useSwitchChain();

  // Only gate when connected to the wrong chain
  if (isConnected && chainId !== CELO_CHAIN_ID) {
    return (
      <div className="min-h-screen bg-cream-200 flex flex-col items-center justify-center gap-4 px-8">
        <div className="w-14 h-14 bg-status-error/10 rounded-full flex items-center justify-center mb-2">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E53E3E" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <div className="text-center">
          <h2 className="font-serif text-2xl text-forest-900 mb-1">Wrong Network</h2>
          <p className="text-sm text-forest-500 max-w-[260px]">
            Switch to Celo to use Kolekti. Your wallet is currently on chain ID {chainId}.
          </p>
        </div>

        <button
          onClick={() => switchChain({ chainId: CELO_CHAIN_ID })}
          disabled={isPending}
          className="px-8 py-3 bg-forest-900 text-cream-50 rounded-full text-sm font-semibold disabled:opacity-50"
        >
          {isPending ? "Switching…" : "Switch to Celo"}
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
