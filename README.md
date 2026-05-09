# OmniRace 🏎️

**Cross-chain P2E arcade racing game — Base & Arc by Circle**

Race for USDC. Win instantly onchain. No gas headaches.

---

## Stack

| Layer | Tech |
|---|---|
| Game engine | Phaser 3 (WebGL, 60fps fixed timestep) |
| Frontend | Vanilla HTML/CSS/JS → React in Layer 3 |
| Chains | Base (8453) + Arc by Circle (1516) |
| Currency | USDC only |
| Bridge | Circle CCTP v2 |
| Wallet | OnchainKit + Coinbase Smart Wallet |
| Mini App | Farcaster MiniKit |
| Hosting | Vercel |
| Database | Supabase (Layer 4) |
| Multiplayer | Colyseus (Layer 4) |

---

## Quick start (Cursor)

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/omnirace.git
cd omnirace

# 2. Install dev server
npm install

# 3. Run locally
npm run dev
# → open http://localhost:3000
```

---

## Project structure

```
omnirace/
├── index.html              ← Entry point. ALL Base/Arc meta tags live here.
├── manifest.json           ← PWA manifest
├── vercel.json             ← Vercel deploy config
├── package.json
├── .gitignore
│
├── public/
│   ├── assets/
│   │   ├── sprites/        ← Car + track sprites (add your art here)
│   │   ├── sounds/         ← Engine, UI, race sounds
│   │   └── fonts/          ← Any custom font files
│   └── icons/              ← favicon, apple-touch-icon, PWA icons
│
├── src/
│   ├── main.js             ← Phaser boot + chain config
│   ├── styles/
│   │   ├── reset.css
│   │   ├── tokens.css      ← ALL design tokens (colours, spacing, etc)
│   │   └── main.css        ← Loading screen, toasts, global styles
│   │
│   ├── game/
│   │   └── scenes/
│   │       ├── Loading.js  ← Asset preloader
│   │       ├── MainMenu.js ← Home screen
│   │       ├── Lobby.js    ← Race browser
│   │       ├── Race.js     ← CORE GAME LOOP (60fps, WebGL)
│   │       └── Results.js  ← Post-race payout screen
│   │
│   ├── contracts/          ← ABI files go here (Layer 2)
│   └── lib/
│       └── toast.js        ← Notification utility
│
└── docs/                   ← Notes, audit reports, roadmap
```

---

## Build layers

| Layer | What | Status |
|---|---|---|
| 1 | Phaser engine + project scaffold | ✅ Done |
| 2 | Smart contracts (Solidity, Foundry) | 🔜 Next |
| 3 | wagmi + wallet + USDC flow | 🔜 |
| 4 | Multiplayer (Colyseus + WebSockets) | 🔜 |
| 5 | PWA + MiniKit (Farcaster) | 🔜 |
| 6 | Arc chain + CCTP bridge | 🔜 |
| 7 | Cosmetics shop | 🔜 |

---

## Environment variables

Create `.env.local` (never commit this):

```env
VITE_CDP_API_KEY=your_coinbase_developer_platform_key
VITE_ENV=testnet
```

Get your CDP key → https://portal.cdp.coinbase.com

---

## Deploy to Vercel

```bash
# Push to GitHub, then connect repo in Vercel dashboard
# Or use CLI:
npx vercel --prod
```

Vercel auto-deploys on every push to `main`.

---

## Chain references

- Base docs:      https://docs.base.org
- OnchainKit:     https://docs.base.org/builderkits/onchainkit
- MiniKit:        https://docs.base.org/builderkits/minikit/overview
- Arc by Circle:  https://www.circle.com/en/arc
- CCTP:           https://www.circle.com/en/cross-chain-transfer-protocol
- Base Sepolia faucet: https://faucet.quicknode.com/base/sepolia

---

## USDC contract addresses

| Network | Address |
|---|---|
| Base Mainnet | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| Base Sepolia | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |
| Arc | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |

---

Built with 🏁 on Base & Arc.
