// GPS-style map layer + street routing for Ragdoll City.
import { nodes, edges, dijkstra } from './traffic.js';
export const X2 = 3000, WX = 5400, WS = 3000, SC = .3;
const SV = ['Maple St', 'Oak Ave', 'Cedar Blvd'], SH = ['First St', 'Second St', 'Third St'], MV = ['Palm Ave', 'Coral Way', 'Sunset Blvd', 'Flamingo Dr', 'Ocean Dr'], MH = ['Ocean Walk', 'Collins Ave', 'Lincoln Rd', 'Bay Rd', 'Marina Rd', 'Boardwalk'];
export function edgeName(e) { const A = nodes[e.a], B = nodes[e.b]; if (e.bridge) return 'Beach Bridge'; if (A.c === 'o') return A.x === B.x ? (SV[A.k - 1] || 'Ring Rd') : (SH[A.j - 1] || 'Ring Rd'); return A.x === B.x ? MV[A.k] : MH[A.j]; }
export function streetAt(x, y) { let best = null, bd = 1e9; for (const e of edges) { const q = proj(nodes[e.a], nodes[e.b], x, y); if (q.d < bd) { bd = q.d; best = e; } } return best ? { name: edgeName(best), d: bd } : null; }
function proj(A, B, x, y) { const dx = B.x - A.x, dy = B.y - A.y, l2 = dx * dx + dy * dy || 1; let t = ((x - A.x) * dx + (y - A.y) * dy) / l2; t = Math.max(0, Math.min(1, t)); const px = A.x + dx * t, py = A.y + dy * t; return { x: px, y: py, t, d: Math.hypot(x - px, y - py) }; }
function snap(x, y) { let best = null; for (const e of edges) { const q = proj(nodes[e.a], nodes[e.b], x, y); if (!best || q.d < best.d) best = { ...q, e }; } return best; }
export function route(px, py, tx, ty, gateClosed) {
  const s = snap(px, py), t = snap(tx, ty); let best = null;
  const ok = e => !(e.bridge && gateClosed);
  if (!ok(s.e) || !ok(t.e)) return null;
  if (s.e === t.e) { return { pts: [{ x: px, y: py }, { x: s.x, y: s.y, e: s.e }, { x: t.x, y: t.y, e: t.e }, { x: tx, y: ty }] }; }
  for (const a of [s.e.a, s.e.b]) for (const b of [t.e.a, t.e.b]) {
    const path = dijkstra(a, b, { gateClosed }); if (!path) continue; let L = Math.hypot(s.x - nodes[a].x, s.y - nodes[a].y) + Math.hypot(t.x - nodes[b].x, t.y - nodes[b].y);
    for (let i = 0; i + 1 < path.length; i++) L += Math.hypot(nodes[path[i]].x - nodes[path[i + 1]].x, nodes[path[i]].y - nodes[path[i + 1]].y);
    if (!best || L < best.L) best = { L, a, b, path };
  }
  if (!best) return null;
  const pts = [{ x: px, y: py }, { x: s.x, y: s.y, e: s.e }];
  best.path.forEach((n, i) => pts.push({ x: nodes[n].x, y: nodes[n].y, e: best.path[i + 1] != null ? edges.find(E => (E.a === n && E.b === best.path[i + 1]) || (E.b === n && E.a === best.path[i + 1])) : t.e }));
  pts.push({ x: t.x, y: t.y, e: t.e }, { x: tx, y: ty });
  // drop duplicate consecutive points
  const out = []; for (const p of pts) { const l = out[out.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 1) out.push(p); }
  return { pts: out };
}
// next maneuver from the player's current position along a route
export function nextTurn(r, px, py) {
  if (!r) return null; const pts = r.pts; let total = 0, nearI = 0, nd = 1e9;
  for (let i = 1; i < pts.length; i++) { const q = proj(pts[i - 1], pts[i], px, py); if (q.d < nd) { nd = q.d; nearI = i; } }
  const rem = []; let dist = 0; { const q = proj(pts[nearI - 1], pts[nearI], px, py); dist = Math.hypot(pts[nearI].x - q.x, pts[nearI].y - q.y); }
  for (let i = nearI; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1], v1 = [b.x - a.x, b.y - a.y], v2 = [c.x - b.x, c.y - b.y], cr = v1[0] * v2[1] - v1[1] * v2[0], dt = v1[0] * v2[0] + v1[1] * v2[1];
    if (Math.abs(cr) > 1 && cr !== 0 && Math.abs(cr) > Math.abs(dt) * .3) { return { dist, dir: cr > 0 ? 'right' : 'left', name: pts[i + 1].e ? edgeName(pts[i + 1].e) : '', left: remaining(pts, nearI, px, py) }; }
    dist += Math.hypot(c.x - b.x, c.y - b.y);
  }
  return { dist: remaining(pts, nearI, px, py), dir: 'arrive', name: '', left: remaining(pts, nearI, px, py) };
}
function remaining(pts, nearI, px, py) { let d = Math.hypot(pts[nearI].x - px, pts[nearI].y - py); for (let i = nearI; i < pts.length - 1; i++) d += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y); return d; }
export const meters = px => px * .32;
export function fmtDist(px) { const m = Math.round(meters(px) / 10) * 10; return m >= 1000 ? (m / 1000).toFixed(1) + ' km' : Math.max(10, m) + ' m'; }

