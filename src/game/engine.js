// src/game/engine.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Phaser 3 Game Engine
// WebGL renderer · 60fps fixed timestep · Zero lag architecture
//
// Layer 1 — Game Engine (current layer)
// Layer 2 — Smart contract wallet integration (next)
// Layer 3 — Multiplayer via Colyseus (after that)
// ─────────────────────────────────────────────────────────────────

import Phaser from "phaser";
import { BootScene }  from "./scenes/BootScene.js";
import { RaceScene }  from "./scenes/RaceScene.js";
import { HUDScene }   from "./scenes/HUDScene.js";

/**
 * Creates and returns the Phaser game instance.
 * Mount inside a React component — destroy on unmount.
 *
 * @param {HTMLElement} parent  - DOM element to mount canvas into
 * @param {object}      options - race config (entry, chain, laps, etc.)
 * @returns {Phaser.Game}
 */
export function createGame(parent, options = {}) {
  const config = {
    type: Phaser.WEBGL,           // GPU-accelerated — never use AUTO (falls back to Canvas which lags)
    parent,
    width:  "100%",
    height: "100%",
    backgroundColor: "#060810",
    resolution: window.devicePixelRatio || 1,

    // ── PHYSICS ────────────────────────────────────────────────
    // Fixed timestep at 60fps — physics never varies by device speed
    // This is the #1 fix for lag and inconsistent gameplay
    physics: {
      default: "arcade",
      arcade: {
        fps:      60,             // fixed 60 ticks/second
        gravity:  { x: 0, y: 0 },
        debug:    import.meta.env.DEV,
      },
    },

    // ── RENDER SETTINGS ────────────────────────────────────────
    render: {
      antialias:         true,
      antialiasGL:       true,
      pixelArt:          false,
      roundPixels:       false,
      transparent:       false,
      clearBeforeRender: true,
      powerPreference:   "high-performance",  // request discrete GPU
      batchSize:         4096,                // max sprites per draw call
    },

    // ── INPUT ──────────────────────────────────────────────────
    input: {
      keyboard:   true,
      gamepad:    true,           // controller support
      touch:      true,
      mouse:      true,
    },

    // ── AUDIO ─────────────────────────────────────────────────
    audio: {
      disableWebAudio: false,
    },

    // ── SCALE ─────────────────────────────────────────────────
    // Responsive — fills container, maintains aspect ratio
    scale: {
      mode:            Phaser.Scale.RESIZE,
      autoCenter:      Phaser.Scale.CENTER_BOTH,
      resizeInterval:  100,
    },

    // ── SCENES ────────────────────────────────────────────────
    // Boot → preloads assets
    // Race → main game loop
    // HUD  → overlaid UI (runs in parallel with Race)
    scene: [BootScene, RaceScene, HUDScene],

    // ── PASS OMNIRACE CONFIG TO GAME ──────────────────────────
    callbacks: {
      preBoot: (game) => {
        game.registry.set("omnirace", options);
        game.registry.set("chain",    options.chain    ?? "base");
        game.registry.set("entryFee", options.entryFee ?? 1);
        game.registry.set("raceId",   options.raceId   ?? null);
        game.registry.set("laps",     options.laps     ?? 3);
        game.registry.set("players",  options.players  ?? []);
      },
    },
  };

  return new Phaser.Game(config);
}

/**
 * Safely destroys the Phaser instance.
 * Call this in React useEffect cleanup.
 */
export function destroyGame(game) {
  if (game && !game.isDestroyed) {
    game.destroy(true);
  }
}
