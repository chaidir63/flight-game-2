// Scene rendering composes the crater sky, phase-specific terrain, aircraft, and motion cues.
import { drawSky, drawTerraces, drawCraterLake, drawTargetRing } from './crater-world.js';
import { drawBallastwing } from './aircraft-art.js';
import { ellipse, line, panel, text } from './palette.js';

function drawLakeApproach(ctx, phase, close = false) {
  ctx.save();
  ctx.translate(close ? -110 : 0, close ? -70 : 0);
  ctx.scale(close ? 1.32 : 1, close ? 1.2 : 1);
  drawCraterLake(ctx, phase);
  ctx.restore();
}

function drawTerraceApproach(ctx, phase, close = false) {
  ctx.save();
  ctx.translate(close ? -155 : 0, close ? -42 : 0);
  ctx.rotate(close ? -0.055 : -0.018, 640, 430);
  ctx.scale(close ? 1.26 : 1, close ? 1.14 : 1);
  drawTerraces(ctx, phase);
  ctx.restore();
}

function drawVillageAndFields(ctx, phase) {
  // Broad foreground plots bring the drop target into the landscape instead of a bare sand band.
  ctx.save();
  for (let row = 0; row < 7; row += 1) {
    const y = 388 + row * 49;
    ctx.fillStyle = ['#7fa95a', '#6d9b50', '#8caf5d', '#5f904e'][row % 4];
    ctx.beginPath();
    ctx.moveTo(-40, y + 25); ctx.quadraticCurveTo(340, y - 14, 665, y + 19);
    ctx.quadraticCurveTo(1002, y + 55, 1320, y + 7); ctx.lineTo(1320, y + 55);
    ctx.quadraticCurveTo(990, y + 103, 660, y + 68); ctx.quadraticCurveTo(310, y + 34, -40, y + 80);
    ctx.closePath(); ctx.fill();
    for (let furrow = 0; furrow < 9; furrow += 1) {
      const x = -20 + furrow * 165 + (row % 2) * 48;
      line(ctx, x, y + 24, x + 92, y + 75, row % 2 ? '#b5b76a' : '#477e48', 3);
    }
    line(ctx, -20, y + 28, 1300, y + 11, 'rgba(57,136,153,.72)', 5);
  }
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const x = 78 + column * 55 + row * 23;
      const y = 404 + row * 34 + Math.sin(phase * 0.03 + column) * 2;
      ctx.fillStyle = (row + column) % 3 ? '#f0d29a' : '#dc9666';
      ctx.fillRect(x, y, 29, 23);
      ctx.fillStyle = '#674e3d';
      ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(x + 14, y - 15); ctx.lineTo(x + 33, y + 2); ctx.fill();
      ctx.fillStyle = '#52734e'; ctx.fillRect(x + 12, y + 9, 6, 14);
    }
  }
  for (let i = 0; i < 18; i += 1) {
    const x = 25 + i * 73;
    const y = 505 + (i % 3) * 42;
    ellipse(ctx, x, y, 13, 9, '#396d43');
    ellipse(ctx, x - 5, y - 5, 8, 7, '#568650');
  }
  ctx.restore();
}

function drawCloudShadow(ctx, x, y, rx, ry, phase = 0) {
  ctx.save(); ctx.globalAlpha = 0.14; ellipse(ctx, x + Math.sin(phase * 0.006 + x) * 14, y + Math.cos(phase * 0.004 + y) * 4, rx, ry, '#102e3a'); ctx.restore();
}

function drawMotion(ctx, phase, speed, bank, trailingLeft = false) {
  const strength = Math.max(0, (speed - 62) / 55);
  if (strength < 0.08) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.52, strength * 0.5);
  for (let i = 0; i < 13; i += 1) {
    const y = 206 + i * 28 + Math.sin(phase * 0.08 + i) * 7;
    const x = trailingLeft ? 70 + (i % 4) * 66 : 920 + (i % 4) * 78;
    const endX = x + (trailingLeft ? -26 - strength * 36 : 26 + strength * 36);
    line(ctx, x, y, endX, y + bank * 0.25, '#edfff0', 1 + strength * 2);
  }
  ctx.restore();
}