const CAT = b => b.own ? ['#33e08a', 'home'] : b.mod ? ['#ff9f1a', 'mod'] : b.k === 'toolshop' ? ['#ff4fc8', 'tool'] : b.k === 'bank' ? ['#ffd23f', 'bank'] : b.k === 'house' ? ['#2a6f68', 'house'] : /^GAS/.test(b.name) ? ['#ff5a5a', 'gas'] : /CLUB/.test(b.name) ? ['#ff4fd8', 'club'] : /PIZZA|TACO|BURGER|DELI|SUSHI|TAQUERIA|CAFE/.test(b.name) ? ['#ff9a4a', 'food'] : /DEALER/.test(b.name) ? ['#4dabf7', 'car'] : /MALL|ARENA|STADIUM/.test(b.name) ? ['#7cffb0', 'event'] : ['#7a6bd6', 'shop'];
export { CAT };
let cache = null, sig = '';
export function staticMap(bl, WALLS) {
  const s2 = bl.map(b => b.name + (b.own ? 1 : 0)).join('|') + WALLS.some(w => w.gate);
  if (cache && sig === s2) return cache; sig = s2;
  const c = cache && cache.width ? cache : document.createElement('canvas'); c.width = WX * SC; c.height = WS * SC; const g = c.getContext('2d'); g.setTransform(SC, 0, 0, SC, 0, 0); g.clearRect(0, 0, WX, WS);
  g.fillStyle = '#10161f'; g.fillRect(0, 0, WX, WS);
  g.fillStyle = '#18202b'; g.fillRect(0, 0, 2400, 2400); g.fillStyle = '#1b222e'; g.fillRect(X2, 0, WX - X2, WS); g.fillStyle = '#2a2d2e'; g.fillRect(2400, 0, 600, WS);
  g.fillStyle = '#0f4c75'; g.fillRect(2640, 0, 120, WS); g.fillStyle = '#17608f'; g.fillRect(2650, 0, 8, WS);
  g.fillStyle = '#3e3a2c'; g.fillRect(X2, 2830, WX - X2, 100); g.fillStyle = '#0d4468'; g.fillRect(X2, 2932, WX - X2, 68); g.fillStyle = '#12597f'; for (let y = 2945; y < 3000; y += 16) g.fillRect(X2, y, WX - X2, 3);
  g.fillStyle = '#2a2217'; g.fillRect(0, 2370, 2640, 30);
  // blocks
  g.fillStyle = '#212b39'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.roundRect(i * 600 + 80, j * 600 + 80, 440, 440, 24); g.fill(); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { g.beginPath(); g.roundRect(X2 + i * 600 + 80, j * 600 + 80, 440, 440, 24); g.fill(); }
  // roads
  g.lineCap = 'butt';
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; g.strokeStyle = e.bridge ? '#6b5a22' : '#0a0e14'; g.lineWidth = e.bridge ? 130 : 150; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); }
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; g.strokeStyle = e.bridge ? '#8c7a3a' : '#3a4659'; g.lineWidth = e.bridge ? 100 : 124; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); }
  g.setLineDash([46, 40]); g.strokeStyle = '#7886a0'; g.lineWidth = 5; for (const e of edges) { const A = nodes[e.a], B = nodes[e.b]; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); } g.setLineDash([]);
  // buildings
  for (const b of bl) { const [col, cat] = CAT(b); g.fillStyle = cat === 'house' ? '#2a6f68' : col; g.globalAlpha = cat === 'house' ? .8 : .9; g.beginPath(); g.roundRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16, 14); g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = WALLS.some(w => w.gate) ? '#ff3d3d' : '#8c7a3a'; if (WALLS.some(w => w.gate)) g.fillRect(2690, 1100, 20, 200);
  return (cache = c);
}
export function drawStatic(g, bl, WALLS) { g.imageSmoothingEnabled = true; g.drawImage(staticMap(bl, WALLS), 0, 0, WX, WS); }
export function drawRoute(g, r, s, now) {
  if (!r) return; const pts = r.pts; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const path = () => { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); };
  g.strokeStyle = 'rgba(8,20,40,.9)'; g.lineWidth = 11 / s; path(); g.stroke();
  g.strokeStyle = '#27c4ff'; g.lineWidth = 7 / s; path(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2 / s; g.setLineDash([10 / s, 16 / s]); g.lineDashOffset = -now / 30 / s; path(); g.stroke(); g.setLineDash([]);
  g.restore();
}
