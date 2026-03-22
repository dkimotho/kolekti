import { createConfig, http } from "wagmi";
import { celo } from "wagmi/chains"; // Celo Mainnet — chain ID 42220
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [celo],
  connectors: [
    injected(), // Accepts any injected provider — MiniPay injects window.ethereum
  ],
  transports: {
    [celo.id]: http("https://forno.celo.org"),
  },
});
