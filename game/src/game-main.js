import { H, W, ellipse, line, panel, text } from './palette.js';
import { drawSky, drawTargetRing } from './crater-world.js';
import { drawBallastwing } from './aircraft-art.js';
import { drawAttitude, drawHudNumerals, drawLitGauges } from './instruments.js';
import { aircraft, drawSeasonBoard, gradedLanding, loadPlans } from './season-board.js';
import { terraceContracts } from './missions.js';
import { windAt } from './weather-wind.js';
import { applyControls, liftWeightModel } from './flight-physics.js';
import { dropWater, scoopWater, tankCapacityKg } from './ballast-tank.js';
import { createAudioEngine } from './audio-engine.js';

const canvas = document.querySelector('#flight');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';
const seed = Math.max(1, Number(params.get('seed') || 1));

const plane = {
  altitude: 540,
  speed: 87,
  heading: 314,
  bank: -12,
  pitch: 0,
  throttle: 0.68,
  fuel: 92,
  hull: 100,
  stress: 0,
  tank: { kg: 0, capacityKg: 500, scoopWidth: 1 },
  watered: 3,
  drops: 0,
  landed: false,
  landingGrade: 'READY TO LAND',
  prop: 0,
  phase: 0,
  wind: windAt(0, seed),
};

let mission = terraceContracts[(seed - 1) % terraceContracts.length];
let keys = new Set();
let mouse = { active: false, x: 0, y: 0 };
let board = shot === 'board';
let running = shot !== '';
let lastFrameTime = performance.now();
let toast = '';
let toastUntil = 0;
let frame = 0;
let pixelRatio = 1;
const audio = createAudioEngine();

