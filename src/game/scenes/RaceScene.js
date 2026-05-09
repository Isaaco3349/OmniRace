// src/game/scenes/RaceScene.js
// ─────────────────────────────────────────────────────────────────
// OmniRace — Race Scene (main game loop)
// Phaser Arcade Physics · Fixed 60fps timestep · WebGL rendering
//
// Architecture:
//  - Physics runs at fixed 60 ticks/second (set in engine config)
//  - Rendering is independent — catches up without affecting physics
//  - Result: silky 60fps on desktop, solid 45-60fps on mid-range mobile
// ─────────────────────────────────────────────────────────────────

import Phaser from "phaser";

const TRACK_COLOR    = 0x111520;
const TRACK_EDGE     = 0x00f5c4;
const GRID_COLOR     = 0x0c1020;
const CAR_COLORS     = [0x00f5c4, 0xff3e6c, 0xf5c400, 0x4d8dff, 0xff8c45, 0xcc44ff];

export class RaceScene extends Phaser.Scene {
  constructor() {
    super({ key: "RaceScene" });

    // Game state
    this.player     = null;
    this.bots       = [];
    this.cursors    = null;
    this.wasd       = null;
    this.trackPath  = [];
    this.lapCount   = 0;
    this.raceTime   = 0;
    this.raceActive = false;
    this.lastCheckpoint = 0;
  }

  // ── SCENE LIFECYCLE ────────────────────────────────────────────

  create() {
    const cfg    = this.registry.get("omnirace");
    const laps   = this.registry.get("laps") ?? 3;
    const { width, height } = this.cameras.main;

    // Build track geometry
    this.trackPath = this._buildTrackPath(width, height);

    // Draw track
    this._drawTrack(width, height);

    // Spawn player car
    const start  = this.trackPath[0];
    this.player  = this._createCar(start.x, start.y + 30, CAR_COLORS[0], true);

    // Spawn bot cars
    const botSpeeds = [180, 200, 220]; // px/sec — tuned for fair racing
    this.bots = botSpeeds.map((speed, i) => {
      const bot = this._createCar(start.x + (i + 1) * 22, start.y + 60 + i * 28, CAR_COLORS[i + 1], false);
      bot.setData("speed", speed);
      bot.setData("progress", -(i + 1) * 0.02); // staggered start
      bot.setData("lap", 1);
      return bot;
    });

    // ── INPUT ──────────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd    = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // Touch controls (mobile)
    this.input.on("pointerdown", (ptr) => {
      if (ptr.x < width / 2) {
        this.player.setData("touchLeft", true);
      } else {
        this.player.setData("touchRight", true);
      }
      this.player.setData("touchAccel", true);
    });
    this.input.on("pointerup", () => {
      this.player.setData("touchLeft",  false);
      this.player.setData("touchRight", false);
      this.player.setData("touchAccel", false);
    });

    // ── CAMERA ────────────────────────────────────────────────
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(1);

    // ── COUNTDOWN ─────────────────────────────────────────────
    this._startCountdown(() => {
      this.raceActive = true;
      this.raceTime   = 0;
    });

    // Emit to HUD and React
    this.events.on("shutdown", this._cleanup, this);
  }

  // ── MAIN UPDATE LOOP (runs at fixed 60fps) ─────────────────────
  update(time, delta) {
    if (!this.raceActive) return;

    this.raceTime += delta;

    // ── PLAYER PHYSICS ────────────────────────────────────────
    this._updatePlayer(delta);

    // ── BOT AI ───────────────────────────────────────────────
    this._updateBots(delta);

    // ── LAP DETECTION ─────────────────────────────────────────
    this._checkLaps();

    // ── EMIT HUD DATA ─────────────────────────────────────────
    // HUDScene listens to these events
    this.scene.get("HUDScene")?.events.emit("gameUpdate", {
      speed:    Math.abs(this.player.getData("speed") ?? 0),
      lap:      this.lapCount + 1,
      time:     this.raceTime,
      position: this._getPosition(),
    });
  }

