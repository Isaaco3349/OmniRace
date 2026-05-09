// src/lib/wagmi.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Wagmi + OnchainKit Configuration
// Wallet connection, chain switching, contract interaction
// ─────────────────────────────────────────────────────────────────

import { createConfig, http } from "wagmi";
import { coinbaseWallet, injected, walletConnect } from "wagmi/connectors";
import { base, baseSepolia, arc } from "./chains.js";

const CDP_API_KEY = import.meta.env.VITE_CDP_API_KEY ?? "YOUR_CDP_API_KEY";

export const wagmiConfig = createConfig({
  chains: [base, arc, baseSepolia],
  connectors: [
    // Coinbase Smart Wallet — best UX for Base ecosystem
    coinbaseWallet({
      appName:    "OmniRace",
      appLogoUrl: "https://YOUR_DOMAIN/icons/icon-192.png",
      preference: "smartWalletOnly", // gasless UX with Paymaster
    }),
    // Browser wallet (MetaMask, Rabby, etc.)
    injected({ shimDisconnect: true }),
    // WalletConnect — mobile wallets
    walletConnect({
      projectId: import.meta.env.VITE_WC_PROJECT_ID ?? "",
      metadata: {
        name:        "OmniRace",
        description: "Cross-chain P2E racing on Base & Arc",
        url:         "https://YOUR_DOMAIN",
        icons:       ["https://YOUR_DOMAIN/icons/icon-192.png"],
      },
    }),
  ],
  transports: {
    [base.id]:        http("https://mainnet.base.org"),
    [arc.id]:         http("https://rpc.arc.circle.com"),
    [baseSepolia.id]: http("https://sepolia.base.org"),
  },
  ssr: false,
});
