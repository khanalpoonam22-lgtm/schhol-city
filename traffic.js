// Road graph, traffic, police cars and SWAT vans for Ragdoll City.
import * as gfx from './gta-graphics.js';
import { drawPolice } from './vehicles-gfx.js';
export const X2 = 3000;
export const nodes = [], adj = [], keyMap = new Map();
const addNode = (c, k, j, x, y, tr) => { const i = nodes.length; nodes.push({ x, y, c, k, j, tr, i }); adj.push([]); keyMap.set(c + k + '_' + j, i); };
for (let k = 0; k <= 4; k++) for (let j = 0; j <= 4; j++) addNode('o', k, j, k * 600, j * 600, k >= 1 && j >= 1 && j <= 3);
for (let k = 0; k <= 4; k++) for (let j = 0; j <= 5; j++) addNode('b', k, j, X2 + k * 600, j * 600, k <= 3 && j >= 1 && j <= 4);
export const edges = [];
const link = (a, b, bridge) => { const A = nodes[a], B = nodes[b], len = Math.hypot(A.x - B.x, A.y - B.y); const e = { a, b, len, bridge: !!bridge, tr: A.tr && B.tr }; edges.push(e); adj[a].push({ to: b, len, e }); adj[b].push({ to: a, len, e }); };
for (const c of ['o', 'b']) { const K = 4, J = c === 'o' ? 4 : 5; for (let k = 0; k <= K; k++) for (let j = 0; j <= J; j++) { if (k < K) link(keyMap.get(c + k + '_' + j), keyMap.get(c + (k + 1) + '_' + j)); if (j < J) link(keyMap.get(c + k + '_' + j), keyMap.get(c + k + '_' + (j + 1))); } }
link(keyMap.get('o4_2'), keyMap.get('b0_2'), true);
export function nearestNode(x, y, o = {}) { let b = -1, bd = 1e9; for (const n of nodes) { if (o.tr && !n.tr) continue; const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; b = n.i; } } return b; }
export function dijkstra(from, to, o = {}) {
  const dist = new Array(nodes.length).fill(1e9), prev = new Array(nodes.length).fill(-1), done = new Array(nodes.length).fill(false); dist[from] = 0;
  for (; ;) { let u = -1, m = 1e9; for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < m) { m = dist[i]; u = i; } if (u < 0 || u === to) break; done[u] = true;
    for (const q of adj[u]) { if (q.e.bridge && o.gateClosed) continue; if (o.tr && !q.e.tr && !q.e.bridge) continue; const d = dist[u] + q.len; if (d < dist[q.to]) { dist[q.to] = d; prev[q.to] = u; } } }
  if (dist[to] >= 1e9) return null; const path = []; for (let u = to; u >= 0; u = prev[u]) path.push(u); return path.reverse();
}
const lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a);
const angd = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }; const TAU = Math.PI * 2;
const COLS = ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#ecf0f1', '#2c3e50', '#16a085', '#d35400'];

