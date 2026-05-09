// src/contracts/index.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Smart Contract ABIs & Addresses
// Replace 0x000...000 addresses after deployment
// Deploy order: RaceEntry → PrizeEscrow → Leaderboard
// ─────────────────────────────────────────────────────────────────

import { base, arc } from "@/lib/chains.js";

// ── ADDRESSES ────────────────────────────────────────────────────
export const ADDRESSES = {
  [base.id]: {
    raceEntry:   "0x0000000000000000000000000000000000000000",
    prizeEscrow: "0x0000000000000000000000000000000000000000",
    leaderboard: "0x0000000000000000000000000000000000000000",
  },
  [arc.id]: {
    raceEntry:   "0x0000000000000000000000000000000000000000",
    prizeEscrow: "0x0000000000000000000000000000000000000000",
    leaderboard: "0x0000000000000000000000000000000000000000",
  },
};

// ── RACE ENTRY ABI ────────────────────────────────────────────────
// Players call enterRace() — pays USDC entry, joins lobby
export const RACE_ENTRY_ABI = [
  {
    name: "enterRace",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "raceId",    type: "uint256" },
      { name: "entryFee",  type: "uint256" }, // in USDC (6 decimals)
    ],
    outputs: [],
  },
  {
    name: "createRace",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "entryFee",   type: "uint256" },
      { name: "maxPlayers", type: "uint8"   },
      { name: "laps",       type: "uint8"   },
    ],
    outputs: [{ name: "raceId", type: "uint256" }],
  },
  {
    name: "getRace",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "raceId", type: "uint256" }],
    outputs: [
      { name: "entryFee",   type: "uint256" },
      { name: "maxPlayers", type: "uint8"   },
      { name: "playerCount",type: "uint8"   },
      { name: "status",     type: "uint8"   }, // 0=open 1=racing 2=finished
    ],
  },
  {
    name: "RaceCreated",
    type: "event",
    inputs: [
      { name: "raceId",   type: "uint256", indexed: true },
      { name: "creator",  type: "address", indexed: true },
      { name: "entryFee", type: "uint256", indexed: false },
    ],
  },
  {
    name: "PlayerEntered",
    type: "event",
    inputs: [
      { name: "raceId", type: "uint256", indexed: true },
      { name: "player", type: "address", indexed: true },
    ],
  },
];

// ── PRIZE ESCROW ABI ──────────────────────────────────────────────
// Holds USDC pot — distributes on race end, clips 5% platform fee
export const PRIZE_ESCROW_ABI = [
  {
    name: "distributePrize",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "raceId",  type: "uint256" },
      { name: "winner",  type: "address" },
    ],
    outputs: [],
  },
  {
    name: "getPot",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "raceId", type: "uint256" }],
    outputs: [{ name: "amount", type: "uint256" }],
  },
  {
    name: "PrizePaid",
    type: "event",
    inputs: [
      { name: "raceId",      type: "uint256", indexed: true  },
      { name: "winner",      type: "address", indexed: true  },
      { name: "amount",      type: "uint256", indexed: false },
      { name: "platformFee", type: "uint256", indexed: false },
    ],
  },
];

// ── LEADERBOARD ABI ───────────────────────────────────────────────
// Onchain record of wins and USDC earnings per wallet
export const LEADERBOARD_ABI = [
  {
    name: "recordWin",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "player",   type: "address" },
      { name: "earnings", type: "uint256" },
    ],
    outputs: [],
  },
  {
    name: "getStats",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "player", type: "address" }],
    outputs: [
      { name: "wins",         type: "uint256" },
      { name: "totalEarned",  type: "uint256" },
      { name: "races",        type: "uint256" },
    ],
  },
];

// ── USDC ERC-20 ABI (minimal) ────────────────────────────────────
export const USDC_ABI = [
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount",  type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner",   type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
];

// ── HELPERS ───────────────────────────────────────────────────────
export const getAddresses = (chainId) => ADDRESSES[chainId] ?? null;

// USDC has 6 decimals — convert human amount to contract amount
export const toUSDCAmount   = (human)    => BigInt(Math.round(human * 1_000_000));
export const fromUSDCAmount = (onchain)  => Number(onchain) / 1_000_000;
