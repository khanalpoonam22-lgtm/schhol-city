// LIQUOR back room: concrete storage room with steel shelving, pallets, a floor safe and a CCTV desk.
const TAU = Math.PI * 2;
export const BACKROOM_WALLS = [{ x: 0, y: 0, w: 560, h: 104 }, { x: 14, y: 110, w: 44, h: 250 }, { x: 502, y: 110, w: 44, h: 250 }, { x: 88, y: 262, w: 86, h: 52 }, { x: 386, y: 262, w: 86, h: 52 }];
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function bottles(g, x, y, n, cols) { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x + i * 9, y - 12, 6, 12); g.fillRect(x + 2 + i * 9, y - 17, 2, 5); } }
function crate(g, x, y, w, h, col) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = col; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 2, w - 4, 3); }
function pallet(g, x, y, w, h, boxes) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 3, y + 4, w, h); g.fillStyle = '#9a7a4a'; g.fillRect(x, y, w, h); g.fillStyle = '#6d5530'; for (let i = 0; i < 5; i++) g.fillRect(x + 2 + i * (w - 6) / 4, y, 3, h);
  for (let i = 0; i < boxes; i++) { const cx = x + 4 + (i % 2) * (w / 2 - 2), cy = y + 4 + Math.floor(i / 2) * (h / 2 - 2); crate(g, cx, cy, w / 2 - 6, h / 2 - 6, ['#b88a50', '#a87c46', '#c29a60'][i % 3]); g.fillStyle = '#b3202a'; g.fillRect(cx + 3, cy + 3, 10, 5); }
  g.strokeStyle = 'rgba(220,230,255,.35)'; g.lineWidth = 1; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
}
function shelfUnit(g, x, y, w, h, vert, seed) {
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 3, y + 3, w, h); g.fillStyle = '#4b5663'; g.fillRect(x, y, w, h); g.strokeStyle = '#8795a6'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  const cols = ['#2e7d32', '#8d1c2b', '#c98a2a', '#2b6fd6', '#d9c27a', '#6a2fa0'];
  if (vert) { for (let j = 0; j < 4; j++) { const yy = y + 6 + j * (h - 12) / 4; g.fillStyle = '#6c7a89'; g.fillRect(x + 2, yy + (h - 12) / 4 - 3, w - 4, 3); for (let i = 0; i < 2; i++) { g.fillStyle = cols[(seed + j + i) % 6]; g.fillRect(x + 5 + i * 17, yy + 4, 14, (h - 12) / 4 - 10); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 7 + i * 17, yy + 6, 3, (h - 12) / 4 - 14); } } }
  else { for (let j = 0; j < 2; j++) { const yy = y + 8 + j * 40; g.fillStyle = '#6c7a89'; g.fillRect(x + 2, yy + 32, w - 4, 4); bottles(g, x + 6, yy + 31, Math.floor((w - 12) / 9), [cols[(seed + j) % 6], cols[(seed + j + 2) % 6], cols[(seed + j + 4) % 6]]); } }
}
export function drawBackroom(g, o) {
  const { RW, RH, t, cashTaken, keyTaken } = o;
  // concrete floor with joints, stains and wear
  g.fillStyle = '#4a4744'; g.fillRect(0, 0, RW, RH); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (let x = 0; x < RW; x += 70) { g.beginPath(); g.moveTo(x, 100); g.lineTo(x, RH); g.stroke(); } for (let y = 100; y < RH; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(RW, y); g.stroke(); }
  for (let i = 0; i < 40; i++) { const v = Math.sin(i * 91.7) * 43758.5, r1 = v - Math.floor(v), v2 = Math.sin(i * 12.9) * 4375.5, r2 = v2 - Math.floor(v2); g.fillStyle = `rgba(${r1 > .5 ? '0,0,0' : '255,255,255'},.05)`; g.beginPath(); g.ellipse(20 + r1 * (RW - 40), 120 + r2 * (RH - 140), 8 + r2 * 22, 5 + r1 * 14, r1 * 3, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(40,25,10,.35)'; g.beginPath(); g.ellipse(300, 330, 26, 12, .3, 0, TAU); g.fill();
  // brick back wall
  g.save(); g.beginPath(); g.rect(0, 0, RW, 100); g.clip(); g.fillStyle = '#5a3a30'; g.fillRect(0, 0, RW, 100); for (let r = 0; r < 8; r++) for (let c = -1; c < 17; c++) { g.fillStyle = (r + c) % 3 ? '#6b4437' : '#5f3b30'; g.fillRect(c * 36 + (r % 2) * 18, r * 12, 34, 10); } g.restore();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 88, RW, 12); g.fillStyle = '#d6b86d'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText('LIQUOR · PRIVATE STORAGE', RW / 2, 22);
  // CCTV desk against back wall
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(172, 48, 190, 44); g.fillStyle = '#6b402b'; g.fillRect(168, 44, 190, 44); g.fillStyle = '#85543a'; g.fillRect(168, 44, 190, 5);
  for (let i = 0; i < 3; i++) { const mx = 182 + i * 56; g.fillStyle = '#10141a'; g.fillRect(mx, 50, 48, 30); g.fillStyle = '#0c2a1c'; g.fillRect(mx + 3, 53, 42, 24); g.fillStyle = 'rgba(80,255,150,.5)'; for (let k = 0; k < 4; k++) g.fillRect(mx + 5 + ((t * 20 + k * 11 + i * 7) % 36), 56 + k * 5, 4, 2); g.fillStyle = Math.floor(t * 2) % 2 ? '#f33' : '#600'; g.fillRect(mx + 40, 54, 3, 3); }
  g.fillStyle = '#333'; g.fillRect(325, 74, 24, 8); // keyboard
  // key hook board (decor) + calendar
  g.fillStyle = '#3a2a1a'; g.fillRect(380, 30, 90, 46); g.strokeStyle = '#b88c57'; g.lineWidth = 2; g.strokeRect(380, 30, 90, 46); for (let i = 0; i < 5; i++) { g.fillStyle = '#c0c4cc'; g.beginPath(); g.arc(392 + i * 16, 44, 2, 0, TAU); g.fill(); if (i !== 2) { g.fillStyle = ['#c98a2a', '#aaa', '#8a8', '#a88'][i % 4]; g.fillRect(390 + i * 16, 46, 4, 10); } }
  g.fillStyle = '#e8e0cf'; g.fillRect(90, 36, 34, 44); g.fillStyle = '#b3202a'; g.fillRect(90, 36, 34, 9);
  // shelving: left and right columns + back-wall bottle shelves
  for (let i = 0; i < 3; i++) { shelfUnit(g, 14, 112 + i * 84, 44, 78, true, i); shelfUnit(g, 502, 112 + i * 84, 44, 78, true, i + 3); }
  shelfUnit(g, 70, 70, 96, 30, false, 1); shelfUnit(g, 372, 84, 120, 16, false, 4);
  // kegs
  for (const [kx, ky] of [[70, 150], [96, 150], [458, 150], [484, 150]]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(kx + 2, ky + 3, 11, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#9aa3ad'; g.beginPath(); g.arc(kx, ky, 11, 0, TAU); g.fill(); g.strokeStyle = '#5c6670'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#6c7680'; g.beginPath(); g.arc(kx, ky, 5, 0, TAU); g.fill(); }
  // pallets
  pallet(g, 88, 262, 86, 52, 4); pallet(g, 386, 262, 86, 52, 4); crate(g, 92, 250, 24, 12, '#c29a60');
  // floor safe (cash)
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(168, 170, 46, 46); g.fillStyle = '#3b4048'; g.fillRect(164, 166, 46, 46); g.strokeStyle = '#9aa3ad'; g.lineWidth = 2; g.strokeRect(166, 168, 42, 42);
  if (!cashTaken) { g.fillStyle = '#2e7d32'; g.fillRect(172, 174, 30, 30); g.fillStyle = '#7CFF8A'; g.fillRect(172, 174, 30, 6); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.fillText('$5,000', 187, 194); g.fillStyle = 'rgba(124,255,138,' + (.25 + .15 * Math.sin(t * 4)) + ')'; g.beginPath(); g.arc(187, 189, 34, 0, TAU); g.fill(); } else { g.fillStyle = '#15171b'; g.fillRect(172, 174, 30, 30); }
  g.fillStyle = '#c0c4cc'; g.beginPath(); g.arc(205, 189, 3, 0, TAU); g.fill();
  // key table (ferrari key)
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(368, 195, 30, 22, 0, 0, TAU); g.fill(); g.fillStyle = '#6b402b'; g.beginPath(); g.ellipse(365, 190, 28, 20, 0, 0, TAU); g.fill(); g.fillStyle = '#85543a'; g.beginPath(); g.ellipse(365, 188, 24, 16, 0, 0, TAU); g.fill();
  if (!keyTaken) { g.fillStyle = '#e3bd38'; g.beginPath(); g.arc(355, 188, 8, 0, TAU); g.fill(); g.fillRect(360, 185, 24, 5); g.fillStyle = '#b3202a'; g.fillRect(372, 190, 4, 6); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.fillText('FERRARI KEY', 366, 222); g.fillStyle = 'rgba(255,215,60,' + (.2 + .15 * Math.sin(t * 4)) + ')'; g.beginPath(); g.arc(366, 188, 32, 0, TAU); g.fill(); }
  // desk lamp on key table
  g.fillStyle = '#222'; g.beginPath(); g.arc(380, 178, 4, 0, TAU); g.fill();
  // exit mat + door
  g.fillStyle = '#1f6b3a'; g.fillRect(250, RH - 8, 60, 8); g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.fillText('EXIT', 280, RH - 1);
  // hazard tape line along the walkway
  g.strokeStyle = 'rgba(230,200,40,.35)'; g.setLineDash([8, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(216, 110); g.lineTo(216, RH); g.moveTo(344, 110); g.lineTo(344, RH); g.stroke(); g.setLineDash([]);
  // lighting: dark vignette with two flickering overhead tubes
  const fl = .85 + .15 * Math.sin(t * 17) * Math.sin(t * 3.1);
  g.save(); g.globalCompositeOperation = 'multiply'; const vg = g.createRadialGradient(RW / 2, RH / 2 - 20, 60, RW / 2, RH / 2, 360); vg.addColorStop(0, 'rgba(255,245,220,1)'); vg.addColorStop(1, 'rgba(70,70,95,1)'); g.fillStyle = vg; g.fillRect(0, 0, RW, RH); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (const lx of [190, 370]) { const lg = g.createRadialGradient(lx, 150, 5, lx, 150, 170); lg.addColorStop(0, `rgba(255,240,200,${.28 * fl})`); lg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = lg; g.fillRect(0, 0, RW, RH); g.fillStyle = `rgba(255,250,230,${.9 * fl})`; g.fillRect(lx - 30, 118, 60, 4); } g.restore();
  g.strokeStyle = '#2a2420'; g.lineWidth = 8; g.strokeRect(0, 0, RW, RH);
}
