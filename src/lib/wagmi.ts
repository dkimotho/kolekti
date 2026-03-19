import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { celoSepolia } from "./celo";

export const config = createConfig({
  chains: [celoSepolia],
  connectors: [
    injected(), // accepts any injected provider, including MiniPay
  ],
  transports: {
    [celoSepolia.id]: http(),
  },
});
