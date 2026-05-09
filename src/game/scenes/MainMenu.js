/**
 * OMNIRACE — MainMenu Scene (stub)
 * Full UI built in next layer using HTML overlay + Phaser background
 */
export class MainMenu extends Phaser.Scene {
  constructor() { super({ key: "MainMenu" }); }

  create() {
    const W = this.scale.width, H = this.scale.height;

    // Animated grid background
    const g = this.add.graphics();
    g.lineStyle(1, 0x00f5c4, 0.04);
    for (let x = 0; x < W; x += 40) { g.lineBetween(x, 0, x, H); }
    for (let y = 0; y < H; y += 40) { g.lineBetween(0, y, W, y); }

    // Logo
    this.add.text(W / 2, H / 2 - 80, "OMNI", {
      fontFamily: "Orbitron", fontSize: "clamp(40px, 8vw, 80px)",
      color: "#e8eaf0", fontStyle: "900",
    }).setOrigin(0.5);

    this.add.text(W / 2, H / 2, "RACE", {
      fontFamily: "Orbitron", fontSize: "clamp(40px, 8vw, 80px)",
      color: "#00f5c4", fontStyle: "900",
    }).setOrigin(0.5);

    this.add.text(W / 2, H / 2 + 80, "Race & Earn USDC on Base & Arc", {
      fontFamily: "Rajdhani", fontSize: "18px",
      color: "rgba(232,234,240,0.55)", letterSpacing: 2,
    }).setOrigin(0.5);

    // Start button
    const btn = this.add.text(W / 2, H / 2 + 150, "[ BROWSE RACES ]", {
      fontFamily: "Orbitron", fontSize: "16px",
      color: "#050811", backgroundColor: "#00f5c4",
      padding: { x: 28, y: 14 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on("pointerover",  () => btn.setStyle({ color: "#050811", backgroundColor: "#00c49a" }));
    btn.on("pointerout",   () => btn.setStyle({ color: "#050811", backgroundColor: "#00f5c4" }));
    btn.on("pointerdown",  () => this.scene.start("Lobby"));

    // Chain badges
    this.add.text(W / 2 - 80, H - 40, "BASE · 8453", {
      fontFamily: "Orbitron", fontSize: "11px", color: "#4d8dff",
    }).setOrigin(0.5);

    this.add.text(W / 2, H - 40, "⟷", {
      fontFamily: "Rajdhani", fontSize: "14px", color: "rgba(232,234,240,0.3)",
    }).setOrigin(0.5);

    this.add.text(W / 2 + 80, H - 40, "ARC · 1516", {
      fontFamily: "Orbitron", fontSize: "11px", color: "#00f5c4",
    }).setOrigin(0.5);
  }
}
