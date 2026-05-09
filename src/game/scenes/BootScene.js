// src/game/scenes/BootScene.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Boot Scene
// Preloads ALL assets before game starts.
// Race scene only launches when everything is cached — no mid-race stutters.
// ─────────────────────────────────────────────────────────────────

import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload() {
    const { width, height } = this.cameras.main;

    // ── LOADING BAR UI ──────────────────────────────────────────
    const barBg = this.add.rectangle(width / 2, height / 2, 400, 6, 0x1a1f2e);
    const bar   = this.add.rectangle(width / 2 - 200, height / 2, 0, 6, 0x00f5c4);
    bar.setOrigin(0, 0.5);

    const label = this.add.text(width / 2, height / 2 + 24, "Loading OmniRace...", {
      fontFamily: "Orbitron, monospace",
      fontSize:   "13px",
      color:      "#rgba(232,234,240,0.5)",
      align:      "center",
    }).setOrigin(0.5);

    this.load.on("progress", (value) => {
      bar.width = 400 * value;
      label.setText(`Loading... ${Math.floor(value * 100)}%`);
    });

    this.load.on("complete", () => {
      label.setText("Ready!");
    });

    // ── LOAD GAME ASSETS ────────────────────────────────────────
    // Sprite atlases — batch textures = fewer GPU draw calls = no lag
    // TODO: replace placeholder URLs with real assets in /public/assets/

    // Cars (sprite sheet: 6 car colors, 8 rotation frames each)
    // this.load.atlas("cars", "/assets/cars.png", "/assets/cars.json");

    // Track tiles (sprite sheet: track segments, barriers, markings)
    // this.load.atlas("track", "/assets/track.png", "/assets/track.json");

    // UI sprites (icons, buttons, chain badges)
    // this.load.atlas("ui", "/assets/ui.png", "/assets/ui.json");

    // Audio
    // this.load.audio("engine",   "/assets/audio/engine.mp3");
    // this.load.audio("race-bgm", "/assets/audio/race-bgm.mp3");
    // this.load.audio("win",      "/assets/audio/win.mp3");
    // this.load.audio("crash",    "/assets/audio/crash.mp3");

    // Track data (JSON path definitions)
    // this.load.json("track-neon",  "/assets/tracks/neon-circuit.json");
    // this.load.json("track-chain", "/assets/tracks/chain-drift.json");
  }

  create() {
    // Small delay so loading bar completes visually
    this.time.delayedCall(300, () => {
      this.scene.start("RaceScene");
      this.scene.launch("HUDScene"); // HUD runs parallel on top
    });
  }
}