function drawWaterCurtain(ctx, phase) {
  const landingX = 681 + Math.sin(phase * 0.12) * 10;
  const landingY = 554;
  ctx.save();
  // Discrete falling streams read as water, with a fine mist and wet terrace where they land.
  for (let stream = 0; stream < 15; stream += 1) {
    const startX = 617 + stream * 4.2;
    const endX = landingX - 112 + stream * 15.5;
    const sway = Math.sin(phase * 0.18 + stream * 0.8) * 8;
    for (let drop = 0; drop < 8; drop += 1) {
      const t = (drop / 8 + (phase * 0.035 + stream * 0.07) % 1) % 1;
      const x = startX + (endX - startX) * t + sway * t;
      const y = 380 + (landingY - 380) * t;
      ctx.globalAlpha = 0.64 + (stream % 3) * 0.1;
      line(ctx, x, y, x + sway * 0.12, y + 13 + (stream % 3) * 3, drop % 3 ? '#9bf0df' : '#f2ffe8', 2 + (stream % 2));
      ellipse(ctx, x, y + 15, 2.2, 4.5, '#d8fff0');
    }
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, landingX, landingY, 126, 28, 'rgba(50,171,146,.34)');
  ellipse(ctx, landingX, landingY - 2, 76, 15, 'rgba(132,226,177,.43)');
  for (let i = 0; i < 17; i += 1) {
    const x = landingX - 108 + i * 13.5;
    const height = 9 + (i % 4) * 4;
    line(ctx, x, landingY - 4, x + (i % 2 ? 9 : -7), landingY - height, 'rgba(228,255,229,.82)', 2);
    ellipse(ctx, x + (i % 2 ? 9 : -7), landingY - height, 3, 2, '#efffe3');
  }
  ctx.restore();
}

function drawDropTarget(ctx, phase) {
  ctx.save(); ctx.translate(681 + Math.sin(phase * 0.12) * 10, 554); ctx.rotate(-0.07);
  ctx.shadowColor = '#ffd447'; ctx.shadowBlur = 26;
  ctx.fillStyle = 'rgba(244,190,48,.62)'; ctx.fillRect(-132, -29, 264, 58);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff0a0'; ctx.lineWidth = 5; ctx.strokeRect(-132, -29, 264, 58);
  ctx.fillStyle = 'rgba(255,220,83,.58)'; ctx.fillRect(-119, -19, 238, 38);
  for (let i = 0; i < 11; i += 1) line(ctx, -112 + i * 22, -19, -106 + i * 22, 19, 'rgba(142,103,26,.8)', 3);
  ctx.restore();
}

function drawStrip(ctx, phase) {
  ctx.save(); ctx.translate(900, 488); ctx.rotate(-0.08);
  ctx.fillStyle = '#bda56f'; ctx.beginPath(); ctx.moveTo(-198, -18); ctx.lineTo(205, -12); ctx.lineTo(174, 24); ctx.lineTo(-184, 18); ctx.closePath(); ctx.fill();
  line(ctx, -174, 0, 177, 5, '#fff1c4', 3);
  for (let i = -140; i < 150; i += 45) line(ctx, i, -11, i + 15, 11, '#40534b', 2);
  ctx.restore();
  drawCloudShadow(ctx, 890, 532, 175, 16, phase);
}

