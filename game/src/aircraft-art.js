// Aircraft art builds the BW-12 floatplane, cockpit, rigging, propeller, and spray.
import { C, ellipse, line, text } from './palette.js';

const AIRFRAME = {
  fuselage: '#bd6846',
  fuselageLight: '#e7c174',
  wing: '#f0d27f',
  wingShadow: '#9d6547',
  strut: '#e8dfbd',
  float: '#394d43',
  floatTop: '#72816a',
  glass: '#286a78',
  outline: '#493e36',
};

function aircraftTransform(ctx, x, y, scale, bank, nosePitch = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * Math.PI / 180);
  ctx.rotate(nosePitch * Math.PI / 180);
  ctx.scale(-scale, scale);
}

function drawFloatHull(ctx, x, y, length, height, color) {
  ctx.beginPath();
  ctx.moveTo(x - length * 0.5, y);
  ctx.lineTo(x + length * 0.36, y);
  ctx.quadraticCurveTo(x + length * 0.51, y, x + length * 0.48, y + height * 0.45);
  ctx.lineTo(x + length * 0.37, y + height);
  ctx.lineTo(x - length * 0.43, y + height * 0.76);
  ctx.quadraticCurveTo(x - length * 0.53, y + height * 0.51, x - length * 0.5, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#263d3c';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawFloats(ctx) {
  drawFloatHull(ctx, -61, 39, 103, 17, AIRFRAME.float);
  drawFloatHull(ctx, 58, 42, 103, 17, AIRFRAME.float);
  line(ctx, -95, 45, -72, 12, AIRFRAME.strut, 5);
  line(ctx, -43, 45, -35, 13, AIRFRAME.strut, 5);
  line(ctx, 35, 46, 30, 14, AIRFRAME.strut, 5);
  line(ctx, 91, 46, 76, 14, AIRFRAME.strut, 5);
  line(ctx, -77, 48, 72, 50, '#8f9c7c', 2);
  line(ctx, -100, 62, 103, 64, '#d8dfc0', 2);
}

function drawLowerWing(ctx) {
  ctx.beginPath();
  ctx.moveTo(-121, 15);
  ctx.lineTo(109, 4);
  ctx.lineTo(135, 15);
  ctx.lineTo(112, 26);
  ctx.lineTo(-113, 35);
  ctx.closePath();
  ctx.fillStyle = '#d9ad61';
  ctx.fill();
  ctx.strokeStyle = AIRFRAME.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, -101, 27, 110, 18, '#f7e2a1', 2);
}

function drawUpperWing(ctx) {
  ctx.beginPath();
  ctx.moveTo(-153, -33);
  ctx.quadraticCurveTo(-135, -43, -101, -43);
  ctx.lineTo(131, -37);
  ctx.quadraticCurveTo(155, -36, 159, -24);
  ctx.lineTo(130, -12);
  ctx.lineTo(-142, -16);
  ctx.closePath();
  ctx.fillStyle = AIRFRAME.wing;
  ctx.fill();
  ctx.strokeStyle = AIRFRAME.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, -137, -24, 136, -19, AIRFRAME.wingShadow, 4);
  line(ctx, -102, -39, -101, -18, '#fff0bf', 2);
  line(ctx, 105, -36, 105, -15, '#fff0bf', 2);
}

function drawWingBracing(ctx) {
  line(ctx, -83, -17, -66, 5, AIRFRAME.strut, 5);
  line(ctx, -76, 10, -94, -28, AIRFRAME.strut, 4);
  line(ctx, 83, -15, 64, 2, AIRFRAME.strut, 5);
  line(ctx, 75, 9, 98, -28, AIRFRAME.strut, 4);
  line(ctx, -8, -17, -11, 4, '#b88c55', 3);
  line(ctx, 14, -16, 11, 4, '#b88c55', 3);
}

function drawTail(ctx) {
  ctx.beginPath();
  ctx.moveTo(95, -6);
  ctx.lineTo(118, -31);
  ctx.lineTo(142, -28);
  ctx.lineTo(132, -4);
  ctx.closePath();
  ctx.fillStyle = '#d6b766';
  ctx.fill();
  ctx.strokeStyle = AIRFRAME.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(103, 2);
  ctx.lineTo(137, 7);
  ctx.lineTo(128, 14);
  ctx.lineTo(98, 13);
  ctx.closePath();
  ctx.fillStyle = '#c59655';
  ctx.fill();
}

