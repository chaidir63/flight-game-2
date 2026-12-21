// Crater world art draws the lake, terrace terrain, sky, and route rings.
import { C, ellipse, line, text } from './palette.js';

const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 720;

function skyGradient(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 445);
  gradient.addColorStop(0, '#247f91');
  gradient.addColorStop(0.47, '#78b59a');
  gradient.addColorStop(1, '#dfb962');
  return gradient;
}

function drawSun(ctx, phase) {
  const glow = ctx.createRadialGradient(1016, 108, 12, 1016, 108, 125);
  glow.addColorStop(0, 'rgba(255, 237, 177, 0.85)');
  glow.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ellipse(ctx, 1016, 108, 125, 125, glow);
  ellipse(ctx, 1016 + Math.sin(phase * 0.04), 108, 42, 42, '#ffe8a1');
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.globalAlpha = 0.72;
  ellipse(ctx, x, y, 55 * scale, 16 * scale, '#f4f1df');
  ellipse(ctx, x - 23 * scale, y - 7 * scale, 29 * scale, 18 * scale, '#f4f1df');
  ellipse(ctx, x + 12 * scale, y - 9 * scale, 34 * scale, 20 * scale, '#f4f1df');
  ctx.restore();
}

function drawCloudBank(ctx, phase) {
  drawCloud(ctx, 178 + Math.sin(phase * 0.013) * 8, 91, 0.88);
  drawCloud(ctx, 429, 151, 0.58);
  drawCloud(ctx, 836 + Math.sin(phase * 0.01) * 11, 68, 0.7);
  drawCloud(ctx, 1153, 157, 0.55);
}

function drawDistantMountains(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, 261);
  ctx.lineTo(0, 216);
  ctx.lineTo(105, 183);
  ctx.lineTo(189, 199);
  ctx.lineTo(296, 147);
  ctx.lineTo(396, 176);
  ctx.lineTo(510, 133);
  ctx.lineTo(630, 180);
  ctx.lineTo(738, 143);
  ctx.lineTo(853, 188);
  ctx.lineTo(973, 151);
  ctx.lineTo(1097, 190);
  ctx.lineTo(1192, 157);
  ctx.lineTo(FRAME_WIDTH, 193);
  ctx.lineTo(FRAME_WIDTH, 294);
  ctx.closePath();
  ctx.fillStyle = '#78996b';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 258);
  ctx.quadraticCurveTo(323, 206, 656, 242);
  ctx.quadraticCurveTo(973, 201, FRAME_WIDTH, 243);
  ctx.lineTo(FRAME_WIDTH, 322);
  ctx.lineTo(0, 322);
  ctx.closePath();
  ctx.fillStyle = '#547e55';
  ctx.fill();
}

function traceTerrace(ctx, row, phase) {
  const y = 242 + row * 29;
  const inset = row * 22;
  const wobble = Math.sin(phase * 0.022 + row) * 3;
  ctx.beginPath();
  ctx.moveTo(30 + inset, y + 22);
  ctx.quadraticCurveTo(270, y - 31 + wobble, 526, y + 8);
  ctx.quadraticCurveTo(696, y + 34, 879, y - 3 - wobble);
  ctx.quadraticCurveTo(1060, y - 25, 1250 - inset, y + 19);
  ctx.lineTo(1250 - inset, y + 40);
  ctx.quadraticCurveTo(1068, y + 11, 879, y + 23);
  ctx.quadraticCurveTo(695, y + 59, 526, y + 31);
  ctx.quadraticCurveTo(263, y - 1, 30 + inset, y + 48);
  ctx.closePath();
}

function drawTerraceRows(ctx, phase) {
  const colors = ['#70a84c', '#4f9147', '#83ad4d', '#3f8044', '#709848', '#4c8242'];
  for (let row = 0; row < colors.length; row += 1) {
    traceTerrace(ctx, row, phase);
    ctx.fillStyle = colors[row];
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 224, 142, 0.93)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  drawPlotLines(ctx);
}

function drawPlotLines(ctx) {
  for (let index = 0; index < 21; index += 1) {
    const x = 79 + (index * 53) % 1110;
    const y = 260 + (index * 37) % 150;
    ctx.fillStyle = index % 4 === 0 ? '#c2bd6d' : '#386a45';
    ctx.fillRect(x, y, 31, 5);
  }
}

function traceLakeShore(ctx) {
  ctx.beginPath();
  ctx.moveTo(170, 465);
  ctx.quadraticCurveTo(276, 395, 439, 422);
  ctx.quadraticCurveTo(578, 447, 687, 412);
  ctx.quadraticCurveTo(859, 384, 1012, 439);
  ctx.quadraticCurveTo(1124, 480, 1172, 543);
  ctx.quadraticCurveTo(1103, 610, 952, 636);
  ctx.quadraticCurveTo(720, 668, 491, 641);
  ctx.quadraticCurveTo(289, 616, 177, 543);
  ctx.closePath();
}