export function createTraffic(h) {
  const cars = [], LANE = 26;
  const seg = c => { const A = nodes[c.path[c.i]], B = nodes[c.path[c.i + 1]]; if (!B) return null; const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1; return { A, B, ux: dx / d, uy: dy / d, len: d, nx: -dy / d, ny: dx / d }; };
  function wander(c) { const cur = c.path[c.path.length - 1], prev = c.path.length > 1 ? c.path[c.path.length - 2] : -1; const opts = adj[cur].filter(q => q.to !== prev && nodes[q.to].tr && (!q.e.bridge || h.gateOpen())); const q = opts.length ? opts[Math.random() * opts.length | 0] : adj[cur][0]; c.path = [cur, q.to]; c.i = 0; }
  function spawnAt(type, near) {
    for (let tries = 0; tries < 40; tries++) {
      const e = edges[Math.random() * edges.length | 0]; if (!e.tr || e.bridge) continue; const A = nodes[e.a], B = nodes[e.b], t = Math.random(), x = lerp(A.x, B.x, t), y = lerp(A.y, B.y, t), d = Math.hypot(x - h.P.x, y - h.P.y);
      if (d < (near ? 520 : 800) || d > 1350) continue; const fwd = Math.random() < .5, a0 = fwd ? e.a : e.b, a1 = fwd ? e.b : e.a;
      const c = { x, y, a: 0, sp: 3, type, path: [a0, a1], i: 0, hp: type === 'swat' ? 160 : type === 'police' ? 80 : 50, mhp: 1, c: type === 'civ' ? COLS[Math.random() * COLS.length | 0] : '#fff', kind: Math.random() * 4 | 0, w: type === 'swat' ? 84 : 70, mode: type === 'civ' ? 'drive' : 'chase', stuck: 0, deployed: 0, honk: 0, shoot: rnd(0, 2), replan: 0, ghost: 0, lane: 1 };
      c.mhp = c.hp; const s = seg(c); c.a = Math.atan2(s.uy, s.ux); c.x += s.nx * LANE; c.y += s.ny * LANE;
      if (cars.some(o => Math.hypot(o.x - c.x, o.y - c.y) < 90)) continue; cars.push(c); return c;
    } return null;
  }
  function blocked(c) {
    const ca = Math.cos(c.a), sa = Math.sin(c.a), pts = [[c.w / 2 + 14], [c.w / 2 + 38]]; let worst = 0;
    for (const [d] of pts) { const px = c.x + ca * d, py = c.y + sa * d;
      for (const o of cars) if (o !== c && !o.ghost && Math.hypot(o.x - px, o.y - py) < 36) worst = Math.max(worst, d < 50 ? 2 : 1);
      if (h.V && Math.hypot(h.V.x - px, h.V.y - py) < 36) worst = Math.max(worst, d < 50 ? 2 : 1);
      for (const p of h.props) if (p.t === 'car' || p.t === 'wreck') if (px > p.x - 8 && px < p.x + p.w + 8 && py > p.y - 8 && py < p.y + p.h + 8) worst = Math.max(worst, d < 50 ? 2 : 1);
      if (c.type === 'civ') { for (const n of h.npcs) if (!n.dead && Math.hypot(n.x - px, n.y - py) < 24) worst = Math.max(worst, 2); if (!h.V && Math.hypot(h.P.x - px, h.P.y - py) < 26) worst = Math.max(worst, 2); } }
    return worst;
  }
  function deploy(c) {
    c.deployed = 1; c.mode = 'idle'; const n = c.type === 'swat' ? 4 : 2, ca = Math.cos(c.a), sa = Math.sin(c.a);
    for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, x = c.x - sa * side * 28 + ca * (i - 1) * 8, y = c.y + ca * side * 28 + sa * (i - 1) * 8; const o = { x, y, hp: c.type === 'swat' ? 14 : 5, cd: 40 + i * 12, cop: 1, a: 0, fear: 0, kx: h.P.x, ky: h.P.y, bq: 0, bt: 0 }; if (c.type === 'swat') o.swat = 1; h.cops.push(o); }
    h.toast(c.type === 'swat' ? 'SWAT team deployed!' : 'Cops are out of the car!');
  }
  function update(ds, k) {
    const P = h.P, V = h.V, heat = h.heat, nearOld = P.x < 2700;
    // population
    const near = cars.filter(c => c.type === 'civ' && Math.hypot(c.x - P.x, c.y - P.y) < 1400).length, target = api.civ ? (nearOld ? 9 : 5) : 0;
    h.spawnT = (h.spawnT || 0) - ds;
    if (h.spawnT <= 0 && near < target) { h.spawnT = .7; spawnAt('civ'); }
    const pol = cars.filter(c => c.type === 'police' && c.mode !== 'patrol'), swt = cars.filter(c => c.type === 'swat' && c.mode !== 'patrol');
    const wantP = heat >= 2 ? Math.min(3, Math.floor(heat) - 1 + (heat >= 4 ? 1 : 0)) : 0, wantS = heat >= 5 ? (heat >= 5.5 ? 2 : 1) : 0;
    h.copT = (h.copT || 0) - ds;
    if (h.copT <= 0) { if (pol.filter(c => !c.deployed).length < wantP && pol.length < wantP + 1) { spawnAt('police'); h.copT = 3.5; } else if (swt.filter(c => !c.deployed).length < wantS && swt.length < wantS + 1) { spawnAt('swat'); h.copT = 6; } }
    if (heat < 1) for (const c of cars) if ((c.type === 'police' || c.type === 'swat') && c.mode !== 'patrol' && c.mode !== 'wrecked') { c.mode = c.deployed ? 'idle' : 'patrol'; c.siren = false; if (!c.deployed && c.path.length < 2) wander(c); }
    for (const c of cars) {
      if (c.mode === 'wrecked') continue;
      const dP = Math.hypot(P.x - c.x, P.y - c.y);
      if (c.type === 'civ' && !api.civ && !c.stolenOwner || dP > 1900 && c.type === 'civ' || dP > 2600) { c.dead = 1; continue; }
      if (dP > 1700 && c.mode === 'patrol') { c.dead = 1; continue; }
      const ca = Math.cos(c.a), sa = Math.sin(c.a); c.ghost = Math.max(0, c.ghost - ds); c.honk -= ds;
      let tx, ty, cruise = c.type === 'civ' ? 3.7 + (c.kind * .25) : 4.2;
      const chasing = (c.type === 'police' || c.type === 'swat') && c.mode === 'chase';
      if (c.mode === 'idle') { c.sp *= Math.pow(.9, k); c.x += ca * c.sp * k; c.y += sa * c.sp * k; continue; }
      if (chasing) {
        cruise = c.type === 'swat' ? 7.3 : 8.6 + Math.min(1.5, (heat - 2) * .5);
        if (dP < 230 && h.los(c, P) && !V) { c.sp *= Math.pow(.88, k); if (c.sp < 1) { deploy(c); continue; } }
        if (dP < 150 && h.los(c, P) && V && Math.abs(V.sp) < 2.5) { c.sp *= Math.pow(.88, k); if (c.sp < 1) { deploy(c); continue; } }
        c.replan -= ds; if (c.replan <= 0 || c.i >= c.path.length - 1) { c.replan = 1.4; const from = nearestNode(c.x, c.y, { tr: true }), to = nearestNode(P.x, P.y, { tr: true }); const same = c.path[c.path.length - 1] === to && c.i < c.path.length - 1; if (!same) { const r = dijkstra(from, to, { tr: true, gateClosed: !h.gateOpen() }); if (r && r.length > 1) { c.path = r; c.i = 0; } else if (r && r.length === 1) { c.path = [r[0], r[0]]; c.i = 0; } } }
        if (c.type !== 'civ' && dP < 140 && h.los(c, P)) { tx = P.x; ty = P.y; }
        if (heat >= 4 && c.shoot < 0 && dP < 340 && h.los(c, P) && !h.P.dead) { c.shoot = c.type === 'swat' ? .8 : 1.3; const a = Math.atan2(P.y - c.y, P.x - c.x) + rnd(-.12, .12); h.bul.push({ x: c.x, y: c.y, vx: Math.cos(a) * 9.5, vy: Math.sin(a) * 9.5, life: 55, d: c.type === 'swat' ? 6 : 5, own: 0 }); }
        c.shoot -= ds;
      }
      if (tx == null) {
        let s = seg(c); if (!s || c.i >= c.path.length - 1) { if (chasing) { c.path = [c.path[c.path.length - 1], c.path[c.path.length - 1]]; c.i = 0; } else wander(c); s = seg(c); if (!s || s.len < 1) { c.sp *= .9; continue; } }
        const px = c.x - s.A.x - s.nx * LANE, py = c.y - s.A.y - s.ny * LANE, t = px * s.ux + py * s.uy, look = 80 + c.sp * 6;
        if (t > s.len - 14) { c.i++; if (c.i >= c.path.length - 1 && !chasing) wander(c); continue; }
        const ns = c.i + 2 < c.path.length ? (() => { const cc = { path: c.path, i: c.i + 1 }; return seg(cc); })() : null;
        const tt = t + look;
        if (tt <= s.len || !ns) { const q = Math.min(tt, s.len + 30); tx = s.A.x + s.ux * q + s.nx * LANE; ty = s.A.y + s.uy * q + s.ny * LANE; }
        else { const r = tt - s.len; tx = ns.A.x + ns.ux * r + ns.nx * LANE; ty = ns.A.y + ns.uy * r + ns.ny * LANE; }
      }
      const want = Math.atan2(ty - c.y, tx - c.x), da = angd(c.a, want); let sp = cruise;
      if (Math.abs(da) > .5) sp = Math.min(sp, 2.6);
      const bk = c.ghost > 0 ? 0 : blocked(c);
      if (bk === 2) { sp = 0; c.stuck += ds; if (c.type === 'civ' && c.honk <= 0) c.honk = 2; if (c.stuck > 2.6) c.ghost = 1.8; } else { if (bk === 1) sp = Math.min(sp, 1.6); c.stuck = Math.max(0, c.stuck - ds * 2); }
      c.sp += (sp - c.sp) * Math.min(1, (sp < c.sp ? .12 : .045) * k);
      c.a += Math.max(-.07 * k, Math.min(.07 * k, da * .12 * k)) * (c.sp > .3 ? 1 : 0);
      c.x += Math.cos(c.a) * c.sp * k; c.y += Math.sin(c.a) * c.sp * k;
      if (!c.ghost) h.collideCar(c);
      // player contact
      if (V && Math.hypot(V.x - c.x, V.y - c.y) < 40) {
        const rel = Math.abs(V.sp) + c.sp; if (rel > 2.5 && !c.hitCd) { c.hitCd = .5; V.hp -= rel * (c.type === 'swat' ? 1.8 : .9); c.hp -= rel * (c.type === 'civ' ? 1.4 : .7) * (V.swat ? 1.5 : 1); h.heat += c.type === 'civ' ? .12 : .02; c.lastHit = 1; h.shake(6); const d = Math.hypot(V.x - c.x, V.y - c.y) || 1; V.x += (V.x - c.x) / d * 6; V.y += (V.y - c.y) / d * 6; V.sp *= .6; c.sp *= .5; }
      } else if (!V && !h.P.dead && Math.hypot(h.P.x - c.x, h.P.y - c.y) < 24 && c.sp > 2.4) { h.P.hp -= 9 + c.sp * 2; h.P.x += Math.cos(c.a) * 18; h.P.y += Math.sin(c.a) * 18; h.shake(7); c.sp *= .5; }
      c.hitCd = Math.max(0, (c.hitCd || 0) - ds);
      for (const n of h.npcs) if (!n.dead && c.sp > 2.2 && Math.hypot(n.x - c.x, n.y - c.y) < 24) h.hurt(n, c.sp * .8, Math.cos(c.a) * c.sp * 1.2, Math.sin(c.a) * c.sp * 1.2, 0);
      if (c.hp <= 0) { c.mode = 'wrecked'; c.dead = 1; h.props.push({ t: 'wreck', x: c.x - c.w / 2, y: c.y - 17, w: c.w, h: 34, hp: 1e9, c: c.c }); if (c.lastHit) { h.heat += .3; h.ev('car'); } h.explode(c.x, c.y, 110, 5); }
    }
    for (let i = cars.length - 1; i >= 0; i--) if (cars[i].dead) cars.splice(i, 1);
  }
  function draw(g, now, vis) {
    for (const c of cars) { if (!vis(c.x, c.y, 120)) continue; const dmg = 1 - Math.max(0, c.hp) / c.mhp;
      if (c.type === 'civ') gfx.drawCar(g, c.x, c.y, c.a, c.c, 70, 34, { kind: c.kind, dmg }); else drawPolice(g, c.x, c.y, c.a, now, { swat: c.type === 'swat', siren: c.siren !== false && c.mode !== 'patrol' && h.heat >= 1, dmg });
      if (dmg > .6 && Math.random() < .2) h.smoke(c.x + rnd(-8, 8), c.y + rnd(-8, 8), dmg); }
  }
  function nearest(x, y, r) { let b = null, bd = r; for (const c of cars) { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; b = c; } } return b; }
  function takeCar(c) { const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); return c; }
  function bulletHit(b) { for (const c of cars) if (Math.hypot(c.x - b.x, c.y - b.y) < 28) { c.hp -= b.ex ? 0 : b.d * 1.2; c.lastHit = 1; h.part(b.x, b.y, 3, '#ddd', 2); if (c.type === 'civ' && !b.ex) { c.sp = Math.max(c.sp, 5.5); } return true; } return false; }
  function blast(x, y, R, dm) { for (const c of cars) { const d = Math.hypot(c.x - x, c.y - y); if (d < R) { c.hp -= dm * 9 * (1 - d / R) + 2; c.lastHit = 1; } } }
  // civilian traffic is off by default; police and SWAT always run. Set TR.civ = true to bring civilians back.
  const api = { civ: false, cars, update, draw, nearest, takeCar, bulletHit, blast, spawnAt, deploy };
  return api;
}
