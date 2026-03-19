# Kolekti — Grow Your Wealth, Automatically

**Dollar-Cost Averaging into Gold, Bitcoin, and Ethereum from your MiniPay wallet.**

Kolekti is a DCA (Dollar-Cost Averaging) investment app built for [MiniPay](https://www.opera.com/products/minipay) — Celo's mobile-first wallet with 14M+ users across Africa and the world. It enables users to automatically invest into tokenized Gold (cXAU), Bitcoin, and Ethereum on a recurring schedule, directly from their MiniPay wallet.

## Why Kolekti?

### The Problem
14M+ MiniPay users hold stablecoins. Almost none are investing them. They want to build wealth but lack a simple, trustworthy tool that fits their mobile-first lifestyle.

### The Solution
Kolekti eliminates investment anxiety through automated dollar-cost averaging. Set your allocation, choose your frequency, and watch your wealth grow — automatically.

### The DCA Thesis
Dollar-cost averaging is the strategy that turns anxious savers into confident investors. By investing a fixed amount at regular intervals, users:
- Remove emotion from investing decisions
- Reduce the impact of volatility
- Build wealth consistently over time
- Never have to time the market

## Features

### Phase 1 (Live)
- **Portfolio Dashboard** — Real-time portfolio value with animated charts showing allocation across Gold, BTC, and ETH
- **DCA Strategy Setup** — Free-text amount input (no cap), allocation sliders, stablecoin selector (USDm/USDT/USDC), and frequency picker (daily/weekly/monthly)
- **12-Month Projection** — Visual projection of portfolio growth based on historical returns
- **Transaction History** — Complete record of all DCA executions with asset filtering
- **Gold DCA via Mento** — USDm to cXAU swaps on Celo using the Mento protocol
- **MiniPay Integration** — Auto-connects to MiniPay injected provider on load — no connect button shown
- **Multi-Stablecoin Support** — USDm (primary), USDT, and USDC as input currencies

### Phase 2 (Roadmap)
- **M-PESA Onramp via Fonbnk** — Go from M-PESA to Gold in 3 taps
- **BTC & ETH Live Swaps** — Expand beyond Gold to full multi-asset DCA
- **Automated Scheduling** — On-chain keeper or scheduled transaction execution

### Phase 3 (Vision)
- **Global Onramp Coverage** — Expand across all MiniPay markets (Kenya, Nigeria, Ghana, Tanzania, and beyond)
- **Social Investing** — Share strategies and compare performance with friends
- **Yield Integration** — Earn yield on holdings while they grow

## Why Celo?

Celo is already a leading RWA (Real World Asset) network thanks to tokenized Gold. Kolekti accelerates this by giving 14M+ MiniPay users a simple way to invest in Gold and other assets. The Celo ecosystem can become one of the world's largest communities of Gold, BTC, and ETH holders — built from the ground up.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Bun |
| Framework | Next.js 14 (App Router) |
| Blockchain | Viem + Wagmi v2 |
| Wallet UX | RainbowKit (dev fallback) + MiniPay injected provider |
| Contracts | Foundry (Solidity) |
| Backend/DB | Convex |
| Stablecoins | USDm (primary), USDT, USDC |
| Network | Celo Sepolia Testnet (Chain ID: 44787) |
| Testing | Playwright (E2E, mobile viewport) |
| Deployment | Docker + Bun on VPS |

## MiniPay Compatibility
- Auto-connects to MiniPay injected provider on load — no connect button shown
- Tested on MiniPay app against Celo Sepolia testnet
- Supports USDm, USDT, and USDC as input currencies
- 390px mobile-first layout matches MiniPay container

## Architecture

```
kolekti/
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── page.tsx        # Main app with WalletGate + tab navigation
│   │   ├── layout.tsx      # Root layout with Wagmi/RainbowKit providers
│   │   └── globals.css     # Global styles + design tokens
│   ├── components/
│   │   ├── ui/             # Design system (Button, Card, Badge, TabBar, ProgressRing)
│   │   ├── charts/         # DonutChart, PortfolioLineChart, ProjectionChart
│   │   ├── screens/        # Full screen components (Dashboard, Strategy, History, Onramp)
│   │   ├── Providers.tsx   # Wagmi + RainbowKit provider wrapper
│   │   └── WalletGate.tsx  # Auto-connect for MiniPay, RainbowKit for dev
│   ├── hooks/
│   │   └── useAutoConnect.ts  # MiniPay auto-connect hook
│   ├── lib/
│   │   ├── celo.ts         # Celo Sepolia chain config + blockchain calls
│   │   ├── wagmi.ts        # Wagmi config with injected connector
│   │   ├── tokens.ts       # USDm, USDT, USDC token configs
│   │   ├── minipay.ts      # MiniPay detection utilities
│   │   ├── prices.ts       # CoinGecko + oracle price feeds
│   │   ├── mockData.ts     # Seeded mock data engine
│   │   └── fonbnk.ts       # Fonbnk payment link generator (Phase 2)
│   ├── store/
│   │   └── useKolekti.ts   # Zustand global store
│   └── types/
│       └── global.d.ts     # Window.ethereum type declarations
├── convex/
│   ├── schema.ts           # Convex DB schema (strategies + executions)
│   └── strategies.ts       # Convex mutations & queries
├── contracts/
│   ├── src/KolektiDCA.sol  # DCA strategy registry + execution trigger
│   ├── test/KolektiDCA.t.sol  # Foundry tests
│   ├── script/Deploy.s.sol # Deployment script
│   └── foundry.toml        # Foundry config for Celo Sepolia
├── e2e/                    # Playwright E2E tests
├── public/
│   └── manifest.json       # PWA manifest
├── Dockerfile              # Production Docker build
├── docker-compose.yml      # Docker Compose for VPS
└── DEPLOYMENT.md           # VPS deployment guide
```

## Getting Started

### Prerequisites
- [Bun](https://bun.sh/) 1.0+
- [Foundry](https://book.getfoundry.sh/) (for smart contracts)

### Installation

```bash
git clone https://github.com/your-repo/kolekti.git
cd kolekti
bun install
```

### Development

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. For the best experience, use Chrome DevTools mobile emulation at 390px width.

### Build

```bash
bun run build
bun run start
```

### Run E2E Tests

```bash
bun run test
```

### Smart Contract Development

```bash
cd contracts
forge install foundry-rs/forge-std
forge build
forge test
```

### Deploy Contract to Celo Sepolia

```bash
forge script script/Deploy.s.sol \
  --rpc-url https://alfajores-forno.celo-testnet.org \
  --broadcast \
  --private-key $DEPLOYER_KEY
```

## Contract Addresses

### Celo Sepolia Testnet (Chain ID: 44787)
- **KolektiDCA**: `TBD` (deploy with Foundry)
- **Mento Broker**: `0xB3a1BF50e14Be7e8E01a9E2AE1e732e0aB40e496`

### Stablecoin Addresses (Celo Sepolia)
- **USDm (Mento Dollar)**: `0x653fECAD40179aE91e2b5c4fBe1Bf034FF843C56`
- **USDT**: `0x1E0433C1769271ECcF4CFF9Ac8d56a11b908E7B1`
- **USDC**: `0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B`

## Demo Notes

- **Mock Data**: The app generates 6 months of realistic DCA history with seeded random prices for demo purposes
- **Manual DCA Trigger**: Automated on-chain scheduling is out of scope for the hackathon. The strategy activation simulates a DCA execution. A "manual trigger" button pattern is used for demo
- **BTC & ETH**: Shown in the UI with "Coming Soon" states. Gold (cXAU) is the primary supported asset via Mento
- **Price Feeds**: Uses CoinGecko free API for BTC/ETH. Gold price is sourced from Mento/Redstone oracles (with fallback)

## License

MIT