function drawLakeShore(ctx) {
  traceLakeShore(ctx);
  ctx.fillStyle = '#9bb568';
  ctx.fill();
  ctx.strokeStyle = '#e3d38a';
  ctx.lineWidth = 7;
  ctx.stroke();
}

function lakeGradient(ctx) {
  const gradient = ctx.createLinearGradient(0, 440, 0, 640);
  gradient.addColorStop(0, '#45c1b3');
  gradient.addColorStop(0.54, '#167d78');
  gradient.addColorStop(1, '#105963');
  return gradient;
}

function drawLakeWater(ctx) {
  ellipse(ctx, 666, 540, 448, 97, lakeGradient(ctx), '#c3ce7f', 5);
}

function drawLakeSparkle(ctx, phase) {
  ctx.save();
  ctx.globalAlpha = 0.38;
  for (let index = 0; index < 12; index += 1) {
    const x = 290 + index * 66;
    const y = 501 + (index % 4) * 23;
    line(ctx, x, y, x + 38, y + Math.sin(phase + index) * 3, '#e6fff1', 2);
  }
  ctx.restore();
}

function drawSunReflection(ctx, phase) {
  const glow = ctx.createRadialGradient(1001, 506, 5, 1001, 506, 155);
  glow.addColorStop(0, 'rgba(255, 231, 161, 0.55)');
  glow.addColorStop(1, 'rgba(255, 231, 161, 0)');
  ellipse(ctx, 1001, 506, 155, 45, glow);
  for (let row = 0; row < 5; row += 1) {
    const y = 484 + row * 11;
    line(ctx, 953 - row * 9, y, 1061 + row * 12, y + Math.sin(phase + row) * 2, 'rgba(255, 241, 192, 0.58)', 2);
  }
}

function drawTownHouse(ctx, x, y, wallColor) {
  ctx.fillStyle = wallColor;
  ctx.fillRect(x, y, 18, 14);
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 1);
  ctx.lineTo(x + 9, y - 9);
  ctx.lineTo(x + 21, y + 1);
  ctx.closePath();
  ctx.fillStyle = '#754e3e';
  ctx.fill();
  ctx.fillStyle = '#4b756c';
  ctx.fillRect(x + 7, y + 5, 4, 9);
}

function drawTown(ctx) {
  for (let index = 0; index < 15; index += 1) {
    const column = index % 5;
    const row = Math.floor(index / 5);
    const x = 181 + column * 28 + row * 17;
    const y = 464 + row * 18;
    drawTownHouse(ctx, x, y, index % 3 === 0 ? '#dd9861' : '#ecd09a');
  }
}

function drawTerraceMarkers(ctx) {
  for (let index = 0; index < 12; index += 1) {
    const x = 240 + index * 68;
    const y = 340 + Math.sin(index * 0.7) * 11;
    ellipse(ctx, x, y, 6, 6, index === 11 ? C.gold : '#f0e6aa');
  }
}

export function drawCraterLake(ctx, phase = 0) {
  drawLakeShore(ctx);
  drawLakeWater(ctx);
  drawLakeSparkle(ctx, phase);
  drawSunReflection(ctx, phase);
}

export function drawTerraces(ctx, phase = 0) {
  drawTerraceRows(ctx, phase);
  drawTerraceMarkers(ctx);
}

export function drawSky(ctx, phase = 0) {
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
  drawSun(ctx, phase);
  drawCloudBank(ctx, phase);
  drawDistantMountains(ctx);
  // Terrain is composed by scene-render.js so each flight phase gets its own camera.
}

export function drawTargetRing(ctx, x, y, scale = 1, label = 'RING TARGET · 420 m') {
  const radiusX = 100 * scale;
  const radiusY = 51 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = '#ffd24b';
  ctx.shadowBlur = 34;
  ctx.strokeStyle = '#ffd457';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff5bd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, -radiusX * 0.69, radiusY * 0.12, radiusX * 0.69, radiusY * 0.12, 'rgba(255, 246, 189, 0.6)', 2);
  ctx.restore();
  const width = Math.max(190, label.length * 10 + 24);
  ctx.fillStyle = 'rgba(8, 29, 31, 0.84)';
  ctx.fillRect(x - width / 2, y - radiusY - 43, width, 30);
  text(ctx, label, x, y - radiusY - 28, 15, '#fff0aa', 700, 'center');
}
