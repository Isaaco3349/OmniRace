/**
 * OMNIRACE — Lobby Scene (stub)
 * Full lobby UI comes in Layer 3 (wagmi wallet integration)
 */
export class Lobby extends Phaser.Scene {
  constructor() { super({ key: "Lobby" }); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    const chain = window.OMNIRACE.activeChain;

    this.add.text(W / 2, H / 2 - 60, "RACE LOBBY", {
      fontFamily: "Orbitron", fontSize: "28px", color: "#00f5c4",
    }).setOrigin(0.5);

    this.add.text(W / 2, H / 2, "Active chain: " + chain.name + " · " + chain.id, {
      fontFamily: "Rajdhani", fontSize: "16px",
      color: "rgba(232,234,240,0.55)",
    }).setOrigin(0.5);

    // Quick start race (dev shortcut)
    const btn = this.add.text(W / 2, H / 2 + 80, "[ START TEST RACE ]", {
      fontFamily: "Orbitron", fontSize: "15px",
      color: "#050811", backgroundColor: "#00f5c4",
      padding: { x: 24, y: 12 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on("pointerdown", () => {
      this.scene.start("Race", {
        entry: 1, players: 6, laps: 3,
        chain: chain.name, track: "Neon Circuit",
      });
    });

    const back = this.add.text(W / 2, H / 2 + 150, "← Main Menu", {
      fontFamily: "Rajdhani", fontSize: "15px",
      color: "rgba(232,234,240,0.45)",
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    back.on("pointerover",  () => back.setColor("#e8eaf0"));
    back.on("pointerout",   () => back.setColor("rgba(232,234,240,0.45)"));
    back.on("pointerdown",  () => this.scene.start("MainMenu"));
  }
}

