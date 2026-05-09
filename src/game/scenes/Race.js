/**
 * OMNIRACE — Race Scene
 * Core game loop. Fixed timestep physics at 60fps.
 * WebGL rendered via Phaser 3 (no lag).
 */

const TRACK_COLOR    = 0x111520;
const TRACK_BORDER   = 0x00f5c4;
const PLAYER_COLOR   = 0x00f5c4;
const BOT_COLORS     = [0xff3e6c, 0xf5c400, 0x4d8dff];
const TOTAL_LAPS     = 3;
const PLAYER_SPEED   = 320;
const BOT_SPEEDS     = [210, 240, 270];

export class Race extends Phaser.Scene {
  constructor() {
    super({ key: "Race" });
  }

  init(data) {
    this.raceData = data || {};
    this.currentLap = 1;
    this.raceTime   = 0;
    this.finished   = false;
    this.position   = 1;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── Track ──────────────────────────────────────────────
    this.trackPoints = this.buildTrackPoints(W, H);
    this.drawTrack(W, H);

    // ── Player car ────────────────────────────────────────
    const start = this.trackPoints[0];
    this.player = this.createCar(start.x, start.y + 30, PLAYER_COLOR, true);

    // ── Bot cars ──────────────────────────────────────────
    this.bots = BOT_SPEEDS.map((speed, i) => {
      const bot = this.createCar(
        start.x + (i + 1) * 22,
        start.y + 60 + i * 32,
        BOT_COLORS[i],
        false
      );
      bot.botSpeed    = speed;
      bot.progress    = -(i + 1) * 0.025;
      bot.lapCount    = 1;
      return bot;
    });

    // ── Input ─────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd    = this.input.keyboard.addKeys("W,A,S,D");

    // Touch controls for mobile
    this.input.on("pointerdown", (p) => {
      if (p.x < W / 2) this.touchLeft  = true;
      else              this.touchRight = true;
      this.touchAccel = true;
    });
    this.input.on("pointerup", () => {
      this.touchLeft = this.touchRight = this.touchAccel = false;
    });

    // ── Camera ────────────────────────────────────────────
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(1.4);

    // ── Timer ─────────────────────────────────────────────
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => { if (!this.finished) this.raceTime++; },
    });

    // ── Countdown then go ─────────────────────────────────
    this.physics.pause();
    this.showCountdown(() => this.physics.resume());

    // ── HUD ───────────────────────────────────────────────
    this.buildHUD(W, H);
  }

  // ── Fixed-timestep update (called at physics fps = 60) ──
  update(time, delta) {
    if (this.finished) return;

    const dt = delta / 1000; // seconds

    // ── Player input ──────────────────────────────────────
    const left  = this.cursors.left.isDown  || this.wasd.A.isDown || this.touchLeft;
    const right = this.cursors.right.isDown || this.wasd.D.isDown || this.touchRight;
    const accel = this.cursors.up.isDown    || this.wasd.W.isDown || this.touchAccel;
    const brake = this.cursors.down.isDown  || this.wasd.S.isDown;

    if (accel) {
      this.physics.velocityFromRotation(
        this.player.rotation, PLAYER_SPEED,
        this.player.body.acceleration
      );
    } else if (brake) {
      this.physics.velocityFromRotation(
        this.player.rotation, -PLAYER_SPEED * 0.5,
        this.player.body.acceleration
      );
    } else {
      this.player.body.setAcceleration(0);
    }

    if (left)  this.player.body.setAngularVelocity(-180);
    else if (right) this.player.body.setAngularVelocity(180);
    else this.player.body.setAngularVelocity(0);

    // Drag
    this.player.body.setDamping(true);
    this.player.body.setDrag(0.98);
    this.player.body.setMaxSpeed(PLAYER_SPEED);

    // ── Bot movement ──────────────────────────────────────
    const N = this.trackPoints.length;
    this.bots.forEach(bot => {
      bot.progress = ((bot.progress || 0) + (bot.botSpeed / 60) * 0.001);
      if (bot.progress >= 1) {
        bot.progress -= 1;
        bot.lapCount = (bot.lapCount || 1) + 1;
      }
      const idx    = Math.floor(((bot.progress + 1) % 1) * N);
      const target = this.trackPoints[idx];
      const angle  = Phaser.Math.Angle.Between(bot.x, bot.y, target.x, target.y);
      bot.setRotation(angle + Math.PI / 2);
      bot.x += Math.cos(angle) * bot.botSpeed * dt;
      bot.y += Math.sin(angle) * bot.botSpeed * dt;
    });

    // ── Lap detection ─────────────────────────────────────
    this.checkLap();

    // ── HUD ───────────────────────────────────────────────
    this.updateHUD();
  }

  // ── Track builder ────────────────────────────────────────
  buildTrackPoints(W, H) {
    const pts = [], steps = 120;
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < steps; i++) {
      const t  = (i / steps) * Math.PI * 2;
      const rx = W * 0.38 + Math.sin(t * 2) * 40 + Math.sin(t * 3) * 18;
      const ry = H * 0.36 + Math.cos(t * 2) * 28 + Math.cos(t * 4) * 12;
      pts.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry });
    }
    return pts;
  }

  drawTrack(W, H) {
    const g = this.add.graphics();

    // Outer track — dark surface
    g.lineStyle(52, TRACK_COLOR, 1);
    g.beginPath();
    this.trackPoints.forEach((p, i) =>
      i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)
    );
    g.closePath();
    g.strokePath();

    // Neon border — inner glow line
    g.lineStyle(2, TRACK_BORDER, 0.6);
    g.beginPath();
    this.trackPoints.forEach((p, i) =>
      i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)
    );
    g.closePath();
    g.strokePath();

    // Start/finish line
    const sf = this.trackPoints[0];
    g.fillStyle(0xffffff, 0.9);
    g.fillRect(sf.x - 18, sf.y - 5, 36, 10);
  }

  createCar(x, y, color, isPlayer) {
    const g = this.add.graphics();

    // Body
    g.fillStyle(color, 1);
    g.fillRoundedRect(-9, -14, 18, 28, 4);

    // Cockpit
    g.fillStyle(0x000000, 0.7);
    g.fillRoundedRect(-5, -6, 10, 12, 2);

    // Headlights (player only)
    if (isPlayer) {
      g.fillStyle(0xffffff, 1);
      g.fillCircle(-6, -13, 2.5);
      g.fillCircle(6, -13, 2.5);
    }

    // Convert to texture so physics can use it
    const key = "car_" + Math.random().toString(36).slice(2);
    g.generateTexture(key, 18, 28);
    g.destroy();

    const car = this.physics.add.image(x, y, key);
    car.setCollideWorldBounds(false);

    if (isPlayer) {
      car.body.setAngularDrag(300);
    }

    return car;
  }

  checkLap() {
    const sf   = this.trackPoints[0];
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, sf.x, sf.y);

    if (dist < 30 && !this._lapCooldown) {
      this._lapCooldown = true;
      this.currentLap++;

      if (this.currentLap > TOTAL_LAPS) {
        this.endRace(true);
      }

      this.time.delayedCall(2000, () => { this._lapCooldown = false; });
    }
  }

  buildHUD(W, H) {
    // HUD text — lives in a fixed camera so it doesn't scroll
    const hudCam = this.cameras.add(0, 0, W, H);
    hudCam.setScroll(0, 0);

    this.hudLap   = this.add.text(20, 20, "LAP 1 / " + TOTAL_LAPS, {
      fontFamily: "Orbitron", fontSize: "18px", color: "#00f5c4",
    }).setScrollFactor(0);

    this.hudTime  = this.add.text(20, 50, "0:00", {
      fontFamily: "Orbitron", fontSize: "14px", color: "#e8eaf0",
    }).setScrollFactor(0);

    this.hudPos   = this.add.text(W - 20, 20, "P1", {
      fontFamily: "Orbitron", fontSize: "22px", color: "#f5c400",
    }).setOrigin(1, 0).setScrollFactor(0);

    this.hudPrize = this.add.text(W - 20, 50,
      "$" + ((this.raceData.entry || 1) * (this.raceData.players || 6) * 0.95).toFixed(2) + " POT",
      { fontFamily: "Rajdhani", fontSize: "14px", color: "#4d8dff" }
    ).setOrigin(1, 0).setScrollFactor(0);
  }

  updateHUD() {
    if (!this.hudLap) return;

    const m = Math.floor(this.raceTime / 60);
    const s = this.raceTime % 60;
    this.hudTime.setText(m + ":" + (s < 10 ? "0" : "") + s);
    this.hudLap.setText("LAP " + Math.min(this.currentLap, TOTAL_LAPS) + " / " + TOTAL_LAPS);
  }

  showCountdown(onGo) {
    const W = this.scale.width, H = this.scale.height;
    let count = 3;

    const txt = this.add.text(W / 2, H / 2, "3", {
      fontFamily: "Orbitron", fontSize: "120px",
      color: "#00f5c4", stroke: "#050811", strokeThickness: 6,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

    const tick = () => {
      count--;
      if (count === 0) {
        txt.setText("GO!").setColor("#f5c400");
        this.time.delayedCall(700, () => { txt.destroy(); onGo(); });
      } else if (count > 0) {
        txt.setText(String(count));
        this.tweens.add({ targets: txt, scale: { from: 1.5, to: 1 }, duration: 600, ease: "Back.Out" });
        this.time.delayedCall(800, tick);
      }
    };

    this.time.delayedCall(800, tick);
  }

  endRace(won) {
    if (this.finished) return;
    this.finished = true;
    this.physics.pause();
    this.timerEvent.remove();

    const m = Math.floor(this.raceTime / 60);
    const s = this.raceTime % 60;

    this.time.delayedCall(1200, () => {
      this.scene.start("Results", {
        won,
        time:      m + ":" + (s < 10 ? "0" : "") + s,
        lap:       this.currentLap,
        raceData:  this.raceData,
        position:  won ? 1 : 2,
      });
    });
  }
}