function drawCoverGate(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = '#ffd24b'; ctx.shadowBlur = 34;
  ctx.strokeStyle = '#ffd457'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.ellipse(0, 0, 74, 142, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff5bd'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 74, 142, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawCoverBanner(ctx) {
  panel(ctx, 390, 20, 690, 74, 0.94);
  text(ctx, 'DROP HERE +28 · HOLD FAR +64', 735, 45, 27, '#ffe58a', 700, 'center');
  text(ctx, '410 kg HEAVY — BANK THROUGH THE GATE', 735, 72, 18, '#e2f2d4', 700, 'center');
}

function drawLandingSpec(ctx) {
  panel(ctx, 0, 666, 1280, 54, 0.94);
  text(ctx, '12×6×5×4 = 1,440 FLIGHTS', 640, 693, 25, '#ffe58a', 700, 'center');
}

function drawLandingSpray(ctx, phase) {
  ctx.save();
  for (let i = 0; i < 34; i += 1) {
    const x = 718 - (i % 12) * 14 + Math.sin(phase * 0.12 + i) * 9;
    const rise = (i * 19 + phase * 5) % 92;
    const y = 493 - rise;
    const alpha = 0.78 * (1 - rise / 118);
    ellipse(ctx, x, y, 3 + (i % 3), 5 + (i % 4), `rgba(218,255,243,${alpha})`);
    if (i % 3 === 0) line(ctx, x + 6, y + 5, x - 2, y + 15, `rgba(176,244,229,${alpha})`, 2);
  }
  ellipse(ctx, 746, 500, 84, 17, 'rgba(183,246,230,.32)');
  ctx.restore();
}

function drawDecisionBanner(ctx, first, second = '') {
  panel(ctx, 422, 22, 436, second ? 57 : 48, 0.91);
  ctx.font = '700 23px Arial, Helvetica, sans-serif';
  const fit = Math.min(23, 23 * (408 / Math.max(408, ctx.measureText(first).width)));
  text(ctx, first, 640, 43, fit, '#ffe58a', 700, 'center');
  if (second) text(ctx, second, 640, 65, 17, '#e2f2d4', 700, 'center');
}

function drawLakeGlints(ctx, phase) {
  ctx.save();
  for (let i = 0; i < 9; i += 1) {
    const x = 340 + i * 68 + Math.sin(phase * 0.025 + i) * 8;
    const y = 423 + i % 4 * 19;
    ctx.globalAlpha = 0.24 + (i % 3) * 0.08;
    line(ctx, x, y, x + 22 + i % 3 * 7, y - 2, '#fff1ad', 2);
  }
  ctx.restore();
}

function drawBirds(ctx, phase) {
  ctx.save(); ctx.strokeStyle = '#203d3b'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = 337 + i * 27 + Math.sin(phase * 0.018 + i) * 5;
    const y = 182 + (i % 2) * 13;
    ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 3, y - 5, x, y); ctx.quadraticCurveTo(x + 4, y - 5, x + 8, y); ctx.stroke();
  }
  ctx.restore();
}

function hardLandingSmoke(ctx, x, y, phase, intensity = 0.6) {
  ctx.save();
  for (let i = 0; i < 7; i += 1) {
    const rise = ((phase * 0.7 + i * 0.19) % 1) * 33;
    const drift = Math.sin(phase * 0.11 + i) * (8 + rise * 0.22);
    const radius = (5 + rise * 0.18) * intensity;
    ellipse(ctx, x + drift, y - rise, radius, radius * 0.68, `rgba(230,235,216,${0.32 * (1 - rise / 40)})`);
  }
  ctx.restore();
}

