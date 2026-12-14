// Rocket, bomb and launcher drawing.
const TAU = Math.PI * 2;
export function drawRocket(g, b, now) {
  const a = Math.atan2(b.vy, b.vx), sp = Math.hypot(b.vx, b.vy);
  g.save(); g.translate(b.x, b.y); g.rotate(a);
  g.globalCompositeOperation = 'lighter';
  const fl = 10 + sp * 1.6 + Math.sin(now / 40) * 3;
  let gr = g.createLinearGradient(-6, 0, -6 - fl, 0); gr.addColorStop(0, 'rgba(255,240,170,.95)'); gr.addColorStop(.4, 'rgba(255,140,30,.8)'); gr.addColorStop(1, 'rgba(255,60,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(-6, -3); g.lineTo(-6 - fl, 0); g.lineTo(-6, 3); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(2, 5, 9, 3, 0, 0, TAU); g.fill();
  g.fillStyle = '#c23a2e'; g.beginPath(); g.moveTo(-7, -5.5); g.lineTo(-2, -2.2); g.lineTo(-7, -2.2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-7, 5.5); g.lineTo(-2, 2.2); g.lineTo(-7, 2.2); g.closePath(); g.fill();
  g.fillStyle = '#aab2ba'; g.beginPath(); g.roundRect(-7, -2.4, 13, 4.8, 2); g.fill();
  g.fillStyle = '#e8edf1'; g.fillRect(-5, -2.4, 11, 1.4);
  g.fillStyle = '#d42a1f'; g.beginPath(); g.moveTo(6, -2.4); g.quadraticCurveTo(11, 0, 6, 2.4); g.closePath(); g.fill();
  g.fillStyle = '#222'; g.fillRect(-1, -2.4, 1.6, 4.8);
  g.restore();
}
export function drawBomb(g, o, now) {
  const k = o.t < o.T ? o.t / o.T : 1, z = o.t < o.T ? Math.sin(k * Math.PI) * 34 : Math.abs(Math.sin((o.t - o.T) * 9)) * Math.max(0, 4 - (o.t - o.T) * 6);
  const left = o.fuse - o.t, blink = left < 1.1 ? Math.floor(now / (left < .5 ? 60 : 130)) % 2 : Math.floor(now / 320) % 2;
  g.fillStyle = 'rgba(0,0,0,' + (.32 - z * .004) + ')'; g.beginPath(); g.ellipse(o.x + 2, o.y + 3, 7 - z * .05, 4.5 - z * .03, 0, 0, TAU); g.fill();
  g.save(); g.translate(o.x, o.y - z); g.rotate(o.t * 6);
  const s = 1 + z * .012; g.scale(s, s);
  const gr = g.createRadialGradient(-2, -2, 1, 0, 0, 7.5); gr.addColorStop(0, '#5b6068'); gr.addColorStop(1, '#14161a'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill();
  g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#8a8f98'; g.fillRect(-2.4, -9, 4.8, 3.4);
  g.strokeStyle = '#d9b24a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(4, -12, 6, -10); g.stroke();
  g.fillStyle = blink ? '#ff3a2a' : '#5a1410'; g.beginPath(); g.arc(0, 1, 2.1, 0, TAU); g.fill();
  g.restore();
  if (blink && o.t >= o.T) { g.save(); g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, 22); r.addColorStop(0, 'rgba(255,60,40,.55)'); r.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = r; g.beginPath(); g.arc(o.x, o.y, 22, 0, TAU); g.fill(); g.restore(); }
  if (o.t >= o.T) { g.save(); g.strokeStyle = 'rgba(255,80,60,' + (.18 + .1 * blink) + ')'; g.setLineDash([5, 5]); g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, o.y, o.R, 0, TAU); g.stroke(); g.restore(); }
}
// held weapon poses for the player (local ped space)
export function heldPose(kind, fl) {
  if (kind === 'rocket') return { L: [14, -3.2], R: [8, 3.2], lean: 0, held: g => {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-8, -3.8, 32, 7.6, 3); g.fill();
    g.fillStyle = '#4b5a3a'; g.beginPath(); g.roundRect(-9, -4.2, 32, 7.6, 3); g.fill(); g.fillStyle = '#2e3826'; g.fillRect(-9, -4.2, 4, 7.6);
    g.fillStyle = '#c23a2e'; g.beginPath(); g.moveTo(23, -2.6); g.quadraticCurveTo(29, -.4, 23, 1.8); g.closePath(); g.fill();
    g.fillStyle = '#16171a'; g.fillRect(6, 3.2, 3, 4);
    if (fl > 0) { g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(-14, 0, 0, -14, 0, 18); r.addColorStop(0, 'rgba(255,220,140,.9)'); r.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = r; g.beginPath(); g.arc(-14, 0, 18, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
  } };
  if (kind === 'bomb') return { R: [10 + (fl > 0 ? 6 : 0), 4], held: g => { if (!(fl > 0)) { g.fillStyle = '#1d2026'; g.beginPath(); g.arc(12, 3.6, 4.4, 0, TAU); g.fill(); g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(12, 3.6, 1.2, 0, TAU); g.fill(); g.strokeStyle = '#d9b24a'; g.lineWidth = 1; g.beginPath(); g.moveTo(12, -.6); g.lineTo(14, -2); g.stroke(); } } };
  return null;
}
