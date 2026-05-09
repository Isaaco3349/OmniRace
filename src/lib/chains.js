// src/lib/chains.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Chain Configuration
// Single source of truth for Base + Arc chain data.
// Used by wagmi, wallet hooks, contract calls, and UI.
// ─────────────────────────────────────────────────────────────────

import { defineChain } from "viem";

// ── BASE MAINNET ─────────────────────────────────────────────────
export const base = defineChain({
  id: 8453,
  name: "Base",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://mainnet.base.org"] },
    public:  { http: ["https://mainnet.base.org"] },
  },
  blockExplorers: {
    default: { name: "Basescan", url: "https://basescan.org" },
  },
  contracts: {
    multicall3: {
      address: "0xcA11bde05977b3631167028862bE2a173976CA11",
      blockCreated: 5022,
    },
  },
});

// ── BASE SEPOLIA TESTNET ─────────────────────────────────────────
export const baseSepolia = defineChain({
  id: 84532,
  name: "Base Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://sepolia.base.org"] },
    public:  { http: ["https://sepolia.base.org"] },
  },
  blockExplorers: {
    default: { name: "Basescan Sepolia", url: "https://sepolia.basescan.org" },
  },
  testnet: true,
});

// ── ARC BY CIRCLE ────────────────────────────────────────────────
export const arc = defineChain({
  id: 1516,
  name: "Arc by Circle",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.arc.circle.com"] },
    public:  { http: ["https://rpc.arc.circle.com"] },
  },
  blockExplorers: {
    default: { name: "Arc Explorer", url: "https://explorer.arc.circle.com" },
  },
});

// ── USDC ADDRESSES ───────────────────────────────────────────────
export const USDC = {
  base:        "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  baseSepolia: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  arc:         "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
};

// ── CCTP DOMAIN IDS (Circle Cross-Chain Transfer Protocol) ────────
// Used to bridge USDC natively between Base ↔ Arc
export const CCTP_DOMAINS = {
  base: 6,
  arc:  9,
};

// ── SUPPORTED CHAINS ─────────────────────────────────────────────
// Add to this array to support more chains in the future
export const SUPPORTED_CHAINS = [base, arc];
export const DEV_CHAINS       = [baseSepolia];

// ── CHAIN DISPLAY INFO ───────────────────────────────────────────
export const CHAIN_META = {
  [base.id]: {
    key:      "base",
    label:    "Base",
    color:    "#4d8dff",
    bgColor:  "rgba(0,82,255,0.12)",
    explorer: "https://basescan.org",
    usdc:     USDC.base,
    cctpId:   CCTP_DOMAINS.base,
    icon:     "⬡",
  },
  [arc.id]: {
    key:      "arc",
    label:    "Arc",
    color:    "#00f5c4",
    bgColor:  "rgba(0,245,196,0.1)",
    explorer: "https://explorer.arc.circle.com",
    usdc:     USDC.arc,
    cctpId:   CCTP_DOMAINS.arc,
    icon:     "◎",
  },
};

// ── HELPERS ───────────────────────────────────────────────────────
export const getChainMeta = (chainId) => CHAIN_META[chainId] ?? null;
export const isSupported  = (chainId) => !!CHAIN_META[chainId];
export const getUSDC      = (chainId) => CHAIN_META[chainId]?.usdc ?? null;
