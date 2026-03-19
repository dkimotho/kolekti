import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { celoSepolia } from "./celo";

export const config = createConfig({
  chains: [celoSepolia],
  connectors: [
    injected({
      target: "metaMask", // MiniPay injects as window.ethereum
    }),
  ],
  transports: {
    [celoSepolia.id]: http(),
  },
});