function fitCanvas() {
  pixelRatio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * pixelRatio;
  canvas.height = H * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function say(message) {
  toast = message;
  toastUntil = performance.now() + 1600;
}

function resetShot(name) {
  plane.phase = 0;
  plane.landed = false;
  plane.landingGrade = 'READY TO LAND';
  plane.fuel = 84;
  plane.hull = 100;
  plane.heading = 314;
  plane.bank = -12;
  plane.speed = 83;
  plane.altitude = 500;
  plane.tank.kg = 175;
  plane.tank.capacityKg = 500;
  plane.tank.scoopWidth = 1;
  plane.watered = 3;
  plane.drops = 0;
  mission = terraceContracts[0];

  if (name === 'cover') {
    plane.tank.kg = 410;
    plane.speed = 78;
    plane.altitude = 410;
    plane.bank = -12;
    plane.heading = 318;
    plane.watered = 7;
  }
  if (name === 'scoop') {
    plane.tank.kg = 255;
    plane.speed = 63;
    plane.altitude = 105;
    plane.bank = 2;
    plane.heading = 128;
  }
  if (name === 'drop') {
    plane.tank.kg = 480;
    plane.speed = 99;
    plane.altitude = 680;
    plane.bank = 8;
    plane.heading = 82;
    plane.watered = 8;
    plane.drops = 1;
    mission = terraceContracts[1];
  }
  if (name === 'board') {
    plane.tank.kg = 290;
    plane.speed = 0;
    plane.altitude = 0;
    plane.landed = true;
    plane.landingGrade = 'LANDING: A · CENTERED / SOFT / ON SPEED';
  }
}

function toggleScooping() {
  if (plane.altitude < 150 && plane.speed < 99 && plane.tank.kg < tankCapacityKg) {
    plane.scooping = !plane.scooping;
    say(plane.scooping ? 'SCOOP GATES OPEN' : 'SCOOP GATES CLOSED');
    return;
  }
  if (plane.tank.kg > 0) {
    const result = dropWater(plane, mission);
    plane.drops += 1;
    plane.watered = Math.min(12, plane.watered + 1);
    say('DROP COMPLETE · ' + result.kg + ' kg · +' + result.points + ' PTS');
    audio.splash();
    return;
  }
  say('LOW OVER WATER TO SCOOP');
}

function normalizedKey(event) {
  if (event.code && event.code.startsWith('Digit')) {
    return event.code.slice(5);
  }
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

function cycleMission() {
  const index = terraceContracts.indexOf(mission);
  mission = terraceContracts[(index + 1) % terraceContracts.length];
  say(mission.name);
}

function selectLoadPlan(key) {
  const index = Number(key) - 1;
  plane.tank.kg = loadPlans[index].kg;
  say('LOAD PLAN · ' + loadPlans[index].name);
}

function selectAircraft(key) {
  const index = Number(key) - 1;
  plane.aircraft = aircraft[index];
  plane.tank.capacityKg = plane.aircraft.tank;
  plane.tank.scoopWidth = plane.aircraft.scoop;
  say(plane.aircraft.name);
}

function onKey(event, down) {
  const key = normalizedKey(event);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Shift', 'Control'].includes(key)) {
    event.preventDefault();
  }
  if (!down) {
    keys.delete(key);
    return;
  }
  keys.add(key);
  if (key === 'Enter') {
    running = true;
    board = false;
    audio.start();
    say('FLIGHT ACTIVE · KEEP THE LOAD IN TRIM');
  }
  if (key === 'r') {
    board = !board;
    running = !board;
    audio.start();
  }
  if (key === 'm') {
    cycleMission();
  }
  if (board && key >= '1' && key <= '5' && !event.shiftKey) {
    selectLoadPlan(key);
  }
  if (board && key >= '1' && key <= '4' && event.shiftKey) {
    selectAircraft(key);
  }
  if (key === ' ' && !event.repeat) {
    audio.start();
    toggleScooping();
  }
}

function updateMouseControls() {
  const bounds = canvas.getBoundingClientRect();
  const x = (mouse.x / bounds.width) * W;
  const y = (mouse.y / bounds.height) * H;
  plane.bank += (x - W / 2) * 0.0009;
  plane.pitch = (H / 2 - y) * 0.003;
}

function updateFlight(dt) {
  if (!running || board) {
    return;
  }
  applyControls(plane, keys, dt);
  if (mouse.active) {
    updateMouseControls();
  }
  plane.wind = windAt(frame / 60, seed);
  const physics = liftWeightModel(plane, { pitch: plane.pitch, throttle: plane.throttle }, plane.wind, dt);
  plane.prop += dt * (10 + plane.throttle * 20);
  updateScooping(dt);
  updateLanding(physics);
  updateStall(physics, dt);
  audio.update(plane);
}

function updateScooping(dt) {
  if (plane.altitude < 145 && plane.scooping) {
    const amount = scoopWater(plane.tank, dt, plane.speed);
    if (amount > 0) {
      plane.altitude -= amount * 0.0006;
      plane.speed -= amount * 0.0015;
    }
  }
  if (plane.altitude > 220) {
    plane.scooping = false;
  }
}

function updateLanding(physics) {
  if (plane.altitude > 0) {
    return;
  }
  plane.altitude = 0;
  const sink = Math.max(0.1, (physics.weight - physics.lift) * 2);
  plane.landingGrade = gradedLanding(plane, plane.bank * 0.5, sink);
  if (plane.speed < 83 && plane.speed > 47) {
    plane.landed = true;
    plane.speed *= 0.985;
    plane.watered = Math.max(plane.watered, Math.min(12, plane.drops + 1));
    return;
  }
  plane.hull = Math.max(0, plane.hull - 16);
  plane.crashed = true;
  plane.speed = 0;
  audio.splash();
  say('HARD LAKE IMPACT · HULL DAMAGE');
}

function updateStall(physics, dt) {
  if (plane.crashed && keys.has('Enter')) {
    plane.crashed = false;
    plane.altitude = 220;
    plane.speed = 65;
    plane.hull = Math.max(35, plane.hull);
    say('RESTARTED FROM LAKE STRIP');
  }
  if (physics.stall && plane.altitude > 0) {
    plane.altitude -= dt * 25;
    if (frame % 45 === 0) {
      say('STALL · NOSE DOWN, ADD POWER');
    }
  }
}

function updateShotPose() {
  if (shot === 'scoop') {
    plane.phase += 0.012;
    plane.tank.kg = Math.min(338, plane.tank.kg + 0.25);
    plane.altitude = 105 + Math.sin(plane.phase * 2) * 4;
    plane.scooping = true;
  }
  if (shot === 'drop') {
    plane.phase += 0.01;
    plane.altitude = 680 + plane.phase * 13;
    plane.tank.kg = Math.max(0, plane.tank.kg - 0.08);
  }
}

function drawDropCurtain() {
  const startX = 608;
  const startY = 356;
  const endX = 656;
  const endY = 469;
  const wave = Math.sin(frame * 0.08) * 8;
  const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
  gradient.addColorStop(0, 'rgba(241, 255, 231, 0.92)');
  gradient.addColorStop(0.48, 'rgba(189, 246, 230, 0.82)');
  gradient.addColorStop(1, 'rgba(79, 202, 188, 0.3)');
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(startX - 14, startY);
  ctx.lineTo(startX + 18, startY);
  ctx.bezierCurveTo(startX + 42, 398, endX + 28, 442, endX + wave, endY);
  ctx.lineTo(endX - 154 + wave, endY + 12);
  ctx.bezierCurveTo(endX - 86, 446, startX - 78, 401, startX - 14, startY);
  ctx.closePath();
  ctx.fill();
  for (let index = 0; index < 27; index += 1) {
    const x = endX - 145 + index * 11;
    const y = endY + Math.sin(index * 0.7 + frame * 0.1) * 8;
    ellipse(ctx, x, y, 6, 12, index % 3 ? '#d8f7e6' : '#fff4d1');
  }
  ctx.restore();
}

function drawScoopSpray() {
  const phase = frame * 0.1;
  ctx.save();
  ctx.globalAlpha = 0.85;
  for (let index = 0; index < 42; index += 1) {
    const x = 441 - index * 8;
    const y = 539 + Math.sin(index * 0.62 + phase) * 19 + index * 0.35;
    const radius = 5 + index % 7;
    ellipse(ctx, x, y, radius * 1.65, radius * 0.72, index % 4 === 0 ? '#fff5d9' : '#c5f5e8');
  }
  ctx.restore();
}

function drawStrip() {
  ctx.save();
  ctx.translate(754, 540);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#d5c292';
  ctx.beginPath();
  ctx.moveTo(-156, -12);
  ctx.lineTo(155, -12);
  ctx.lineTo(171, 12);
  ctx.lineTo(-165, 12);
  ctx.closePath();
  ctx.fill();
  line(ctx, -140, 0, 144, 0, '#fff1c4', 3);
  for (let index = -120; index < 130; index += 35) {
    line(ctx, index, -8, index + 12, 8, '#47584b', 2);
  }
  ctx.restore();
}

function drawAircraftForShot() {
  if (shot === 'scoop') {
    drawBallastwing(ctx, 610, 438, 1.58, -2, { spray: true, prop: plane.phase * 8 });
    return;
  }
  if (shot === 'drop') {
    drawBallastwing(ctx, 552, 345, 1.48, 7, { prop: plane.phase * 8, nosePitch: -5 });
    return;
  }
  if (shot === 'board') {
    return;
  }
  drawBallastwing(ctx, 545, 411, 1.62, -10, { prop: plane.prop });
}

function drawSceneBase() {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, frame / 60);
  drawStrip();
}

