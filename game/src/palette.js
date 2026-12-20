// Palette contains the game colors and shared canvas drawing primitives.
export const C = {
  ink: '#102b2a', deep: '#0a2028', teal: '#167d79', water: '#39bdb3',
  foam: '#b9f4d4', green: '#28734c', leaf: '#4c985d', lime: '#a6c967',
  gold: '#f5c85b', cream: '#fff0c4', rust: '#bd6444', red: '#e76c55',
  sky: '#70c5c5', cloud: '#e7efd5', metal: '#9daea4', white: '#f4f4d9',
};

export const W = 1280;
export const H = 720;

export function panel(ctx, x, y, width, height, alpha = 0.9) {
  ctx.fillStyle = 'rgba(8, 29, 31, ' + alpha + ')';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = 'rgba(225, 240, 207, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, width - 1.5, height - 1.5);
}

export function text(ctx, value, x, y, size = 18, color = C.cream, weight = 700, align = 'left') {
  ctx.font = weight + ' ' + size + 'px Arial, Helvetica, sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, radiusX, radiusY, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