  // ── PLAYER MOVEMENT ────────────────────────────────────────────
  _updatePlayer(delta) {
    const dt       = delta / 16.67;            // normalise to 60fps
    const maxSpeed = 320;                       // px/sec
    const accelRate= 220 * dt;
    const friction = 0.94;
    const turnRate = 3.2 * dt;

    const accel = this.cursors.up.isDown    || this.wasd.up.isDown    || this.player.getData("touchAccel");
    const brake = this.cursors.down.isDown  || this.wasd.down.isDown;
    const left  = this.cursors.left.isDown  || this.wasd.left.isDown  || this.player.getData("touchLeft");
    const right = this.cursors.right.isDown || this.wasd.right.isDown || this.player.getData("touchRight");

    let speed = this.player.getData("speed") ?? 0;

    if (accel) speed = Math.min(speed + accelRate, maxSpeed);
    else if (brake) speed = Math.max(speed - accelRate * 0.5, -maxSpeed * 0.3);
    else speed *= friction;

    if (Math.abs(speed) > 5) {
      let angle = this.player.rotation;
      if (left)  angle -= turnRate * (speed / maxSpeed);
      if (right) angle += turnRate * (speed / maxSpeed);
      this.player.setRotation(angle);
    }

    const vx = Math.cos(this.player.rotation - Math.PI / 2) * speed * (delta / 1000);
    const vy = Math.sin(this.player.rotation - Math.PI / 2) * speed * (delta / 1000);
    this.player.x += vx;
    this.player.y += vy;
    this.player.setData("speed", speed);
    this.player.setData("displaySpeed", Math.abs(Math.round(speed * 0.42))); // px/s → km/h approx
  }

  // ── BOT AI ────────────────────────────────────────────────────
  _updateBots(delta) {
    const N = this.trackPath.length;
    this.bots.forEach((bot) => {
      let progress = bot.getData("progress");
      const speed  = bot.getData("speed");

      // Move along track path
      progress = (progress + (speed / 10000) * delta + 1) % 1;
      bot.setData("progress", progress);

      const idx    = Math.floor(progress * N);
      const target = this.trackPath[idx % N];
      const next   = this.trackPath[(idx + 1) % N];

      // Smooth follow
      bot.x += (target.x - bot.x) * 0.12;
      bot.y += (target.y - bot.y) * 0.12;

      // Face direction of travel
      const angle = Math.atan2(next.y - target.y, next.x - target.x);
      bot.setRotation(angle + Math.PI / 2);
    });
  }

  // ── LAP DETECTION ─────────────────────────────────────────────
  _checkLaps() {
    const N = this.trackPath.length;
    let nearIdx = 0, nearDist = Infinity;
    this.trackPath.forEach((pt, i) => {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, pt.x, pt.y);
      if (d < nearDist) { nearDist = d; nearIdx = i; }
    });

    const progress = nearIdx / N;
    const prev     = this.player.getData("progress") ?? 0;