function drawTargetForShot() {
  if (shot === 'scoop') {
    drawTargetRing(ctx, 838, 385, 1.02, 'RING TARGET · 280 m');
    return;
  }
  if (shot === 'drop') {
    drawTargetRing(ctx, 842, 348, 1.02, 'DROP LINE · 340 m');
    return;
  }
  drawTargetRing(ctx, 842, 370, 1.02, 'RING TARGET · 420 m');
}

function drawCrashBanner() {
  panel(ctx, 422, 288, 436, 86, 0.95);
  text(ctx, 'LAKE IMPACT · FLOAT BENT', 640, 318, 24, '#ff9570', 700, 'center');
  text(ctx, 'ENTER TO RESTART · R TO REFIT', 640, 348, 15, '#f6e9c2', 700, 'center');
}

function drawIdleBanner() {
  panel(ctx, 455, 302, 370, 66, 0.88);
  text(ctx, 'BALLASTWING', 640, 324, 25, '#f3d476', 700, 'center');
  text(ctx, 'ENTER TO FLY', 640, 350, 15, '#f3f0d8', 700, 'center');
}

function drawToast() {
  if (performance.now() >= toastUntil) {
    return;
  }
  panel(ctx, 421, 616, 438, 34, 0.91);
  text(ctx, toast, 640, 633, 15, '#f7e5a6', 700, 'center');
}

function drawFlightHud() {
  drawAttitude(ctx, plane);
  drawHudNumerals(ctx, plane, plane.wind, mission, shot);
  drawLitGauges(ctx, plane);
}

function drawFlightScene() {
  drawSceneBase();
  drawTargetForShot();
  if (shot === 'drop') {
    drawDropCurtain();
  }
  if (shot === 'scoop') {
    drawScoopSpray();
  }
  drawAircraftForShot();
  drawFlightHud();
  if (plane.crashed) {
    drawCrashBanner();
  } else if (!running) {
    drawIdleBanner();
  }
  drawToast();
}

function drawBoardScene() {
  drawSeasonBoard(ctx, plane, {});
}

function drawScene() {
  if (board) {
    drawBoardScene();
    return;
  }
  drawFlightScene();
}

function animationFrame(now) {
  const dt = Math.min(0.04, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  frame += 1;
  if (shot) {
    updateShotPose();
  } else {
    updateFlight(dt);
  }
  drawScene();
  requestAnimationFrame(animationFrame);
}

function attachCanvasInput() {
  canvas.addEventListener('pointerdown', event => {
    audio.start();
    canvas.setPointerCapture(event.pointerId);
    mouse.active = true;
    mouse.x = event.offsetX;
    mouse.y = event.offsetY;
  });
  canvas.addEventListener('pointermove', event => {
    if (event.buttons) {
      mouse.active = true;
      mouse.x = event.offsetX;
      mouse.y = event.offsetY;
    }
  });
  canvas.addEventListener('pointerup', () => {
    mouse.active = false;
  });
}

window.addEventListener('resize', fitCanvas);
window.addEventListener('keydown', event => onKey(event, true));
window.addEventListener('keyup', event => onKey(event, false));
fitCanvas();
attachCanvasInput();
if (shot) {
  resetShot(shot);
}
requestAnimationFrame(animationFrame);
