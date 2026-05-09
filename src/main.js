/**
 * OMNIRACE — Main Entry Point
 * Boots Phaser 3 engine + loading screen
 * Chain config lives on window.OMNIRACE (set in index.html)
 */

import { Loading }    from "./game/scenes/Loading.js";
import { MainMenu }   from "./game/scenes/MainMenu.js";
import { Lobby }      from "./game/scenes/Lobby.js";
import { Race }       from "./game/scenes/Race.js";
import { Results }    from "./game/scenes/Results.js";
import { toast }      from "./lib/toast.js";

// ── Phaser config ──────────────────────────────────────────────
const config = {
  type: Phaser.AUTO,           // WebGL first, Canvas fallback
  parent: "game-container",
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: "#050811",

  // Physics — Arcade for racing (fast AABB, fixed timestep)
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      fps: 60,                 // fixed physics timestep — no lag
      debug: false,
    },
  },

  // Scenes in order — Loading always first
  scene: [Loading, MainMenu, Lobby, Race, Results],

  // Scale — fills viewport, letterboxes if needed
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  // Audio
  audio: {
    disableWebAudio: false,
  },

  // Renderer tweaks for performance
  render: {
    antialias: false,          // off = faster on mobile
    pixelArt: false,
    powerPreference: "high-performance",
    batchSize: 4096,           // larger batches = fewer draw calls
  },
};

// ── Boot ───────────────────────────────────────────────────────
const game = new Phaser.Game(config);

// Expose game instance for debugging
window._OMNIRACE_GAME = game;

// ── Handle resize ──────────────────────────────────────────────
window.addEventListener("resize", () => {
  game.scale.resize(window.innerWidth, window.innerHeight);
});

// ── Chain switcher (called from UI) ───────────────────────────
window.switchChain = function (chainKey) {
  const chain = window.OMNIRACE.chains[chainKey];
  if (!chain) { console.warn("[OmniRace] Unknown chain:", chainKey); return; }
  window.OMNIRACE.activeChain = chain;
  toast("🔗", "Chain switched", chain.name + " · ID " + chain.id);
  console.info("[OmniRace] Active chain →", chain.name, chain.id);
};

// ── Toast helper (global) ──────────────────────────────────────
window.toast = toast;

console.info("[OmniRace] Game booted ✓");
