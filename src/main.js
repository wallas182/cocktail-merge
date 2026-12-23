import Phaser from "phaser";
import "./style.css";
import tropicalBackground from "./assets/tropical-board.webp?inline";
import { DRINKS, COMBOS, goalsFor, canMerge } from "./catalog.js";
import { makeDrinkTextures } from "./art.js";
import { audio } from "./audio.js";
import { MenuScene } from "./menu.js";
import { calculatePoints, calculateStars } from "./scoring.js";
import { LevelsScene } from "./levels.js";

const W = 720,
  H = 1280;
// Limites em perspectiva para acompanhar a bancada tropical.
const BOARD = {
  top: 360,
  bottom: 1040,
  danger: 882,
  topLeft: 126,
  topRight: 594,
  bottomLeft: 10,
  bottomRight: 710,
  launchX: 360,
  launchY: 1000,
};
const COLORS = {
  ink: "#173a3e",
  cream: "#fff4db",
  green: "#baf2ce",
  muted: "#a9cbc6",
};

function boundsAt(y) {
  const t = Phaser.Math.Clamp(
    (y - BOARD.top) / (BOARD.bottom - BOARD.top),
    0,
    1,
  );
  return {
    left: Phaser.Math.Linear(BOARD.topLeft, BOARD.bottomLeft, t),
    right: Phaser.Math.Linear(BOARD.topRight, BOARD.bottomRight, t),
  };
}

