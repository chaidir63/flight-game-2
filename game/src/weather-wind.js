// Weather wind provides seeded crosswinds and their visual direction ribbon.
export const windDeck = [
  { name: 'LAGOON BREEZE', dir: 35, kts: 5 },
  { name: 'RIDGE CROSS', dir: 82, kts: 11 },
  { name: 'GOLDEN THERMAL', dir: 118, kts: 8 },
  { name: 'VALLEY DRAW', dir: 187, kts: 7 },
  { name: 'WESTERN GUST', dir: 251, kts: 14 },
  { name: 'CALM VEIL', dir: 310, kts: 2 },
];

export function windAt(time, seed = 1) {
  const base = windDeck[(seed - 1) % windDeck.length];
  const direction = (base.dir + Math.sin(time * 0.13 + seed) * 8 + 360) % 360;
  const speed = Math.max(0, base.kts + Math.sin(time * 0.21) * 1.8);
  return { ...base, dir: direction, kts: speed };
}

export function drawWindRibbon(ctx, x, y, wind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((wind.dir - 90) * Math.PI / 180);
  ctx.strokeStyle = '#f4d47a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(26, 0);
  ctx.moveTo(26, 0);
  ctx.lineTo(15, -9);
  ctx.moveTo(26, 0);
  ctx.lineTo(15, 9);
  ctx.stroke();
  ctx.restore();
}
