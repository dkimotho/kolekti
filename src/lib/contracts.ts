// KolektiVault — deployed on Celo Mainnet (chain ID 42220)
// After deploying with DeployVault.s.sol, replace the address below and
// set NEXT_PUBLIC_KOLEKTI_VAULT_ADDRESS in .env.production

export const KOLEKTI_VAULT_ADDRESS = (
  process.env.NEXT_PUBLIC_KOLEKTI_VAULT_ADDRESS ?? "0x0000000000000000000000000000000000000000"
) as `0x${string}`;

export const KOLEKTI_VAULT_ABI = [
  // executeDCA(tokenIn, amountIn, amountOutMin, sendToUser) → amountOut
  {
    type: "function",
    name: "executeDCA",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenIn",      type: "address" },
      { name: "amountIn",     type: "uint256" },
      { name: "amountOutMin", type: "uint256" },
      { name: "sendToUser",   type: "bool"    },
    ],
    outputs: [{ name: "amountOut", type: "uint256" }],
  },
  // configureToken(token, decimals, exchangeId, supported)
  {
    type: "function",
    name: "configureToken",
    stateMutability: "nonpayable",
    inputs: [
      { name: "token",      type: "address" },
      { name: "decimals",   type: "uint8"   },
      { name: "exchangeId", type: "bytes32" },
      { name: "supported",  type: "bool"    },
    ],
    outputs: [],
  },
  // tokens(address) → TokenConfig
  {
    type: "function",
    name: "tokens",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [
      { name: "supported",   type: "bool"    },
      { name: "decimals",    type: "uint8"   },
      { name: "exchangeId",  type: "bytes32" },
    ],
  },
  // constants
  { type: "function", name: "FEE_USD",    stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "FEE_WALLET", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] },
  // rescueTokens(token, amount)
  {
    type: "function",
    name: "rescueTokens",
    stateMutability: "nonpayable",
    inputs: [
      { name: "token",  type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  // Events
  {
    type: "event",
    name: "DCAExecuted",
    inputs: [
      { name: "user",         type: "address", indexed: true  },
      { name: "tokenIn",      type: "address", indexed: true  },
      { name: "amountIn",     type: "uint256", indexed: false },
      { name: "fee",          type: "uint256", indexed: false },
      { name: "amountSwapped",type: "uint256", indexed: false },
      { name: "cXAUReceived", type: "uint256", indexed: false },
      { name: "timestamp",    type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "FeeCollected",
    inputs: [
      { name: "token",  type: "address", indexed: true  },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;
