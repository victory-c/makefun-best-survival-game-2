export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function random(seed = 17341) {
  let n = seed >>> 0;
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
}
export function coastline(angle) {
  return 1 + Math.sin(angle * 3 + .4) * .09 + Math.cos(angle * 5) * .055 + Math.sin(angle * 9 + 2) * .025;
}
export function landHeight(x, y) {
  const dx = (x - 1180) / 990, dy = (y - 870) / 660;
  const a = Math.atan2(dy, dx);
  return coastline(a) - Math.hypot(dx, dy);
}
export function islandPath(ctx, scale = 1, offset = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 240; i++) {
    const a = i / 240 * TAU, r = coastline(a) * scale;
    const x = 1180 + Math.cos(a) * 990 * r, y = 870 + Math.sin(a) * 660 * r + offset;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}
export function polygon(ctx, points, fill, stroke) {
  ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
export function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,TAU); ctx.fill();
}
