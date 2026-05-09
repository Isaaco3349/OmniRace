import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "icons/*.png", "splash.png"],
      manifest: {
        name: "OmniRace — Multichain P2E Racing",
        short_name: "OmniRace",
        description: "Race & earn USDC on Base and Arc",
        theme_color: "#00f5c4",
        background_color: "#060810",
        display: "fullscreen",
        orientation: "landscape",
        scope: "/",
        start_url: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: { cacheName: "google-fonts", expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],

  resolve: {
    alias: {
      "@":           path.resolve(__dirname, "./src"),
      "@game":       path.resolve(__dirname, "./src/game"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@hooks":      path.resolve(__dirname, "./src/hooks"),
      "@lib":        path.resolve(__dirname, "./src/lib"),
      "@contracts":  path.resolve(__dirname, "./src/contracts"),
    },
  },

  build: {
    target: "esnext",
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react:    ["react", "react-dom"],
          phaser:   ["phaser"],
          wagmi:    ["wagmi", "viem"],
          onchain:  ["@coinbase/onchainkit"],
        },
      },
    },
  },

  server: {
    port: 3000,
    open: true,
  },

  optimizeDeps: {
    include: ["phaser", "wagmi", "viem", "@coinbase/onchainkit"],
  },
});
