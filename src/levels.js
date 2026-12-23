import Phaser from "phaser";
import { PHASES } from "./catalog.js";

export class LevelsScene extends Phaser.Scene {
  constructor() {
    super("LevelsScene");
  }

  create() {
    this.add.image(360, 640, "menu-bg").setDisplaySize(720, 1280);

    this.add.rectangle(360, 640, 720, 1280, 0x082a2e, 0.8);

    this.add
      .text(360, 250, "SELECIONE A FASE", {
        fontSize: "40px",
        fontFamily: "Arial",
        fontStyle: "bold",
        color: "#ffc16f",
      })
      .setOrigin(0.5);

    const highest = Math.max(
      Number(localStorage.getItem("cocktailUnlockedPhase")) || 1,
      Number(localStorage.getItem("cocktailSavedPhase")) || 1,
    );

    const phaseRecords = JSON.parse(
      localStorage.getItem("cocktailPhaseRecords") || "{}",
    );
    const phaseStars = JSON.parse(
      localStorage.getItem("cocktailPhaseStars") || "{}",
    );
    for (let phase = 1; phase <= PHASES.length; phase++) {
      const index = phase - 1;
      const x = 111 + (index % 4) * 166;
      const y = 480 + Math.floor(index / 4) * 170;

      const unlocked = phase <= highest;
      const record = phaseRecords[phase];
      const completed = record !== undefined;

      const button = this.add
        .rectangle(x, y, 140, 140, unlocked ? 0x286e64 : 0x38484d)
        .setStrokeStyle(3, unlocked ? 0xffc16f : 0x647477);

      this.add
        .text(x, y - 15, String(phase), {
          fontSize: "38px",
          fontFamily: "Arial",
          color: "#ffffff",
        })
        .setOrigin(0.5);

      const stars = Number(phaseStars[phase]) || 0;
      this.add
        .text(x, y + 12, "★".repeat(stars) + "☆".repeat(3 - stars), {
          fontSize: "21px",
          fontFamily: "Arial",
          color: "#ffc16f",
        })
        .setOrigin(0.5);

      this.add
        .text(
          x,
          y + 35,
          completed ? "✓ CONCLUÍDA" : unlocked ? "JOGAR" : "BLOQUEADA",
          {
            fontSize: "15px",
            fontFamily: "Arial",
            color: "#ffffff",
          },
        )
        .setOrigin(0.5);

      if (completed) {
        button.setFillStyle(0x2f775d);

        this.add
          .text(x, y + 56, record + " pts", {
            fontSize: "13px",
            fontFamily: "Arial",
            fontStyle: "bold",
            color: "#ffc16f",
          })
          .setOrigin(0.5);
      }
      if (unlocked) {
        button.setInteractive({ useHandCursor: true });

        button.on("pointerup", () => {
          this.scene.start("GameScene", { phase });
        });
      }
    }

    const back = this.add
      .rectangle(360, 960, 360, 90, 0x286e64)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(360, 960, "VOLTAR", {
        fontSize: "30px",
        fontFamily: "Arial",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    back.on("pointerup", () => {
      this.scene.start("MenuScene");
    });
  }
}
