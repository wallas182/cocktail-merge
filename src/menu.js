import Phaser from "phaser";
import background from "./assets/tropical-board.webp?inline";
import { audio } from "./audio.js";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  preload() {
    this.load.image("menu-bg", background);
  }

  create() {
    this.add.image(360, 640, "menu-bg").setDisplaySize(720, 1280);

    this.add.rectangle(360, 640, 720, 1280, 0x082a2e, 0.65);

    this.add
      .text(360, 350, "COCKTAIL MERGE", {
        fontSize: "52px",
        fontStyle: "bold",
        color: "#ffc16f",
      })
      .setOrigin(0.5);

    const savedPhase = Number(localStorage.getItem("cocktailSavedPhase")) || 1;
    const bestScore = Number(localStorage.getItem("cocktailBestScore")) || 0;

    this.add
      .text(360, 440, "RECORDE: " + bestScore, {
        fontFamily: "Arial",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#ffc16f",
      })
      .setOrigin(0.5)
      .setStroke("#173a3e", 4);

    this.add
      .text(360, 490, "FASE SALVA: " + savedPhase, {
        fontFamily: "Arial",
        fontSize: "24px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    const createButton = (y, label, action) => {
      const button = this.add
        .rectangle(360, y, 420, 90, 0x286e64)
        .setInteractive({ useHandCursor: true });

      button.setStrokeStyle(3, 0xffc16f);

      this.add;
      const buttonText = this.add
        .text(360, y, label, {
          fontFamily: "Arial",
          fontSize: "30px",
          fontStyle: "bold",
          color: "#ffffff",
        })
        .setOrigin(0.5);

      button.on("pointerover", () => {
        button.setFillStyle(0x398c80);
      });

      button.on("pointerout", () => {
        button.setFillStyle(0x286e64);
      });

      button.on("pointerdown", action);
      return buttonText;
    };

    const soundLabel = () =>
      audio.enabled ? "SOM: ATIVADO" : "SOM: DESATIVADO";

    const soundButtonText = createButton(860, soundLabel(), () => {
      audio.toggle();
      soundButtonText.setText(soundLabel());
    });
    createButton(990, "FASES", () => {
      this.scene.start("LevelsScene");
    });
    if (savedPhase > 1) {
      createButton(600, "CONTINUAR", () => {
        this.scene.start("GameScene", {
          phase: savedPhase,
        });
      });
    }

    createButton(730, "NOVO JOGO", () => {
      if (
        savedPhase > 1 &&
        !window.confirm(
          "Começar pela fase 1? As fases desbloqueadas serão mantidas.",
        )
      ) {
        return;
      }

      this.scene.start("GameScene", {
        phase: 1,
      });
    });
  }
}
