// Season board presents the 1,440-flight ledger, aircraft refit, and landing grade.
import { C, ellipse, line, panel, text } from './palette.js';
import { drawBallastwing } from './aircraft-art.js';

export const loadPlans = [
  { name: 'SPRITE', kg: 180 },
  { name: 'BALANCED', kg: 320 },
  { name: 'FULL BELL', kg: 500 },
  { name: 'HALF TANK', kg: 250 },
  { name: 'RESERVE', kg: 90 },
];

export const aircraft = [
  { name: 'BW-12 BALLASTWING', scoop: 1.0, tank: 500, prop: 'Cedar 3-blade', floats: 'Lake skids' },
  { name: 'BW-12 WIDE MOUTH', scoop: 1.3, tank: 500, prop: 'Cedar 3-blade', floats: 'Lake skids' },
  { name: 'BW-12 LONG HAUL', scoop: 1.0, tank: 620, prop: 'Copper 4-blade', floats: 'Deep floats' },
  { name: 'BW-12 RIDGE FOX', scoop: 0.85, tank: 430, prop: 'Ridge pitch', floats: 'Light floats' },
];

const BOARD = { left: 70, top: 42, width: 1140, height: 636 };

function drawBoardBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
  gradient.addColorStop(0, '#183d3c');
  gradient.addColorStop(1, '#0a222b');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(230, 196, 103, 0.08)';
  ctx.fillRect(0, 0, 1280, 10);
  panel(ctx, BOARD.left, BOARD.top, BOARD.width, BOARD.height, 0.97);
}

function drawBoardHeader(ctx) {
  text(ctx, 'BALLASTWING: SCOOP HEAVY, DROP LIGHT — 1,440 TERRACE FLIGHTS', 108, 87, 25, C.cream);
  text(ctx, 'SEASON 01 · CRATER LAKE IRRIGATION', 108, 124, 18, '#eac766');
  text(ctx, '12 terraces × 6 winds × 5 load plans × 4 aircraft = 1,440 FLIGHTS', 108, 175, 23, '#f5df9a');
  line(ctx, 108, 199, 1170, 199, 'rgba(220, 226, 177, 0.4)', 1);
}

function drawTerraceCell(ctx, index, x, y, watered) {
  const active = index < watered;
  const fill = active ? '#8dbc60' : '#285f4c';
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
  ctx.fillStyle = fill; ctx.strokeStyle = active ? '#f4df82' : '#6d9e76'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-56, -19); ctx.lineTo(55, -23); ctx.lineTo(49, 21); ctx.lineTo(-52, 23); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let row = 0; row < 4; row += 1) line(ctx, -46, -13 + row * 9, 45, -16 + row * 9, active ? '#d8c76e' : '#397352', 2);
  if (active) { ctx.fillStyle = 'rgba(63,193,175,.65)'; ctx.fillRect(-54, 14, 105, 7); }
  ctx.restore();
  text(ctx, String(index + 1).padStart(2, '0'), x, y, 16, active ? '#fff2c0' : '#e1efcc', 700, 'center');
  const label = index === 11 ? 'FAR TERRACE' : 'PLOT ' + String(index + 1).padStart(2, '0');
  text(ctx, label, x, y + 40, 12, '#c2d8bf', 700, 'center');
}

function drawTerraceGrid(ctx, plane) {
  text(ctx, 'FIELD LEDGER · TERRACE GRID', 108, 231, 16, '#a7d3ad');
  const startX = 150;
  const startY = 296;
  for (let index = 0; index < 12; index += 1) {
    const column = index % 6;
    const row = Math.floor(index / 6);
    const x = startX + column * 144;
    const y = startY + row * 125;
    drawTerraceCell(ctx, index, x, y, plane.watered);
  }
  text(ctx, plane.watered + '/12 WATERED', 108, 554, 20, C.cream);
  text(ctx, 'COMPLETION', 108, 585, 14, '#c1d6bd');
  ctx.fillStyle = 'rgba(215, 235, 201, 0.2)';
  ctx.fillRect(108, 606, 790, 12);
  ctx.fillStyle = '#e5c65f';
  ctx.fillRect(108, 606, 790 * Math.min(1, plane.watered / 12), 12);
}

function drawRefitPanel(ctx, plane) {
  panel(ctx, 930, 224, 240, 380, 0.86);
  text(ctx, 'REFIT BAY', 954, 254, 18, '#f1ce72');
  text(ctx, 'LOAD ' + Math.round(plane.tank.kg) + ' kg', 954, 289, 15, '#e6e9cd');
  line(ctx, 953, 314, 1147, 314, 'rgba(220, 226, 177, 0.38)', 1);
  text(ctx, 'SCOOP WIDTH', 954, 342, 14, '#aee0c2');
  text(ctx, '+30% pickup', 954, 367, 15, '#f0e8c7');
  text(ctx, 'TANK', 954, 399, 14, '#aee0c2');
  text(ctx, '+120 kg capacity', 954, 424, 15, '#f0e8c7');
  text(ctx, 'PROP', 954, 456, 14, '#aee0c2');
  text(ctx, 'faster light climb', 954, 481, 15, '#f0e8c7');
  text(ctx, 'FLOATS', 954, 513, 14, '#aee0c2');
  text(ctx, 'softer lake landing', 954, 538, 15, '#f0e8c7');
  drawBallastwing(ctx, 1067, 577, 0.48, -4, { parked: true });
}

function drawLandingCard(ctx, plane) {
  panel(ctx, 108, 632, 1062, 28, 0.45);
  text(ctx, plane.landingGrade || 'READY TO LAND', 128, 646, 14, '#b6e4b1');
  text(ctx, 'ENTER  FLY AGAIN     R  REFIT', 1148, 646, 14, '#d7e8ca', 700, 'right');
}

export function drawSeasonBoard(ctx, plane, season = {}) {
  ctx.clearRect(0, 0, 1280, 720);
  drawBoardBackground(ctx);
  drawBoardHeader(ctx);
  drawTerraceGrid(ctx, plane);
  drawRefitPanel(ctx, plane);
  drawLandingCard(ctx, plane);
}

export function gradedLanding(plane, offset, sink) {
  const centered = Math.abs(offset) < 18;
  const soft = sink >= 0.3 && sink <= 1.4;
  const speed = plane.speed >= 55 && plane.speed <= 82;
  if (centered && soft && speed) {
    return 'LANDING: A · CENTERED / SOFT / ON SPEED';
  }
  if (centered || soft || speed) {
    return 'LANDING: B · SAFE, NEEDS TRIM';
  }
  return 'LANDING: C · HARD ARRIVAL';
}
