import { DRINKS } from "./catalog.js";

function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function leaf(ctx, x, y, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(22, -20, 34, 0);
  ctx.quadraticCurveTo(20, 19, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.quadraticCurveTo(18, 0, 31, 0);
  ctx.stroke();
  ctx.restore();
}

// Ilustrações originais em estilo 3D-cartoon, desenhadas em canvas para manter o jogo leve.
export function makeDrinkTextures(scene) {
  DRINKS.forEach((drink, i) => {
    if (scene.textures.exists("drink-" + i)) return;
    const texture = scene.textures.createCanvas("drink-" + i, 160, 160),
      ctx = texture.getContext();
    const { color, dark, garnish, glass } = drink;
    ctx.clearRect(0, 0, 160, 160);

    // Sombra de contato e haste para os copos altos.
    ctx.save();
    ctx.shadowColor = "rgba(20,31,28,.28)";
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 5;
    ellipse(ctx, 80, 137, 48, 10, "rgba(31,25,29,.25)");
    ctx.restore();
    const top = glass === 2 ? 42 : glass === 4 ? 55 : 49;
    const bottom = glass === 0 ? 119 : glass === 4 ? 97 : 125;
    const half = glass === 2 ? 52 : glass === 4 ? 57 : glass === 5 ? 52 : 45;
    const foot = glass === 4 || glass === 2;
    if (foot) {
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(228,255,250,.88)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(80, bottom - 1);
      ctx.lineTo(80, 132);
      ctx.stroke();
      const footGrad = ctx.createLinearGradient(50, 128, 110, 141);
      footGrad.addColorStop(0, "#f4ffff");
      footGrad.addColorStop(0.5, "#9dd8d8");
      footGrad.addColorStop(1, "#f5ffff");
      ellipse(ctx, 80, 136, 29, 7, footGrad);
    }

    const bhalf = glass === 4 ? 8 : glass === 2 ? 14 : glass === 5 ? 24 : 29;
    const shape = [
      [80 - half, top],
      [80 + half, top],
      [80 + bhalf, bottom],
      [80 - bhalf, bottom],
    ];
    ctx.save();
    ctx.shadowColor = "rgba(18,42,42,.28)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    polygon(ctx, shape);
    const gradient = ctx.createLinearGradient(31, top, 130, bottom);
    gradient.addColorStop(0, "rgba(255,255,255,.95)");
    gradient.addColorStop(0.16, color);
    gradient.addColorStop(0.58, dark);
    gradient.addColorStop(0.88, color);
    gradient.addColorStop(1, "rgba(255,255,255,.7)");
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();

    // Gelo, brilho e pequenas bolhas dentro do líquido.
    ctx.save();
    polygon(ctx, shape);
    ctx.clip();
    const iceCount = i === 2 ? 9 : 4;
    for (let j = 0; j < iceCount; j++) {
      const x = 43 + (j % 3) * 34 + (j % 2 ? 5 : 0),
        y = top + 8 + Math.floor(j / 3) * 24;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((j - 2) * 0.18);
      ctx.fillStyle =
        i === 2 ? "rgba(255,255,255,.42)" : "rgba(255,255,255,.28)";
      ctx.strokeStyle = "rgba(255,255,255,.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9, -7, 20, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    for (let j = 0; j < 7; j++) {
      const bx = 42 + ((j * 19) % 72),
        by = top + 22 + ((j * 17) % 58);
      ctx.beginPath();
      ctx.arc(bx, by, 2 + (j % 2), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.36)";
      ctx.fill();
    }
    const shine = ctx.createLinearGradient(36, top, 70, bottom);
    shine.addColorStop(0, "rgba(255,255,255,.72)");
    shine.addColorStop(0.55, "rgba(255,255,255,.18)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.moveTo(80 - half + 8, top + 8);
    ctx.lineTo(80 - half + 18, top + 8);
    ctx.lineTo(80 - bhalf + 13, bottom - 9);
    ctx.lineTo(80 - bhalf + 5, bottom - 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Borda de vidro com reflexo.
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.lineWidth = 4;
    polygon(ctx, shape);
    ctx.stroke();
    const rim = ctx.createLinearGradient(30, top - 8, 130, top + 8);
    rim.addColorStop(0, "#ffffff");
    rim.addColorStop(0.5, "#bdebe4");
    rim.addColorStop(1, "#ffffff");
    ellipse(ctx, 80, top, half, 12, rim);
    ellipse(ctx, 80, top, half - 6, 7, color);
    ctx.strokeStyle = "rgba(255,255,255,.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(80, top, half - 4, 5, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Canudo colorido e guarnição de fruta.
    if (i !== 0) {
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff0cf";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(99, top + 9);
      ctx.lineTo(112, 17);
      ctx.stroke();
      ctx.strokeStyle = i % 2 ? "#ed6680" : "#e88d36";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(99, top + 9);
      ctx.lineTo(112, 17);
      ctx.stroke();
      ctx.save();
      ctx.translate(80 - half + 8, top - 7);
      ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI, true);
      ctx.lineTo(18, 0);
      ctx.fillStyle = garnish;
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1.7;
      for (let j = 1; j < 5; j++) {
        const a = Math.PI + (j * Math.PI) / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (i === 1 || i === 5) {
      leaf(ctx, 103, 31, -0.65, "#3d9b62");
      leaf(ctx, 112, 34, 0.2, "#63b96b");
    }
    if (i >= 2) {
      ellipse(ctx, 105, top - 12, 6, 10, "#f96570");
      ellipse(ctx, 113, top - 17, 4, 9, "#51a758");
    }
    if (i === 5) {
      ctx.save();
      ctx.translate(80, top - 10);
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3;
        ellipse(ctx, Math.cos(a) * 9, Math.sin(a) * 8, 7, 5, "#ff83b2");
      }
      ellipse(ctx, 0, 0, 4, 4, "#ffe58b");
      ctx.restore();
    }
    texture.refresh();
  });
}
