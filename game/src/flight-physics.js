// Flight physics models ballast weight, lift, throttle response, heading, stall, and damage.
import { ballastRatio, tankMassKg } from './ballast-tank.js';
import { heavyTurnPenalty } from './missions.js';

const MINIMUM_SPEED = 48;
const MAXIMUM_ALTITUDE = 1700;

function computeDrag(plane, load) {
  return 0.19 + load / 500 * 0.22 + Math.abs(plane.bank) * 0.0012;
}

function targetSpeed(throttle, load) {
  return 42 + throttle * 126 - load * 0.027;
}

function updateSpeed(plane, target, dt) {
  const response = Math.min(1, dt * 1.45);
  plane.speed += (target - plane.speed) * response;
}

function computeLift(plane) {
  const bankFactor = 1 - Math.abs(plane.bank) / 180;
  return plane.speed * plane.speed * 0.00043 * bankFactor;
}

function computeWeight(load) {
  return 0.47 + load / 500 * 0.27;
}

function updateAltitude(plane, input, lift, weight, dt) {
  const pitchForce = input.pitch * -0.42;
  const liftForce = (lift - weight) * 74;
  const sinkForce = (weight - lift) * 78 * 0.28;
  plane.altitude += (pitchForce + liftForce - sinkForce) * dt;
  plane.altitude = Math.max(0, Math.min(MAXIMUM_ALTITUDE, plane.altitude));
}

function updateHeading(plane, wind, dt) {
  const bankTurn = plane.bank * (0.15 + plane.speed / 480) * dt;
  const windDrift = wind.kts * 0.015 * dt;
  plane.heading = (plane.heading + bankTurn + windDrift + 360) % 360;
}

function updateStress(plane, load, dt) {
  const heavyPenalty = heavyTurnPenalty(plane.bank, load, dt);
  const turnStress = Math.abs(plane.bank) * 0.0015 + heavyPenalty;
  plane.hull = Math.max(0, plane.hull - heavyPenalty * 0.035);
  const speedStress = Math.max(0, plane.speed - 100) * 0.001;
  const loadRelief = load / 500 * 0.06;
  plane.stress = Math.max(0, plane.stress + (turnStress + speedStress - loadRelief) * dt);
}

function updateFuelAndHull(plane, throttle, load, dt) {
  const fuelUse = 0.13 + throttle * 0.2 + load / 500 * 0.16;
  plane.fuel = Math.max(0, plane.fuel - fuelUse * dt);
  const hullDamage = Math.max(0, plane.stress - 0.7) * 0.004 * dt;
  plane.hull = Math.max(0, plane.hull - hullDamage);
}

export function stallCheck(plane) {
  return plane.speed < MINIMUM_SPEED + ballastRatio(plane.tank) * 24;
}

export function liftWeightModel(plane, input, wind, dt) {
  const load = tankMassKg(plane.tank);
  const throttle = input.throttle;
  const drag = computeDrag(plane, load);
  const target = targetSpeed(throttle, load);
  updateSpeed(plane, target, dt);
  const lift = computeLift(plane);
  const weight = computeWeight(load);
  updateAltitude(plane, input, lift, weight, dt);
  updateHeading(plane, wind, dt);
  updateStress(plane, load, dt);
  updateFuelAndHull(plane, throttle, load, dt);
  return { lift, weight, load, drag, stall: stallCheck(plane) };
}

function readPitch(keys) {
  const down = keys.has('ArrowDown') || keys.has('s');
  const up = keys.has('ArrowUp') || keys.has('w');
  return Number(down) - Number(up);
}

function readRoll(keys) {
  const right = keys.has('ArrowRight') || keys.has('d');
  const left = keys.has('ArrowLeft') || keys.has('a');
  return Number(right) - Number(left);
}

function updateBank(plane, roll, dt) {
  const response = 92 - Math.abs(plane.bank) * 0.7;
  plane.bank = Math.max(-52, Math.min(52, plane.bank + roll * response * dt));
  if (!roll) {
    plane.bank *= Math.pow(0.91, dt * 60);
  }
}

function updateThrottle(plane, keys, dt) {
  const increase = keys.has('Shift') ? 1 : 0;
  const decrease = keys.has('Control') ? 1 : 0;
  plane.throttle = Math.max(0.16, Math.min(1, plane.throttle + (increase - decrease) * dt * 0.52));
}

export function speedResponsiveControls(plane, input) {
  const speedRatio = Math.max(0, Math.min(1, (plane.speed - 42) / 78));
  const authority = 0.42 + speedRatio * 0.58;
  const stallSoftening = plane.stalled ? 0.58 : 1;
  return { pitch: input.pitch * authority * stallSoftening, roll: input.roll * authority * stallSoftening, authority };
}

export function applyControls(plane, keys, dt) {
  const rawPitch = readPitch(keys);
  const rawRoll = readRoll(keys);
  const controls = speedResponsiveControls(plane, { pitch: rawPitch, roll: rawRoll });
  const pitch = controls.pitch;
  const roll = controls.roll;
  updateBank(plane, roll, dt);
  plane.pitch = pitch;
  updateThrottle(plane, keys, dt);
  return { pitch, roll };
}


export function stallBuffetShake(plane, time) {
  if (!plane.stalled) return { x: 0, y: 0, roll: 0 };
  const intensity = Math.max(0.25, Math.min(1, (MINIMUM_SPEED + ballastRatio(plane.tank) * 24 - plane.speed) / 24));
  return {
    x: Math.sin(time * 0.083) * 4.5 * intensity,
    y: Math.sin(time * 0.127 + 1.4) * 3.2 * intensity,
    roll: Math.sin(time * 0.071) * 0.009 * intensity,
  };
}

export function smoothChaseCamera(state, dt) {
  const camera = state.camera || (state.camera = { x: 0, y: 0, roll: 0 });
  const speed = Math.max(0, Math.min(1.3, state.speed / 100));
  const lookX = Math.sin((state.heading || 0) * Math.PI / 180) * (18 + speed * 30);
  const lookY = -Math.cos((state.heading || 0) * Math.PI / 180) * (8 + speed * 15);
  const shake = stallBuffetShake(state, state.phase || 0);
  const targetX = -lookX + (state.bank || 0) * 0.22 + shake.x;
  const targetY = lookY + Math.max(0, 700 - (state.altitude || 0)) * 0.025 + shake.y;
  const blend = 1 - Math.exp(-Math.max(0, dt) * 3.2);
  camera.x += (targetX - camera.x) * blend;
  camera.y += (targetY - camera.y) * blend;
  camera.roll += (-((state.bank || 0) * 0.0009 + shake.roll) - camera.roll) * blend;
  return camera;
}
