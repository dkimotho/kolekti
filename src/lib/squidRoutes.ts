// squidRoutes.ts — Squid MiniPay-native route integration
//
// RESEARCH FINDING (2026-03):
//   xaut.minipay.squidrouter.com, btc.minipay.squidrouter.com, eth.minipay.squidrouter.com
//   are WIDGET PAGES (client-rendered swap interfaces), not REST APIs.
//   They load the Squid swap widget pre-configured for each target asset.
//
// INTEGRATION APPROACH:
//   Option A (Widget): Build a URL with pre-filled query params and open in an
//   iframe / MiniPay in-app browser. User completes swap in the widget.
//
//   Option B (Programmatic): Use Squid's v2 API (https://v2.api.squidrouter.com/v2/route)
//   to get calldata, then sign+submit with walletClient.
//   Requires an integrator ID from https://squidrouter.com/integrator-id
//
// Currently wired for Option A (widget iframe) with Option B stubbed for when
// an integrator ID is available.

import type { WalletClient } from "viem";

// Celo mainnet chain ID
const CELO_CHAIN_ID = 42220;

// USDm address on Celo mainnet (used as feeCurrency for MiniPay txs)
const USDM_ADDRESS = "0x37f750B7cC259A2f741AF45294f6a16572CF5cAd";

// Squid v2 API — requires integrator ID header
const SQUID_API_BASE = "https://v2.api.squidrouter.com/v2";
const SQUID_INTEGRATOR_ID = process.env.NEXT_PUBLIC_SQUID_INTEGRATOR_ID ?? "";

export interface SquidMiniPayParams {
  routeBaseUrl: string;        // e.g. "https://xaut.minipay.squidrouter.com/"
  fromToken: string;           // detected input stablecoin address on Celo
  fromChainId?: number;        // default 42220
  amountIn: bigint;            // net amount in token base units (after fee deducted)
  amountInHuman: number;       // human-readable for display / URL params
  toAddress: string;           // user's wallet address
  walletClient?: WalletClient;
}

export interface SquidRouteResult {
  mode: "widget" | "programmatic";
  /** For widget mode: the URL to open in iframe/browser */
  widgetUrl?: string;
  /** For programmatic mode: the tx hash after execution */
  txHash?: string;
  /** Status: "pending" means user must complete in widget */
  status: "pending" | "submitted" | "complete";
}

/** Build a Squid widget URL with pre-filled params.
 *  The Squid widget reads these from the URL query string. */
export function buildSquidWidgetUrl(params: SquidMiniPayParams): string {
  const url = new URL(params.routeBaseUrl);
  url.searchParams.set("fromChain", String(params.fromChainId ?? CELO_CHAIN_ID));
  url.searchParams.set("fromToken", params.fromToken);
  url.searchParams.set("fromAmount", String(params.amountInHuman));
  url.searchParams.set("toAddress", params.toAddress);
  // Squid widget reads these to pre-fill the swap form
  return url.toString();
}

/** Execute a swap using the Squid MiniPay-native route.
 *
 *  If NEXT_PUBLIC_SQUID_INTEGRATOR_ID is set: uses Squid v2 API (programmatic).
 *  Otherwise: returns the widget URL to open in an iframe. */
export async function executeSquidMiniPayRoute(
  params: SquidMiniPayParams
): Promise<SquidRouteResult> {
  // Option B — Programmatic via Squid v2 API
  if (SQUID_INTEGRATOR_ID && params.walletClient) {
    return executeSquidProgrammatic(params);
  }

  // Option A — Widget URL (user completes in iframe/browser)
  const widgetUrl = buildSquidWidgetUrl(params);
  return { mode: "widget", widgetUrl, status: "pending" };
}

/** Programmatic execution via Squid v2 API.
 *  Requires a valid NEXT_PUBLIC_SQUID_INTEGRATOR_ID env var. */
async function executeSquidProgrammatic(
  params: SquidMiniPayParams
): Promise<SquidRouteResult> {
  if (!params.walletClient) {
    throw new Error("walletClient required for programmatic Squid execution");
  }

  // Step 1: Get route from Squid API
  const routeRes = await fetch(`${SQUID_API_BASE}/route`, {
    method: "GET",
    headers: {
      "x-integrator-id": SQUID_INTEGRATOR_ID,
      "Content-Type": "application/json",
    },
    // Squid v2 route params as query string
    // Full schema: https://docs.squidrouter.com/api-and-sdk-integration/api
  });

  if (!routeRes.ok) {
    const err = await routeRes.text();
    throw new Error(`Squid API error: ${err}`);
  }

  const { route } = await routeRes.json();
  const txRequest = route?.transactionRequest;

  if (!txRequest) {
    throw new Error("No transaction request from Squid API");
  }

  // Step 2: Submit the transaction via walletClient
  // MiniPay requirement: type: "legacy", feeCurrency: USDm
  // @ts-ignore — feeCurrency is Celo-specific; account inferred from walletClient
  const txHash = await params.walletClient.sendTransaction({
    account:  params.walletClient.account,
    to:       txRequest.targetAddress,
    data:     txRequest.data,
    value:    BigInt(txRequest.value ?? 0),
    gasLimit: BigInt(txRequest.gasLimit ?? 500_000),
    type:     "legacy",
    feeCurrency: USDM_ADDRESS,
  } as any);

  return { mode: "programmatic", txHash, status: "submitted" };
}

/** Poll Squid status API for a submitted tx.
 *  https://v2.api.squidrouter.com/v2/status?txHash=... */
export async function pollSquidStatus(txHash: string): Promise<{
  status: string;
  toChainTxHash?: string;
}> {
  const res = await fetch(
    `${SQUID_API_BASE}/status?txHash=${txHash}&integratorId=${SQUID_INTEGRATOR_ID}`
  );
  if (!res.ok) throw new Error("Squid status check failed");
  return res.json();
}