function drawFuselage(ctx) {
  ctx.beginPath();
  ctx.moveTo(-133, 3);
  ctx.quadraticCurveTo(-117, -6, -77, -10);
  ctx.lineTo(57, -10);
  ctx.quadraticCurveTo(112, -8, 132, 2);
  ctx.lineTo(122, 14);
  ctx.quadraticCurveTo(70, 24, 10, 21);
  ctx.lineTo(-93, 19);
  ctx.quadraticCurveTo(-125, 17, -137, 10);
  ctx.closePath();
  const skin = ctx.createLinearGradient(0, -10, 0, 21);
  skin.addColorStop(0, '#e09a5e'); skin.addColorStop(0.48, AIRFRAME.fuselage); skin.addColorStop(1, '#79483a');
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.strokeStyle = AIRFRAME.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-91, 1);
  ctx.quadraticCurveTo(-13, -8, 59, -7);
  ctx.lineTo(76, -3);
  ctx.quadraticCurveTo(17, 7, -70, 10);
  ctx.closePath();
  ctx.fillStyle = AIRFRAME.fuselageLight;
  ctx.fill();
  line(ctx, -91, 13, 93, 13, 'rgba(72,48,39,.58)', 1.5);
  line(ctx, -83, 3, -83, 16, 'rgba(245,216,157,.72)', 1);
  line(ctx, 82, 0, 82, 15, 'rgba(245,216,157,.72)', 1);
  for (let x = -65; x <= 65; x += 22) ellipse(ctx, x, 17, 1.6, 1.6, '#f0d99b');
}

function drawCockpit(ctx) {
  ctx.beginPath();
  ctx.moveTo(-20, -7);
  ctx.quadraticCurveTo(-12, -31, 17, -31);
  ctx.quadraticCurveTo(42, -28, 48, -7);
  ctx.closePath();
  ctx.fillStyle = AIRFRAME.glass;
  ctx.fill();
  ctx.strokeStyle = '#e3e2c5';
  ctx.lineWidth = 3;
  ctx.stroke();
  line(ctx, 12, -27, 21, -7, '#d9e8dc', 2);
  ellipse(ctx, 21, -22, 4, 4, '#e8d096');
}

function drawRegistration(ctx) {
  ctx.fillStyle = '#264a4a';
  ctx.fillRect(-76, 8, 46, 9);
  ctx.save();
  ctx.translate(-53, 13);
  ctx.scale(-1, 1);
  text(ctx, 'BW-12', 0, 0, 14, '#f9e8b5', 700, 'center');
  ctx.restore();
  line(ctx, -115, 12, -95, 15, '#8a473d', 2);
}

function drawPropeller(ctx, x, y, scale, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = 0.74;
  ellipse(ctx, 0, 0, 12 * scale, 34 * scale, 'rgba(239,247,220,.14)', 'rgba(255,250,223,.52)', 1.5);
  ellipse(ctx, 0, 0, 4, 30 * scale, 'rgba(245,240,215,.82)');
  ellipse(ctx, 0, 0, 3, 26 * scale, 'rgba(255, 255, 255, 0.5)');
  ctx.restore();
  ellipse(ctx, x, y, 6, 6, '#e8c76f', '#614d38', 2);
}

function drawSpray(ctx, x, y, scale, phase, broad = false) {
  ctx.save();
  ctx.globalAlpha = 0.86;
  const count = broad ? 24 : 27;
  for (let index = 0; index < count; index += 1) {
    const spread = broad ? 5 : 7;
    const dx = x - 104 * scale - index * spread * scale;
    const plume = Math.sin(index * 0.7 + phase) * 13 * scale;
    const dy = y + (53 + plume + index * 0.32) * scale;
    const radius = (5 + index % 6) * scale;
    ellipse(ctx, dx, dy, radius * 1.7, radius * 0.6, index % 4 === 0 ? '#fff4d7' : '#bcefe3');
  }
  line(ctx, x - 87 * scale, y + 53 * scale, x - 205 * scale, y + 65 * scale, 'rgba(225,255,242,.74)', 4 * scale);
  for (let index = 0; index < 8; index += 1) {
    const dx = x - 40 * scale - index * 15 * scale;
    const dy = y + (30 + Math.sin(phase + index) * 8) * scale;
    ellipse(ctx, dx, dy, 4 * scale, 9 * scale, 'rgba(233, 255, 241, 0.8)');
  }
  ctx.restore();
}

function drawParkedShadow(ctx, x, y, scale) {
  ctx.save();
  ctx.globalAlpha = 0.42;
  ellipse(ctx, x, y + 67 * scale, 142 * scale, 13 * scale, '#153c3c');
  ctx.restore();
}

function drawAirframe(ctx, prop) {
  drawLowerWing(ctx);
  drawTail(ctx);
  drawFloats(ctx);
  drawUpperWing(ctx);
  drawWingBracing(ctx);
  drawFuselage(ctx);
  drawCockpit(ctx);
  drawRegistration(ctx);
  drawPropeller(ctx, -136, 3, 1, prop);
}

export function drawBallastwing(ctx, x, y, scale = 1, bank = -12, options = {}) {
  const spray = Boolean(options.spray);
  const parked = Boolean(options.parked);
  const prop = Number(options.prop || 0);
  const nosePitch = Number(options.nosePitch || 0);
  if (parked) {
    drawParkedShadow(ctx, x, y, scale);
  }
  aircraftTransform(ctx, x, y, scale, bank, nosePitch);
  ctx.shadowColor = 'rgba(8, 24, 22, 0.48)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 7;
  drawAirframe(ctx, prop);
  ctx.restore();
  if (spray) {
    drawSpray(ctx, x, y, scale, prop, true);
  }
  if (parked) {
    line(ctx, x - 131 * scale, y + 69 * scale, x + 142 * scale, y + 69 * scale, '#e4ebc4', 3);
  }
}
