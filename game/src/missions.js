// Missions define terrace contracts and score water drops against wind.
export const terraceContracts = [
  {
    id: 'irrigate',
    name: 'IRRIGATE THE 12TH TERRACE',
    goal: 'Water the far gold terrace',
    dropBonus: 12,
    color: '#f5c85b',
  },
  {
    id: 'ember',
    name: 'DOUSE EMBER FIELD',
    goal: 'Cool the orange ember plot',
    dropBonus: 18,
    color: '#ee8961',
  },
  {
    id: 'cistern',
    name: 'FILL THE TOWN CISTERN',
    goal: 'Drop above the lakeside town',
    dropBonus: 15,
    color: '#72d7c3',
  },
  {
    id: 'ringline',
    name: 'RACE THE RING LINE',
    goal: 'Thread all three gold rings',
    dropBonus: 28,
    color: '#f0d776',
  },
  {
    id: 'climb',
    name: 'HEAVY CLIMB TEST',
    goal: 'Climb loaded above 900 m',
    dropBonus: 24,
    color: '#a8cf72',
  },
  {
    id: 'dawn',
    name: 'DAWN CALM RUN',
    goal: 'Land under 6 kt wind',
    dropBonus: 20,
    color: '#f2d5a1',
  },
];

export function missionGoals(mission, plane) {
  if (mission.id === 'climb') {
    return plane.altitude > 900 && plane.tank.kg > 300;
  }
  if (mission.id === 'dawn') {
    return plane.landed && plane.wind.kts < 6;
  }
  return plane.drops > 0;
}

export function scoreDrop(mission, kilograms, wind) {
  const windPenalty = Math.max(0, wind.kts - 8) * 0.8;
  return Math.round(kilograms / 10 + mission.dropBonus - windPenalty);
}


// A deliberate, moderate bank through the loaded terrace gate rewards trim.
export function scoreGateTurn(bank, loadKg) {
  const bankMagnitude = Math.abs(bank);
  const loadFactor = Math.max(0, Math.min(1, loadKg / 410));
  if (bankMagnitude >= 9 && bankMagnitude <= 26 && loadKg >= 180) {
    return Math.round(12 * loadFactor);
  }
  return 0;
}

export function heavyTurnPenalty(bank, loadKg, dt = 1 / 60) {
  const excessBank = Math.max(0, Math.abs(bank) - 30);
  const loadFactor = Math.max(0, Math.min(1.4, loadKg / 300));
  return excessBank * loadFactor * dt * 0.055;
}

export function cleanTurnBonus(bank, loadKg) {
  return scoreGateTurn(bank, loadKg);
}
