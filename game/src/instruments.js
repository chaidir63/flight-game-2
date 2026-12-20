// Instruments draws the single edge-mounted flight HUD and ballast state.
import { C, ellipse, line, panel, text } from './palette.js';

function arc(ctx, x, y, radius, start, end, color, width) {
  ctx.beginPath(); ctx.arc(x, y, radius, start, end); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function drawReadout(ctx, plane, wind) {
  panel(ctx, 18, 20, 345, 82, 0.84);
  const values = [
    ['ALT', Math.round(plane.altitude) + ' m', 36],
    ['SPD', Math.round(plane.speed) + ' km/h', 145],
    ['HDG', String(Math.round(plane.heading) % 360).padStart(3, '0') + '°', 276],
  ];
  for (const [label, value, x] of values) {
    text(ctx, label, x, 39, 13, '#a9d7ce');
    text(ctx, value, x, 70, 20, C.cream);
  }
  text(ctx, wind.name + ' · ' + Math.round(wind.kts) + ' kt', 36, 91, 12, '#bde4cf');
}

function drawTank(ctx, plane) {
  const x = 1165, arcY = 405, r = 48;
  panel(ctx, 1070, 282, 192, 278, 0.74);
  text(ctx, 'BALLAST', x, 305, 15, '#c5e1ca', 700, 'center');
  text(ctx, 'TANK MASS', x, 329, 12, '#f4d478', 700, 'center');
  const ratio = Math.max(0, Math.min(1, plane.tank.kg / (plane.tank.capacityKg || 500)));
  arc(ctx, x, arcY, r, Math.PI * 0.75, Math.PI * 2.25, 'rgba(224,239,211,.2)', 9);
  arc(ctx, x, arcY, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * ratio), ratio > .72 ? '#ef946a' : '#f1cd65', 9);
  text(ctx, Math.round(plane.tank.kg) + ' kg', x, arcY, 20, C.cream, 700, 'center');
  const state = plane.tank.kg > 300 ? 'HEAVY · SINK' : plane.tank.kg <= 120 ? 'LIGHT · CLIMB' : 'BALANCED';
  text(ctx, state, x, 467, 12, plane.tank.kg > 300 ? '#f2a47b' : '#aee4aa', 700, 'center');
  drawAnnunciators(ctx, plane, x, 535);
  ctx.fillStyle = 'rgba(226,239,210,.2)'; ctx.fillRect(1087, 490, 158, 9);
  ctx.fillStyle = ratio > .72 ? '#e98b62' : '#e9c75e'; ctx.fillRect(1087, 490, 158 * ratio, 9);
}

function drawAnnunciators(ctx, plane, x, y) {
  const lamps = [
    ['SCOOP', Boolean(plane.scooping)],
    ['DROP', Boolean(plane.drops && plane.tank.kg < 120)],
    ['STALL', Boolean(plane.stalled)],
  ];
  lamps.forEach(([label, active], index) => {
    const lx = x - 65 + index * 65;
    ellipse(ctx, lx, y, 5, 5, active ? (label === 'STALL' ? '#ff8068' : '#f2d36c') : '#35574c', active ? '#fff0b2' : '#77907b', 1);
    text(ctx, label, lx, y + 17, 9, active ? '#f7e8ac' : '#96b6a0', 700, 'center');
  });
}

function drawCondition(ctx, plane) {
  panel(ctx, 18, 633, 250, 48, 0.84);
  text(ctx, 'FUEL', 34, 650, 12, '#a9d7ce');
  text(ctx, Math.round(plane.fuel) + '%', 34, 668, 17, C.cream);
  text(ctx, 'HULL', 139, 650, 12, '#a9d7ce');
  text(ctx, Math.round(plane.hull) + '%', 139, 668, 17, plane.hullFlashUntil && plane.hullFlashUntil > performance.now() ? '#ff785f' : C.cream);
}

export function drawFlightHud(ctx, plane, wind, mission, shot = '') {
  drawReadout(ctx, plane, wind);
  drawTank(ctx, plane);
  drawCondition(ctx, plane);
}

export function drawAttitude(ctx, plane) {
  ctx.save(); ctx.translate(640, 177); ctx.rotate(plane.bank * Math.PI / 180);
  ellipse(ctx, 0, 0, 37, 16, 'rgba(7,31,31,.66)', '#dce5bd', 2);
  line(ctx, -23, 0, 23, 0, '#f5d76c', 3); line(ctx, 0, -9, 0, 9, '#f5d76c', 2); ctx.restore();
}
