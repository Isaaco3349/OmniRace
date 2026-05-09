/**
 * OMNIRACE — Loading Scene
 * Preloads all game assets. Updates the HTML loading bar.
 * Transitions to MainMenu when done.
 */
export class Loading extends Phaser.Scene {
  constructor() {
    super({ key: "Loading" });
  }

  preload() {
    const bar    = document.getElementById("loading-bar");
    const status = document.getElementById("loading-status");

    // ── Progress events ────────────────────────────────────
    this.load.on("progress", (value) => {
      if (bar) bar.style.width = Math.round(value * 100) + "%";
    });

    this.load.on("fileprogress", (file) => {
      if (status) status.textContent = "Loading " + file.key + "...";
    });

    this.load.on("complete", () => {
      if (status) status.textContent = "Ready.";
    });

    // ── Assets ────────────────────────────────────────────
    // Placeholder colours for now — replace with real sprites
    // when your artist delivers assets in /public/assets/sprites/

    // Cars — each colour = different player/bot
    this.load.image("car-player", "/assets/sprites/car-player.png");
    this.load.image("car-bot-1",  "/assets/sprites/car-bot-1.png");
    this.load.image("car-bot-2",  "/assets/sprites/car-bot-2.png");
    this.load.image("car-bot-3",  "/assets/sprites/car-bot-3.png");

    // Track tileset
    this.load.image("track-road",   "/assets/sprites/track-road.png");
    this.load.image("track-border", "/assets/sprites/track-border.png");
    this.load.image("track-bg",     "/assets/sprites/track-bg.png");

    // UI sprites
    this.load.image("logo", "/assets/sprites/logo.png");

    // Audio
    this.load.audio("engine-loop", "/assets/sounds/engine-loop.mp3");
    this.load.audio("race-start",  "/assets/sounds/race-start.mp3");
    this.load.audio("race-win",    "/assets/sounds/race-win.mp3");
    this.load.audio("race-lose",   "/assets/sounds/race-lose.mp3");
    this.load.audio("ui-click",    "/assets/sounds/ui-click.mp3");

    // NOTE: If any file is missing during dev Phaser logs a warning
    // but won't crash. Scenes handle missing assets gracefully.
  }

  create() {
    // Fade out loading screen then start main menu
    const loadingEl = document.getElementById("loading-screen");
    if (loadingEl) {
      loadingEl.classList.add("hidden");
      setTimeout(() => {
        loadingEl.style.display = "none";
        this.scene.start("MainMenu");
      }, 400);
    } else {
      this.scene.start("MainMenu");
    }
  }
}
