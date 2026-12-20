import { C, ellipse, line, panel, text } from './palette.js';

const DECK_X = 1072;
const DECK_WIDTH = 190;

function drawArc(ctx, x, y, radius, start, end, color, width) {
  ctx.beginPath();
  ctx.arc(x, y, radius, start, end);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawGauge(ctx, x, y, radius, label, value, maximum, unit, color, compact = false) {
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  const ratio = Math.max(0, Math.min(1, value / maximum));
  const lineWidth = compact ? 7 : 10;
  ctx.save();
  drawArc(ctx, x, y, radius, start, start + sweep, 'rgba(206, 225, 203, 0.2)', lineWidth);
  drawArc(ctx, x, y, radius, start, start + sweep * ratio, color, lineWidth);
  ctx.restore();
  text(ctx, label, x, y - radius - 13, 14, '#d3e0c8', 700, 'center');
  text(ctx, Math.round(value) + unit, x, y + 2, compact ? 16 : 20, C.cream, 700, 'center');
}

function drawDeckFrame(ctx) {
  panel(ctx, DECK_X, 96, DECK_WIDTH, 392, 0.78);
  text(ctx, 'FLIGHT DECK', DECK_X + 14, 116, 15, '#d3e0c8');
  line(ctx, DECK_X + 13, 132, DECK_X + DECK_WIDTH - 13, 132, 'rgba(219, 233, 198, 0.45)', 1);
}

function drawTankGauge(ctx, plane) {
  drawGauge(ctx, DECK_X + 95, 222, 51, 'TANK MASS', plane.tank.kg, plane.tank.capacityKg || 500, ' kg', '#f0c85b', true);
  const ratio = Math.max(0, Math.min(1, plane.tank.kg / (plane.tank.capacityKg || 500)));
  ctx.fillStyle = 'rgba(233, 237, 204, 0.24)';
  ctx.fillRect(DECK_X + 24, 293, DECK_WIDTH - 48, 11);
  ctx.fillStyle = ratio > 0.7 ? '#e99a62' : '#f0d16b';
  ctx.fillRect(DECK_X + 24, 293, (DECK_WIDTH - 48) * ratio, 11);
  text(ctx, 'LOAD', DECK_X + 24, 320, 14, '#cfddc5');
  text(ctx, Math.round(ratio * 100) + '%', DECK_X + DECK_WIDTH - 24, 320, 14, '#ffe48f', 700, 'right');
}

function drawConditionGauges(ctx, plane) {
  drawGauge(ctx, DECK_X + 52, 393, 31, 'FUEL', plane.fuel, 100, '%', '#67d4bd', true);
  drawGauge(ctx, DECK_X + 137, 393, 31, 'HULL', plane.hull, 100, '%', '#ec8660', true);
}

function drawDecisionLine(ctx, plane, mission) {
  const dropSoon = plane.tank.kg > 320;
  const textValue = dropSoon
    ? 'DROP NOW · TANK ' + Math.round(plane.tank.kg) + ' kg · ' + mission.dropBonus + ' BONUS'
    : 'HOLD LOAD FOR FAR TERRACE · ' + mission.dropBonus + ' BONUS';
  ctx.fillStyle = 'rgba(8, 29, 31, 0.78)';
  ctx.fillRect(424, 74, 594, 34);
  text(ctx, textValue, 721, 91, 16, dropSoon ? '#ffe184' : '#d6e5c0', 700, 'center');
}

function drawCompactFlightReadout(ctx, plane, wind) {
  ctx.fillStyle = 'rgba(8, 29, 31, 0.72)';
  ctx.fillRect(18, 72, 326, 76);
  text(ctx, 'ALT', 31, 88, 14, '#c2d8c8');
  text(ctx, Math.round(plane.altitude) + ' m', 31, 119, 21, C.cream);
  text(ctx, 'SPD', 133, 88, 14, '#c2d8c8');
  text(ctx, Math.round(plane.speed) + ' km/h', 133, 119, 21, C.cream);
  text(ctx, 'HDG', 255, 88, 14, '#c2d8c8');
  text(ctx, String(Math.round(plane.heading) % 360).padStart(3, '0') + '°', 255, 119, 21, C.cream);
  text(ctx, 'WIND ' + wind.name + ' · ' + Math.round(wind.kts) + ' kt', 31, 140, 14, '#b9dec8');
}

function drawTitleLine(ctx, shot) {
  const title = shot === 'scoop'
    ? 'BALLASTWING  /  SCOOP LOW'
    : shot === 'drop'
      ? 'BALLASTWING  /  DROP LIGHT'
      : 'BALLASTWING  /  SCOOP HEAVY · DROP LIGHT';
  text(ctx, title, 20, 38, 20, '#f8db82');
}

function drawFooter(ctx, plane) {
  ctx.fillStyle = 'rgba(8, 29, 31, 0.76)';
  ctx.fillRect(18, 666, 1032, 34);
  text(ctx, 'TERRACES ' + plane.watered + '/12', 34, 683, 15, '#f5d46f');
  text(ctx, 'FUEL ' + Math.round(plane.fuel) + '%', 236, 683, 15, '#a6e3c7');
  text(ctx, 'HULL ' + Math.round(plane.hull) + '%', 370, 683, 15, '#f1aa7c');
  text(ctx, 'SCOOP HEAVY · DROP LIGHT', 1027, 683, 14, '#d4e3c5', 700, 'right');
}

export function drawLitGauges(ctx, plane) {
  drawDeckFrame(ctx);
  drawTankGauge(ctx, plane);
  drawConditionGauges(ctx, plane);
  text(ctx, plane.tank.kg > 300 ? 'HEAVY · SINK' : 'LIGHT · CLIMB', DECK_X + 95, 454, 14, plane.tank.kg > 300 ? '#f19a72' : '#a8e3ad', 700, 'center');
}

export function drawHudNumerals(ctx, plane, wind, mission, shot = '') {
  drawTitleLine(ctx, shot);
  drawCompactFlightReadout(ctx, plane, wind);
  drawDecisionLine(ctx, plane, mission);
  drawFooter(ctx, plane);
}

export function drawAttitude(ctx, plane) {
  ctx.save();
  ctx.translate(640, 177);
  ctx.rotate(plane.bank * Math.PI / 180);
  ellipse(ctx, 0, 0, 37, 16, 'rgba(7, 31, 31, 0.66)', '#dce5bd', 2);
  line(ctx, -23, 0, 23, 0, '#f5d76c', 3);
  line(ctx, 0, -9, 0, 9, '#f5d76c', 2);
  ctx.restore();
}