class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  preload() {
    this.load.image("tropical-bg", tropicalBackground);
  }

  create(data = {}) {
    const savedPhase = Number(localStorage.getItem("cocktailSavedPhase")) || 1;

    this.phase = data.phase || savedPhase;

    const savedUnlockedPhase =
      Number(localStorage.getItem("cocktailUnlockedPhase")) || 1;

    this.unlockedPhase = Math.max(savedUnlockedPhase, savedPhase, this.phase);

    localStorage.setItem("cocktailUnlockedPhase", String(this.unlockedPhase));
    localStorage.setItem("cocktailSavedPhase", String(this.phase));
    this.goals = goalsFor(this.phase);
    this.pieces = new Set();
    this.mergeQueue = [];
    this.mergeQueued = new WeakSet();
    this.state = "ready";
    this.score = 0;
    this.bestScore = Number(localStorage.getItem("cocktailBestScore")) || 0;
    this.shots = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.swapsLeft = 1;
    this.upgradesLeft = 1;
    this.currentTier = 0;
    this.nextTier = 0;
    this.lastBump = 0;
    this.aimX = W / 2;
    this.aimY = BOARD.top + 80;
    makeDrinkTextures(this);
    this.drawBackground();
    this.createWalls();
    this.createHUD();
    this.createLauncher();
    this.matter.world.on("collisionstart", this.onCollision, this);
    this.input.on("pointermove", this.onMove, this);
    this.input.on("pointerup", this.onRelease, this);
    this.events.once("shutdown", () => {
      this.matter?.world?.off("collisionstart", this.onCollision, this);
      this.input?.off("pointermove", this.onMove, this);
      this.input?.off("pointerup", this.onRelease, this);
    });
  }

  label(x, y, txt, size = 28, color = COLORS.cream, style = "normal") {
    return this.add
      .text(x, y, txt, {
        fontFamily: "Trebuchet MS, Arial, sans-serif",
        fontSize: size + "px",
        fontStyle: style,
        color,
      })
      .setOrigin(0.5);
  }

  drawBackground() {
    this.cameras.main.setBackgroundColor("#0a3037");
    this.add
      .image(W / 2, H / 2, "tropical-bg")
      .setDisplaySize(W, H)
      .setDepth(-20);

    // Faixa de perigo em perspectiva, acompanhando a largura da bancada.
    const g = this.add.graphics().setDepth(1);
    const danger = boundsAt(BOARD.danger),
      bottom = boundsAt(BOARD.bottom);
    g.fillStyle(0xe85c4b, 0.13);
    g.beginPath();
    g.moveTo(danger.left, BOARD.danger);
    g.lineTo(danger.right, BOARD.danger);
    g.lineTo(bottom.right, BOARD.bottom);
    g.lineTo(bottom.left, BOARD.bottom);
    g.closePath();
    g.fillPath();
    g.lineStyle(4, 0xfff5df, 0.96);
    for (let x = danger.left + 4; x < danger.right - 4; x += 28)
      g.lineBetween(
        x,
        BOARD.danger,
        Math.min(x + 16, danger.right - 4),
        BOARD.danger,
      );
    g.fillStyle(0x9b4237, 0.94);
    g.fillRoundedRect(285, BOARD.danger - 15, 150, 30, 14);
    this.label(
      360,
      BOARD.danger,
      "ZONA DE PERIGO",
      16,
      "#fff5df",
      "bold",
    ).setDepth(2);
  }

  createWalls() {
    const { top, bottom, topLeft, topRight, bottomLeft, bottomRight } = BOARD;
    const opt = {
      isStatic: true,
      restitution: 0.72,
      friction: 0.1,
      label: "wall",
    };
    const sideHeight = Math.hypot(bottom - top, bottomLeft - topLeft);
    const leftAngle = Math.atan2(topLeft - bottomLeft, bottom - top);

    const rightAngle = Math.atan2(topRight - bottomRight, bottom - top);
    this.matter.add.rectangle(
      (topLeft + topRight) / 2,
      top - 9,
      topRight - topLeft + 28,
      18,
      opt,
    );
    this.matter.add.rectangle(
      (bottomLeft + bottomRight) / 2,
      bottom + 8,
      bottomRight - bottomLeft + 28,
      18,
      opt,
    );
    this.matter.add.rectangle(
      (topLeft + bottomLeft) / 2,
      (top + bottom) / 2,
      18,
      sideHeight + 28,
      { ...opt, angle: leftAngle },
    );
    this.matter.add.rectangle(
      (topRight + bottomRight) / 2,
      (top + bottom) / 2,
      18,
      sideHeight + 28,
      { ...opt, angle: rightAngle },
    );
  }

  button(x, y, width, height, label, fn, fill = 0x245657) {
    const bg = this.add
      .rectangle(x, y, width, height, fill)
      .setStrokeStyle(2, 0xffe0a0, 0.65)
      .setInteractive({ useHandCursor: true });
    const t = this.label(x, y, label, 20, "#fff6e0", "bold");
    bg.on("pointerdown", () => {
      audio.unlock();
      fn();
    });
    return { bg, t };
  }

  createHUD() {
    const top = this.add.graphics().setDepth(10);
    top.fillStyle(0x0b3b3f, 0.94);
    top.fillRoundedRect(28, 20, 664, 105, 24);
    top.lineStyle(3, 0xf5c66f, 0.95);
    top.strokeRoundedRect(28, 20, 664, 105, 24);
    this.add.image(82, 72, "drink-5").setDisplaySize(76, 76).setDepth(11);
    this.label(130, 51, "COCKTAIL", 27, "#fff2d0", "bold")
      .setOrigin(0, 0.5)
      .setDepth(11);
    this.label(130, 85, "MERGE", 36, "#ffc16f", "bold")
      .setOrigin(0, 0.5)
      .setDepth(11);
    const badge = this.add.graphics().setDepth(11);
    badge.fillStyle(0x245d58, 1);
    badge.fillRoundedRect(440, 35, 150, 74, 18);
    badge.lineStyle(2, 0x9ed5b2, 0.9);
    badge.strokeRoundedRect(440, 35, 150, 74, 18);
    this.label(515, 55, "FASE " + this.phase, 20, "#baf2ce", "bold").setDepth(
      12,
    );
    this.scoreText = this.label(
      515,
      87,
      "0 pts",
      22,
      "#fff4db",
      "bold",
    ).setDepth(12);
    this.soundButton = this.button(
      640,
      72,
      62,
      62,
      audio.enabled ? "♪" : "×",
      () => {
        this.soundButton.t.setText(audio.toggle() ? "♪" : "×");
      },
      0xc46b2d,
    );
    this.soundButton.bg.setDepth(11);
    this.soundButton.t.setDepth(12);

    this.bestScoreText = this.label(
      190,
      320,
      "RECORDE: " + this.bestScore,
      22,
      "#fff4db",
      "bold",
    )
      .setStroke("#173a3e", 4)
      .setDepth(12);
    this.comboText = this.label(550, 320, "COMBO: 0", 20, "#fff18a", "bold")
      .setStroke("#173a3e", 4)
      .setDepth(12);
    const panel = this.add.graphics().setDepth(10);
    panel.fillStyle(0xffedcf, 0.97);
    panel.fillRoundedRect(58, 145, 604, 145, 22);
    panel.lineStyle(4, 0x985b34, 0.95);
    panel.strokeRoundedRect(58, 145, 604, 145, 22);
    this.label(360, 166, "OBJETIVOS DA FASE", 19, "#78452b", "bold").setDepth(
      11,
    );
    this.goalTexts = [];
    this.goalBarFills = [];
    this.goals.forEach((goal, i) => {
      const x = 82 + i * 300;
      this.add
        .image(x + 28, 224, "drink-" + goal.tier)
        .setDisplaySize(64, 64)
        .setDepth(11);
      this.label(x + 70, 204, DRINKS[goal.tier].name, 20, "#23504b", "bold")
        .setOrigin(0, 0.5)
        .setDepth(11);
      const t = this.label(
        x + 70,
        234,
        "0 / " + goal.count,
        18,
        "#765039",
        "bold",
      )
        .setOrigin(0, 0.5)
        .setDepth(11);
      this.goalTexts.push(t);
      const bar = this.add
        .rectangle(x + 70, 260, 190, 9, 0xd4c2a3)
        .setOrigin(0, 0.5)
        .setDepth(11);
      bar.setStrokeStyle(1, 0x9a795a, 0.5);
      const fill = this.add
        .rectangle(x + 70, 260, 2, 7, 0x49a86b)
        .setOrigin(0, 0.5)
        .setDepth(12)
        .setVisible(false);
      this.goalBarFills.push({ shape: fill, width: 188 });
    });
  }

  createLauncher() {
    this.aim = this.add.graphics().setDepth(5);
    const ring = this.add.graphics().setDepth(4);
    ring.fillStyle(0x5d321e, 0.24);
    ring.fillCircle(BOARD.launchX, BOARD.launchY, 68);
    ring.lineStyle(4, 0xffd47b, 0.98);
    ring.strokeCircle(BOARD.launchX, BOARD.launchY, 68);
    ring.lineStyle(2, 0xffffff, 0.6);
    ring.strokeCircle(BOARD.launchX, BOARD.launchY, 58);
    this.currentImage = this.add
      .image(BOARD.launchX, BOARD.launchY, "drink-0")
      .setDisplaySize(116, 116)
      .setDepth(6);
    this.label(360, 1080, "MIRE E SOLTE", 19, "#fff6e3", "bold")
      .setStroke("#75401f", 4)
      .setDepth(8);
    this.label(575, 1092, "PRÓXIMO", 17, "#fff6e3", "bold")
      .setStroke("#75401f", 4)
      .setDepth(8);
    this.nextImage = this.add
      .image(575, 1140, "drink-0")
      .setDisplaySize(82, 82)
      .setDepth(7);
    const reset = this.button(
      135,
      1138,
      150,
      58,
      "↻ REINICIAR",
      () => {
        if (this.state !== "finished")
          this.scene.restart({ phase: this.phase });
      },
      0xb75b2d,
    );
    reset.bg.setDepth(7);
    reset.t.setDepth(8);
    this.swapButton = this.button(
      135,
      1065,
      150,
      44,
      "TROCAR (1)",
      () => this.swapDrinks(),
      0x7653a3,
    );

    this.swapButton.bg.setDepth(7);
    this.swapButton.t.setDepth(8);
    this.upgradeButton = this.button(
      575,
      1065,
      150,
      44,
      "EVOLUIR (1)",
      () => this.upgradeDrink(),
      0xc46b2d,
    );

    this.upgradeButton.bg.setDepth(7);
    this.upgradeButton.t.setDepth(8);
    const menuButton = this.button(
      360,
      1138,
      140,
      58,
      "MENU",
      () => {
        if (window.confirm("Voltar ao menu?")) {
          this.scene.start("MenuScene");
        }
      },
      0x245657,
    );

    menuButton.bg.setDepth(7);
    menuButton.t.setDepth(8);
    this.status = this.label(
      360,
      1200,
      "Toque na bancada para lançar",
      21,
      "#fff8e9",
      "bold",
    )
      .setStroke("#75401f", 4)
      .setDepth(8);
    this.label(360, 1237, "Una dois drinks iguais", 16, "#ffe9c7", "bold")
      .setStroke("#75401f", 3)
      .setDepth(8);
    this.updateLauncher();
    this.drawAim();
  }

  upgradeDrink() {
    if (this.state !== "ready") return;
    if (this.upgradesLeft <= 0) return;
    if (this.currentTier >= DRINKS.length - 1) return;

    this.currentTier++;
    this.upgradesLeft--;

    this.upgradeButton.t.setText("EVOLUIR (" + this.upgradesLeft + ")");

    this.upgradeButton.bg.setAlpha(0.5);

    audio.merge();

    this.burst(BOARD.launchX, BOARD.launchY, DRINKS[this.currentTier].color);

    this.updateLauncher();
  }
  swapDrinks() {
    if (this.state !== "ready") return;
    if (this.swapsLeft <= 0) return;
    if (this.currentTier === this.nextTier) return;

    const previousTier = this.currentTier;

    this.currentTier = this.nextTier;
    this.nextTier = previousTier;

    this.swapsLeft--;

    this.swapButton.t.setText("TROCAR (" + this.swapsLeft + ")");

    this.swapButton.bg.setAlpha(0.5);

    audio.beep(400, 800, 0.15);

    this.updateLauncher();
  }
  updatePowerUps() {
    const ready = this.state === "ready";

    const canSwap =
      ready && this.swapsLeft > 0 && this.currentTier !== this.nextTier;

    const canUpgrade =
      ready && this.upgradesLeft > 0 && this.currentTier < DRINKS.length - 1;

    const buttons = [
      { button: this.swapButton, enabled: canSwap },
      { button: this.upgradeButton, enabled: canUpgrade },
    ];

    buttons.forEach(({ button, enabled }) => {
      button.bg.setAlpha(enabled ? 1 : 0.4);
      button.t.setAlpha(enabled ? 1 : 0.5);

      if (enabled) {
        button.bg.setInteractive({ useHandCursor: true });
      } else {
        button.bg.disableInteractive();
      }
    });
  }
  updateLauncher() {
    this.updatePowerUps();
    this.currentImage
      .setTexture("drink-" + this.currentTier)
      .setDisplaySize(116, 116)
      .setAlpha(this.state === "ready" ? 1 : 0.48);
    this.nextImage.setTexture("drink-" + this.nextTier).setDisplaySize(82, 82);
  }

  onMove(p) {
    if (this.state !== "ready" || p.y < BOARD.top || p.y > BOARD.danger) return;
    const bounds = boundsAt(p.y);
    this.aimX = Phaser.Math.Clamp(p.x, bounds.left + 28, bounds.right - 28);
    this.aimY = Phaser.Math.Clamp(p.y, BOARD.top + 30, BOARD.danger - 32);
    this.drawAim();
  }

  drawAim() {
    this.aim.clear();
    if (this.state !== "ready") return;
    const { launchX, launchY } = BOARD,
      dx = this.aimX - launchX,
      dy = this.aimY - launchY;
    const len = Math.hypot(dx, dy),
      nx = dx / len,
      ny = dy / len;
    this.aim.fillStyle(0xfff7de, 0.94);
    for (let d = 32; d < len; d += 24)
      this.aim.fillCircle(launchX + nx * d, launchY + ny * d, 3.5);
    this.aim.lineStyle(3, 0xffffff, 0.95);
    this.aim.strokeCircle(this.aimX, this.aimY, 13);
    this.aim.fillStyle(0xffd47b, 0.85);
    this.aim.fillCircle(this.aimX, this.aimY, 5);
  }

  onRelease(p) {
    if (this.state !== "ready" || p.y < BOARD.top || p.y > BOARD.danger) return;
    const bounds = boundsAt(p.y);
    if (p.x < bounds.left || p.x > bounds.right) return;
    audio.unlock();
    this.onMove(p);
    this.launch();
  }

  chooseNext() {
    if (this.shots <= 5) {
      return 0;
    }

    const roll = Math.random();

    if (this.phase >= 5) {
      if (roll < 0.08) return 2;
      if (roll < 0.3) return 1;

      return 0;
    }

    if (this.phase >= 2) {
      return roll < 0.18 ? 1 : 0;
    }

    return roll < 0.12 ? 1 : 0;
  }

  launch() {
    if (this.state !== "ready") return;
    this.state = "moving";
    this.combo = 0;
    this.comboText.setText("COMBO: 0");
    this.shots++;
    this.shotAt = this.time.now;
    this.stillSince = 0;
    const piece = this.spawn(this.currentTier, BOARD.launchX, BOARD.launchY);
    const dx = this.aimX - BOARD.launchX,
      dy = this.aimY - BOARD.launchY,
      l = Math.hypot(dx, dy);
    piece.setVelocity((31 * dx) / l, (31 * dy) / l);
    audio.launch();
    this.currentTier = this.nextTier;
    this.nextTier = this.chooseNext();
    this.updateLauncher();
    this.drawAim();
    this.status.setText("Misturando...");
  }

  spawn(tier, x, y) {
    const r = DRINKS[tier].radius;
    const p = this.matter.add.image(x, y, "drink-" + tier, undefined, {
      label: "drink",
    });
    p.setDisplaySize(r * 2.75, r * 2.75);
    p.setCircle(r, { label: "drink" });
    p.setFrictionAir(0.043);
    p.setFriction(0.02);
    p.setBounce(0.28);
    p.setFixedRotation();
    p.setDepth(3);
    p.setData("tier", tier);
    p.setData("alive", true);
    this.pieces.add(p);
    return p;
  }

  onCollision(event) {
    for (const pair of event.pairs) {
      const bodyA = pair.bodyA;
      const bodyB = pair.bodyB;

      const a = bodyA.gameObject;
      const b = bodyB.gameObject;

      const wallHit =
        (bodyA.label === "wall" && this.pieces.has(b)) ||
        (bodyB.label === "wall" && this.pieces.has(a));

      if (wallHit) {
        if (this.time.now - this.lastBump > 100) {
          this.lastBump = this.time.now;
          audio.wallHit();
        }
        continue;
      }

      if (!a || !b) continue;
      if (!this.pieces.has(a) || !this.pieces.has(b)) continue;

      if (
        a.getData("alive") &&
        b.getData("alive") &&
        !this.mergeQueued.has(a) &&
        !this.mergeQueued.has(b) &&
        canMerge(a.getData("tier"), b.getData("tier"))
      ) {
        this.mergeQueued.add(a);
        this.mergeQueued.add(b);

        this.mergeQueue.push([a, b]);
      } else if (this.time.now - this.lastBump > 100) {
        this.lastBump = this.time.now;
        audio.bump();
      }
    }
  }

  merge(a, b) {
    if (!a || !b || a === b) return;

    // Remove animações visuais de drinks que estão sendo fundidos
    for (const piece of [a, b]) {
      const visual = piece.getData("mergeVisual");

      if (visual) {
        this.tweens.killTweensOf(visual);
        visual.destroy();
        piece.setData("mergeVisual", null);
      }
    }

    // Libera os registros da fila
    this.mergeQueued.delete(a);
    this.mergeQueued.delete(b);

    // Verifica se os drinks ainda existem
    if (!this.pieces.has(a) || !this.pieces.has(b)) return;

    if (!a.body || !b.body) return;

    if (!a.getData("alive") || !b.getData("alive")) return;

    const tier = a.getData("tier");

    if (!canMerge(tier, b.getData("tier"))) return;

    // Impede que os mesmos drinks sejam utilizados novamente
    a.setData("alive", false);
    b.setData("alive", false);

    const next = tier + 1;
    const r = DRINKS[next].radius;
    const y = Phaser.Math.Clamp(
      (a.y + b.y) / 2,
      BOARD.top + r,
      BOARD.bottom - r,
    );
    const bounds = boundsAt(y);
    const x = Phaser.Math.Clamp(
      (a.x + b.x) / 2,
      bounds.left + r,
      bounds.right - r,
    );
    const vx = (a.body.velocity.x + b.body.velocity.x) * 0.25,
      vy = (a.body.velocity.y + b.body.velocity.y) * 0.25;
    this.pieces.delete(a);
    this.pieces.delete(b);
    a.destroy();
    b.destroy();
    const p = this.spawn(next, x, y);
    p.setVelocity(vx, vy);
    // Brilho independente atrás do novo drink
    const glow = this.add.circle(x, y, 20, 0xffffff, 0.35).setDepth(8);

    this.tweens.add({
      targets: glow,
      scale: 3,
      alpha: 0,
      duration: 350,
      ease: "Cubic.Out",
      onComplete: () => glow.destroy(),
    });
    // Animação visual independente da física
    const visual = this.add
      .image(x, y, "drink-" + next)
      .setDisplaySize(r * 2.75, r * 2.75)
      .setDepth(4)
      .setScale(0.75)
      .setAlpha(0.8);

    // Esconde temporariamente o drink físico
    p.setAlpha(0);
    p.setData("mergeVisual", visual);

    // Crescimento suave sem alterar o Matter.js
    this.tweens.add({
      targets: visual,
      scale: 1,
      alpha: 1,
      duration: 200,
      ease: "Cubic.Out",

      onUpdate: () => {
        if (p.active && p.body) {
          visual.setPosition(p.x, p.y);
          visual.setRotation(p.rotation);
        }
      },

      onComplete: () => {
        if (p.active && p.body) {
          p.setAlpha(1);
          p.setData("mergeVisual", null);
        }

        if (visual.active) {
          visual.destroy();
        }
      },
    });

    const earnedPoints = calculatePoints(next, this.combo);

    this.score += earnedPoints;
    this.scoreText.setText(this.score + " pts");
    if (this.score > this.bestScore) {
      this.bestScore = this.score;

      localStorage.setItem("cocktailBestScore", String(this.bestScore));
      this.bestScoreText.setText("RECORDE: " + this.bestScore);
    }
    this.goals.forEach((g, i) => {
      if (g.tier === next && g.made < g.count) {
        g.made++;
        this.goalTexts[i].setText(
          g.made + " / " + g.count + (g.made === g.count ? " ✓" : ""),
        );
        const bar = this.goalBarFills[i];
        const progress = Phaser.Math.Clamp(g.made / g.count, 0, 1);
        bar.shape
          .setVisible(progress > 0)
          .setDisplaySize(Math.max(2, bar.width * progress), 7);
      }
    });
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.comboText.setText("COMBO: " + this.combo);
    if (this.combo >= 2) {
      this.tweens.killTweensOf(this.comboText);
      this.comboText.setScale(1);

      this.tweens.add({
        targets: this.comboText,
        scale: 1.3,
        duration: 140,
        yoyo: true,
        ease: "Sine.Out",
      });
    }
    audio.merge();
    this.burst(x, y, DRINKS[next].color);
    const msg =
      this.combo < 2 ? DRINKS[next].name : COMBOS[Math.min(this.combo, 6)];
    const visualMessage = `${msg}\n+${earnedPoints} pts`;

    this.floatText(x, Math.max(BOARD.top + 32, y - r), visualMessage);
    if (this.combo >= 3) {
      audio.say(msg);
    }
  }

  burst(x, y, color) {
    const c = Phaser.Display.Color.HexStringToColor(color).color;

    const wave = this.add
      .circle(x, y, 20, c, 0)
      .setStrokeStyle(5, c, 0.9)
      .setDepth(9);

    this.tweens.add({
      targets: wave,
      scale: 3.5,
      alpha: 0,
      duration: 320,
      ease: "Cubic.Out",
      onComplete: () => wave.destroy(),
    });

    for (let i = 0; i < 22; i++) {
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(45, 115);

      const p = this.add
        .circle(x, y, Phaser.Math.Between(3, 7), c, 1)
        .setDepth(9);

      this.tweens.add({
        targets: p,
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        alpha: 0,
        scale: 0.25,
        duration: 430,
        ease: "Cubic.Out",
        onComplete: () => p.destroy(),
      });
    }
  }

  floatText(x, y, msg) {
    const isCombo = this.combo >= 2;
    const t = this.label(
      Phaser.Math.Clamp(x, 160, 560),
      y,
      msg,
      isCombo ? 42 : 26,
      isCombo ? "#fff18a" : "#fff5c7",
      "bold",
    )
      .setStroke(isCombo ? "#a94327" : "#225054", isCombo ? 8 : 6)
      .setDepth(12)
      .setScale(0.55);
    this.tweens.add({
      targets: t,
      y: y - 70,
      alpha: 0,
      scale: 1.18,
      duration: 1150,
      ease: "Back.Out",
      onComplete: () => t.destroy(),
    });
  }

  update() {
    if (this.state === "finished") return;
    const queue = this.mergeQueue.splice(0);

    for (const [a, b] of queue) {
      this.merge(a, b);
    }
    if (this.state !== "moving") return;
    if (this.goals.every((g) => g.made >= g.count)) {
      this.finish(true);
      return;
    }
    const moving = [...this.pieces].some((p) => p.body.speed > 0.32);
    if (moving || queue.length) {
      this.stillSince = 0;
    } else if (!this.stillSince) this.stillSince = this.time.now;
    if (
      (this.stillSince && this.time.now - this.stillSince > 260) ||
      this.time.now - this.shotAt > 6500
    ) {
      for (const p of this.pieces) p.setVelocity(0, 0);
      const danger = [...this.pieces].some(
        (p) => p.y + DRINKS[p.getData("tier")].radius > BOARD.danger + 8,
      );
      if (danger) {
        this.finish(false);
        return;
      }
      this.state = "ready";
      this.updateLauncher();
      this.drawAim();
      const nearDanger = [...this.pieces].some((piece) => {
        const tier = piece.getData("tier");
        const radius = DRINKS[tier].radius;

        return piece.y + radius > BOARD.danger - 80;
      });

      this.status.setText(
        nearDanger
          ? "CUIDADO! ZONA DE PERIGO!"
          : "Toque na bancada para lançar",
      );

      this.status.setColor(nearDanger ? "#fff18a" : "#fff8e9");
    }
  }

  finish(win) {
    this.stars = win ? calculateStars(this.score, this.shots) : 0;
    if (win) {
      this.unlockedPhase = Math.max(this.unlockedPhase, this.phase + 1);

      localStorage.setItem("cocktailUnlockedPhase", String(this.unlockedPhase));

      const phaseRecords = JSON.parse(
        localStorage.getItem("cocktailPhaseRecords") || "{}",
      );

      phaseRecords[this.phase] = Math.max(
        phaseRecords[this.phase] || 0,
        this.score,
      );

      localStorage.setItem(
        "cocktailPhaseRecords",
        JSON.stringify(phaseRecords),
      );
      const phaseStars = JSON.parse(
        localStorage.getItem("cocktailPhaseStars") || "{}",
      );
      phaseStars[this.phase] = Math.max(
        Number(phaseStars[this.phase]) || 0,
        this.stars,
      );
      localStorage.setItem("cocktailPhaseStars", JSON.stringify(phaseStars));
    }
    this.aim.clear();
    for (const p of this.pieces) p.setVelocity(0, 0);
    this.matter.world.pause();
    if (win) {
      audio.win();
      audio.say("Cheers!");
    } else audio.lose();
    // Brilho dourado atrás do painel de vitória
    const glow = this.add.graphics().setDepth(20);

    glow.fillStyle(0xf3c36e, 0.025);
    glow.fillCircle(360, 605, 300);

    glow.fillStyle(0xf3c36e, 0.035);
    glow.fillCircle(360, 605, 240);

    glow.fillStyle(0xffdf9b, 0.045);
    glow.fillCircle(360, 605, 180);
    const g = this.add.graphics().setDepth(21);
    g.fillStyle(0x164d50);
    g.fillRoundedRect(60, 415, 600, 380, 28);
    g.lineStyle(4, 0xf3c36e);
    g.strokeRoundedRect(60, 415, 600, 380, 28);
    this.label(
      360,
      475,
      win ? "FASE CONCLUÍDA!" : "FIM DE JOGO",
      38,
      "#ffe3ad",
      "bold",
    ).setDepth(22);
    this.label(
      360,
      540,
      win ? "Missões completas!" : "Você ultrapassou a linha de perigo.",
      22,
      "#e4fff4",
    ).setDepth(22);
    this.label(
      360,
      601,
      this.score + " pontos",
      32,
      COLORS.green,
      "bold",
    ).setDepth(22);
    if (win) {
      for (let i = 0; i < 3; i++) {
        const star = this.label(
          330 + i * 30,
          635,
          i < this.stars ? "★" : "☆",
          34,
          "#f3c36e",
          "bold",
        ).setDepth(22);

        star.setScale(0);
        star.setAlpha(0);

        this.tweens.add({
          targets: star,
          scale: 1,
          alpha: 1,
          duration: 500,
          delay: 300 + i * 200,
          ease: "Back.Out",
        });
      }
    }
    this.label(
      360,
      675,
      "Lançamentos: " + this.shots + "  |  Maior combo: " + this.bestCombo,
      19,
      "#fff4db",
      "bold",
    ).setDepth(22);
    const b = this.button(
      360,
      735,
      420,
      75,
      win ? "PRÓXIMA FASE" : "TENTAR NOVAMENTE",
      () => {
        this.matter.world.resume();
        this.scene.restart({ phase: win ? this.phase + 1 : this.phase });
      },
      0x286e64,
    );
    b.bg.setDepth(23);
    b.t.setDepth(24);
  }
}

const config = {
  type: Phaser.AUTO,
  width: W,
  height: H,
  parent: "game-container",
  backgroundColor: "#123e40",
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: {
    default: "matter",
    matter: { gravity: { x: 0, y: 0 }, enableSleeping: false, debug: false },
  },
  render: { antialias: true, pixelArt: false },
  scene: [MenuScene, LevelsScene, GameScene],
};
const game = new Phaser.Game(config);
if (import.meta.env.DEV) window.cocktailGame = game;
