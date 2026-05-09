/**
 * OMNIRACE — Results Scene
 * Shows podium + USDC payout breakdown
 */
export class Results extends Phaser.Scene {
    constructor() { super({ key: "Results" }); }
  
    init(data) { this.resultData = data || {}; }
  
    create() {
      const W = this.scale.width, H = this.scale.height;
      const { won, time, raceData = {} } = this.resultData;
  
      const entry   = raceData.entry   || 1;
      const players = raceData.players || 6;
      const pot     = entry * players;
      const fee     = pot * 0.05;
      const prize   = won ? (pot - fee) * 0.7 : 0;
      const net     = won ? prize - entry : -entry;
  
      this.add.text(W / 2, H / 2 - 140,
        won ? "VICTORY!" : "RACE OVER",
        {
          fontFamily: "Orbitron", fontSize: "40px",
          color: won ? "#00f5c4" : "#ff3e6c", fontStyle: "900",
        }
      ).setOrigin(0.5);
  
      this.add.text(W / 2, H / 2 - 80, "Time: " + (time || "--"), {
        fontFamily: "Rajdhani", fontSize: "18px",
        color: "rgba(232,234,240,0.6)",
      }).setOrigin(0.5);
  
      const rows = [
        ["Entry paid",        "-$"  + entry.toFixed(2),                         "#e8eaf0"],
        ["Prize won",         "+$"  + prize.toFixed(2),                         "#00f5c4"],
        ["Platform fee (5%)", "-$"  + fee.toFixed(2),                           "rgba(232,234,240,0.4)"],
        ["Net USDC",          (net >= 0 ? "+" : "") + "$" + Math.abs(net).toFixed(2),
          net >= 0 ? "#00f5c4" : "#ff3e6c"],
      ];
  
      rows.forEach(([label, val, color], i) => {
        this.add.text(W / 2 - 120, H / 2 - 20 + i * 32, label, {
          fontFamily: "Rajdhani", fontSize: "15px",
          color: "rgba(232,234,240,0.55)",
        });
        this.add.text(W / 2 + 120, H / 2 - 20 + i * 32, val, {
          fontFamily: "Orbitron", fontSize: "14px", color,
        }).setOrigin(1, 0);
      });
  
      const again = this.add.text(W / 2 - 80, H / 2 + 140, "[ RACE AGAIN ]", {
        fontFamily: "Orbitron", fontSize: "14px",
        color: "#050811", backgroundColor: "#00f5c4",
        padding: { x: 18, y: 10 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  
      again.on("pointerdown", () => this.scene.start("Lobby"));
  
      const home = this.add.text(W / 2 + 80, H / 2 + 140, "[ HOME ]", {
        fontFamily: "Orbitron", fontSize: "14px",
        color: "#e8eaf0", backgroundColor: "rgba(255,255,255,0.06)",
        padding: { x: 18, y: 10 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  
      home.on("pointerdown", () => this.scene.start("MainMenu"));
    }
  }