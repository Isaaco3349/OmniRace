// src/main.jsx
// ─────────────────────────────────────────────────────────────────
// OmniRace — App Entry Point
// Sets up: WagmiProvider → OnchainKitProvider → QueryClient → App
// ─────────────────────────────────────────────────────────────────

import React from "react";
import ReactDOM from "react-dom/client";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { wagmiConfig } from "@/lib/wagmi.js";
import { base } from "@/lib/chains.js";
import App from "./App.jsx";
import "./styles/globals.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:  1000 * 60,      // 1 minute
      gcTime:     1000 * 60 * 5,  // 5 minutes
      retry: 1,
    },
  },
});

const CDP_API_KEY = import.meta.env.VITE_CDP_API_KEY ?? "";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          apiKey={CDP_API_KEY}
          chain={base}
          config={{
            appearance: {
              name:  "OmniRace",
              logo:  "/icons/icon-192.png",
              mode:  "dark",
              theme: "cyberpunk",
            },
            wallet: {
              display: "modal",
            },
          }}
        >
          <App />
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);
