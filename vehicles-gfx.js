import * as gfx from './gta-graphics.js';
const TAU = Math.PI * 2;
function lights(g, now, cx, cy, hw, siren, size) {
  const ph = Math.floor(now / 140) % 2;
  g.fillStyle = siren && ph ? '#ff2a2a' : '#5a1212'; g.fillRect(cx - size, -hw, size, hw * 2 / 2); 
}
export function drawPolice(g, x, y, a, now, o = {}) {
  const swat = !!o.swat, L = swat ? 84 : 72, W = swat ? 40 : 34, siren = o.siren !== false;
  gfx.drawCar(g, x, y, a, swat ? '#1d2530' : '#eef1f5', L, W, { kind: swat ? 2 : 0, dmg: o.dmg || 0 });
  g.save(); g.translate(x, y); g.rotate(a);
  const hw = W / 2;
  if (!swat) { g.fillStyle = '#10141b'; g.fillRect(-18, -hw + 1, 28, 5); g.fillRect(-18, hw - 6, 28, 5); g.fillStyle = '#f2c94c'; g.fillRect(-18, -hw + 5.4, 28, .8); g.fillRect(-18, hw - 6.4, 28, .8); }
  else { g.fillStyle = '#0a0d12'; g.fillRect(-28, -hw + 2, 52, 3); g.fillRect(-28, hw - 5, 52, 3); g.fillStyle = '#2d3744'; g.fillRect(-34, -hw + 6, 22, W - 12); g.fillStyle = '#f2f2f2'; g.font = '900 11px sans-serif'; g.textAlign = 'center'; g.save(); g.translate(-23, 0); g.rotate(-Math.PI / 2); g.fillText('SWAT', 0, 4); g.restore(); g.fillStyle = '#10141b'; g.fillRect(L / 2 - 3, -hw + 4, 4, W - 8); }
  const ph = Math.floor(now / 130) % 2;
  g.fillStyle = '#20242c'; g.fillRect(-6, -9, 7, 18);
  g.fillStyle = siren ? (ph ? '#ff2828' : '#5a1111') : '#4a1313'; g.fillRect(-6, -9, 7, 9);
  g.fillStyle = siren ? (ph ? '#243e8a' : '#2f6bff') : '#14234a'; g.fillRect(-6, 0, 7, 9);
  if (siren) { g.globalCompositeOperation = 'lighter'; gfx.glow(g, -2.5, ph ? -5 : 5, 42, ph ? '#ff2a2a' : '#2f6bff', .8); g.globalCompositeOperation = 'source-over'; }
  g.restore();
}