    // Crossed start/finish line
    if (Math.abs(progress - prev) > 0.5) {
      if (progress < prev) {
        this.lapCount++;
        this.scene.get("HUDScene")?.events.emit("lapComplete", this.lapCount);
        const totalLaps = this.registry.get("laps") ?? 3;
        if (this.lapCount >= totalLaps) {
          this._endRace(true);
        }
      }
    }
    this.player.setData("progress", progress);
  }

  // ── POSITION CALC ─────────────────────────────────────────────
  _getPosition() {
    const playerProg = this.player.getData("progress") ?? 0;
    const allProgs   = [playerProg, ...this.bots.map(b => b.getData("progress") ?? 0)];
    allProgs.sort((a, b) => b - a);
    return allProgs.indexOf(playerProg) + 1;
  }

  // ── END RACE ──────────────────────────────────────────────────
  _endRace(won) {
    this.raceActive = false;
    this.time.delayedCall(500, () => {
      this.game.events.emit("raceEnd", {
        won,
        time:     this.raceTime,
        laps:     this.lapCount,
        position: this._getPosition(),
      });
    });
  }

  // ── TRACK BUILDER ─────────────────────────────────────────────
  _buildTrackPath(W, H) {
    const pts   = [];
    const steps = 120;
    const cx = W / 2, cy = H / 2;
    for (let i = 0; i < steps; i++) {
      const t  = (i / steps) * Math.PI * 2;
      const rx = W * 0.38 + Math.sin(t * 2) * 32 + Math.sin(t * 3) * 16;
      const ry = H * 0.38 + Math.cos(t * 2) * 22 + Math.cos(t * 4) * 12;
      pts.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry });
    }
    return pts;
  }

  // ── DRAW TRACK ────────────────────────────────────────────────
  _drawTrack(W, H) {
    const gfx = this.add.graphics();

    // Track surface
    gfx.lineStyle(36, TRACK_COLOR, 1);
    gfx.beginPath();
    this.trackPath.forEach((p, i) => i === 0 ? gfx.moveTo(p.x, p.y) : gfx.lineTo(p.x, p.y));
    gfx.closePath();
    gfx.strokePath();

    // Neon edge glow
    gfx.lineStyle(2, TRACK_EDGE, 0.6);
    gfx.beginPath();
    this.trackPath.forEach((p, i) => i === 0 ? gfx.moveTo(p.x, p.y) : gfx.lineTo(p.x, p.y));
    gfx.closePath();
    gfx.strokePath();

    // Start/finish line
    const sf = this.trackPath[0];
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRect(sf.x - 16, sf.y - 4, 32, 8);
  }

  // ── CAR FACTORY ───────────────────────────────────────────────
  _createCar(x, y, color, isPlayer) {
    const gfx = this.add.graphics();

    // Car body
    gfx.fillStyle(color, 1);
    gfx.fillRoundedRect(-7, -12, 14, 24, 3);

    // Cockpit
    gfx.fillStyle(0x000000, 0.7);
    gfx.fillRoundedRect(-4, -6, 8, 10, 2);

    // Wheels
    gfx.fillStyle(0x222222, 1);
    [[-8, -8], [-8, 8], [8, -8], [8, 8]].forEach(([wx, wy]) => {
      gfx.fillRoundedRect(wx - 3, wy - 4, 6, 8, 1);
    });

    // Headlights (player only)
    if (isPlayer) {
      gfx.fillStyle(0xffffff, 1);
      gfx.fillCircle(-5, -11, 2);
      gfx.fillCircle( 5, -11, 2);
    }

    // Convert graphics to texture for performance
    const key = `car_${color}_${isPlayer}`;
    if (!this.textures.exists(key)) {
      gfx.generateTexture(key, 30, 50);
    }
    gfx.destroy();

    const car = this.physics.add.image(x, y, key);
    car.setData("speed",    0);
    car.setData("progress", 0);
    car.setData("isPlayer", isPlayer);
    car.setDepth(isPlayer ? 10 : 5);

    return car;
  }

  // ── COUNTDOWN ─────────────────────────────────────────────────
  _startCountdown(onComplete) {
    const { width, height } = this.cameras.main;
    let count = 3;

    const text = this.add.text(width / 2, height / 2, "3", {
      fontFamily: "Orbitron, monospace",
      fontSize:   "96px",
      fontStyle:  "900",
      color:      "#00f5c4",
    }).setOrigin(0.5).setDepth(100);

    const tick = () => {
      count--;
      if (count === 0) {
        text.setText("GO!").setColor("#f5c400");
        this.time.delayedCall(700, () => { text.destroy(); onComplete(); });
      } else if (count > 0) {
        text.setText(String(count));
        this.tweens.add({ targets: text, scaleX: 1.5, scaleY: 1.5, duration: 100, yoyo: true });
        this.time.delayedCall(800, tick);
      }
    };
    this.time.delayedCall(800, tick);
  }

  _cleanup() {
    this.input.removeAllListeners();
  }
}
