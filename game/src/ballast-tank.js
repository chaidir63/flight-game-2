// Ballast tank helpers handle scoop rate, load mass, and water drops.
export const tankCapacityKg = 500;

export function tankMassKg(tank) {
  const capacity = tank.capacityKg || tankCapacityKg;
  return Math.max(0, Math.min(capacity, tank.kg));
}

export function scoopWater(tank, seconds, speed, plan = 1) {
  const speedRate = speed > 36 && speed < 94 ? 92 : 42;
  const scoopWidth = tank.scoopWidth || 1;
  const rate = speedRate * seconds * plan * scoopWidth;
  const capacity = tank.capacityKg || tankCapacityKg;
  const available = capacity - tank.kg;
  const amount = Math.min(rate, available);
  tank.kg += amount;
  return amount;
}

export function dropWater(tank, mission) {
  const amount = tank.kg;
  tank.kg = 0;
  const bonus = Math.round(amount / 10) + mission.dropBonus;
  return { kg: amount, points: bonus };
}

export function ballastRatio(tank) {
  const capacity = tank.capacityKg || tankCapacityKg;
  return tankMassKg(tank) / capacity;
}