export function drawFlightWorld(ctx, phase, plane, shot, camera = { x: 0, y: 0, roll: 0 }) {
  const gameplay = shot === 'flight';
  ctx.save();
  if (gameplay) {
    ctx.translate(640 + (camera.x || 0), 360 + (camera.y || 0));
    ctx.rotate(camera.roll || 0);
    ctx.translate(-640, -360);
  }
  drawSky(ctx, phase);
  drawBirds(ctx, phase);
  if (shot === 'scoop') {
    drawTerraceApproach(ctx, phase);
    drawLakeApproach(ctx, phase, true);
    drawLakeGlints(ctx, phase);
    drawStrip(ctx, phase);
    drawBallastwing(ctx, 625, 421, 1.28, 4, { spray: true, prop: phase * 0.34, nosePitch: 1 });
    ellipse(ctx, 625, 494, 105, 15, 'rgba(199,249,229,.20)', 'rgba(241,255,232,.88)', 3);
    ellipse(ctx, 625, 474, 92, 9, 'rgba(31,72,70,.28)');
    hardLandingSmoke(ctx, 655, 478, phase, plane.hardScoop ? 0.8 : 0.36);
    ellipse(ctx, 625, 494, 68, 8, 'rgba(232,255,239,.28)', 'rgba(169,235,219,.78)', 2);
    drawDecisionBanner(ctx, 'SCOOP LOW · TANK FILLING', 'FLOATS KISSING WATER  /  HEAVY SINK');
  } else if (shot === 'drop') {
    drawTerraceApproach(ctx, phase, true);
    drawVillageAndFields(ctx, phase);
    drawWaterCurtain(ctx, phase);
    drawDropTarget(ctx, phase);
    drawBallastwing(ctx, 565, 364, 1.08, -8, { prop: phase * 0.36, nosePitch: -8 });
    drawMotion(ctx, phase, plane.speed, plane.bank);
    drawDecisionBanner(ctx, 'DROP HERE · +28', 'HOLD FAR · +64  /  92 kg LIGHT — CLIMB AWAY');
  } else if (shot === 'landing') {
    drawTerraceApproach(ctx, phase, true);
    drawStrip(ctx, phase);
    drawLandingSpray(ctx, phase);
    drawBallastwing(ctx, 790, 435, 1.22, -2, { prop: phase * 0.3, nosePitch: 0 });
    drawCloudShadow(ctx, 660, 508, 112, 13, phase);
    panel(ctx, 290, 548, 700, 76, 0.95);
    text(ctx, 'LANDING A · SOFT · ON SPEED', 640, 586, 30, '#ffe58a', 700, 'center');
    drawLandingSpec(ctx);
  } else {
    drawTerraceApproach(ctx);
    drawLakeApproach(ctx);
    drawStrip(ctx, phase);
    if (shot === 'cover') {
      drawCoverGate(ctx, 850, 320);
      drawLakeGlints(ctx, phase);
      drawCloudShadow(ctx, 420, 555, 152, 16, phase);
      ellipse(ctx, 420, 555, 152, 16, 'rgba(18,52,51,.34)');
      drawBallastwing(ctx, 420, 365, 2.25, -25, { prop: phase * 0.4, nosePitch: -8 });
      drawMotion(ctx, phase, plane.speed, plane.bank, true);
      drawCoverBanner(ctx);
      ctx.restore();
      return;
    }
    drawTargetRing(ctx, 858, 330, 1.18, 'TERRACE GATE · 420 m');
    drawLakeGlints(ctx, phase);
    drawCloudShadow(ctx, 690, 520, 140, 14, phase);
    const bank = plane.bank;
    drawBallastwing(ctx, 500, 406, 1.2, bank, { prop: phase * 0.4, nosePitch: plane.pitch * 5 });
    if (plane.floatBent) {
      line(ctx, 430, 477, 464, 491, '#ef8c70', 6);
      hardLandingSmoke(ctx, 445, 488, phase, 0.9);
    }
    if (plane.landed && (plane.rollout || 0) > 0) {
      hardLandingSmoke(ctx, 588, 489, phase, 0.42);
      for (let i = 0; i < 6; i += 1) line(ctx, 510 + i * 17, 498 + i % 2 * 3, 475 + i * 18, 504 + i % 2 * 2, 'rgba(220,255,244,.62)', 2);
    }
    drawMotion(ctx, phase, plane.speed, plane.bank);
    const light = plane.tank.kg < 120;
    if (plane.hullFlashUntil && plane.hullFlashUntil > performance.now()) { panel(ctx, 390, 590, 500, 37, 0.86); text(ctx, 'HULL DAMAGE · FLOAT STRIKE', 640, 614, 17, '#ff9a78', 700, 'center'); }
    drawDecisionBanner(ctx, light ? 'LIGHT CLIMB · FIND THE LAKE' : 'HOLD LOAD · TERRACE GATE', light ? 'DROP COMPLETE  /  RETURN FOR WATER' : 'HEAVY SINK  /  BANK INTO THE RING');
  }
  ctx.restore();
}

export function drawLandingWorld(ctx, phase, plane) {
  drawSky(ctx, phase); drawTerraceApproach(ctx, phase, true); drawStrip(ctx, phase);
  drawBallastwing(ctx, 650, 438, 0.95, plane.bank * 0.45, { prop: phase * 0.3, nosePitch: -5 });
  hardLandingSmoke(ctx, 622, 497, phase, plane.landingImpact || 0.25);
  ellipse(ctx, 620, 496, 24, 9, 'rgba(246,251,237,.74)'); ellipse(ctx, 680, 497, 19, 8, 'rgba(246,251,237,.6)');
  drawDecisionBanner(ctx, 'LANDING A · CENTERED / SOFT', 'LAKESIDE STRIP  /  64 km/h');
}
