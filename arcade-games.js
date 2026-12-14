// Ragdoll City arcade: three real-time games shown in a full-screen cabinet overlay.
// Paid cabinets (clubs) cost money to start and pay out cash by score. Free cabinets (Beach Ville houses) never pay.
export const ARCADE_GAMES = [
  { id: 'snake', name: 'NEON SNAKE', icon: '🐍', desc: 'Eat the glowing orbs, never touch yourself. Arrows / WASD.', pay: s => Math.min(40, s * 2) },
  { id: 'blaster', name: 'ZOMBIE BLASTER', icon: '🧟', desc: 'WASD to move, mouse to aim, click to shoot. Survive the horde.', pay: s => Math.min(40, Math.floor(s * 1.5)) },
  { id: 'turbo', name: 'TURBO RUN', icon: '🏎', desc: 'Dodge traffic and grab coins. A / D or arrows to steer.', pay: s => Math.min(40, Math.floor(s / 40)) }
];
const W = 640, H = 480;
const TAU = Math.PI * 2;
let ui = null;

function hiLoad() { try { return JSON.parse(localStorage.getItem('ragdoll-arcade-hi') || '{}') || {}; } catch (e) { return {}; } }
function hiSave(id, s) { try { const h = hiLoad(); if (!(h[id] >= s)) { h[id] = s; localStorage.setItem('ragdoll-arcade-hi', JSON.stringify(h)); return true; } } catch (e) { } return false; }
export function arcadeBest(id) { return hiLoad()[id] | 0; }

function injectStyle() {
  if (document.getElementById('arc-style')) return;
  const s = document.createElement('style'); s.id = 'arc-style';
  s.textContent = `#arc{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#2a0b4d 0,#0a0414 70%);font-family:Rajdhani,Arial,sans-serif;color:#fff}
#arc .cab{position:relative;padding:14px 14px 10px;border-radius:22px 22px 10px 10px;background:linear-gradient(#2b1a55,#120a29);box-shadow:0 0 0 3px #ff4fd8,0 0 40px #ff4fd899,0 0 90px #5b2bff66;max-width:96vw}
#arc .ttl{font:900 22px/1 'Bebas Neue',Impact,sans-serif;letter-spacing:4px;text-align:center;margin:2px 0 8px;color:#ffe45e;text-shadow:0 0 12px #ff9a00}
#arc canvas{display:block;width:min(92vw,calc((100vh - 120px)*1.3333),880px);aspect-ratio:4/3;background:#000;border-radius:8px;box-shadow:inset 0 0 30px #000;cursor:crosshair}
#arc .crt{position:absolute;left:14px;right:14px;top:44px;bottom:42px;border-radius:8px;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);box-shadow:inset 0 0 60px rgba(0,0,0,.55)}
#arc .ft{display:flex;justify-content:space-between;gap:12px;font-size:13px;opacity:.85;margin-top:7px;letter-spacing:.5px}`;
  document.head.appendChild(s);
}

// ------------------------------------------------------------------ games
function Snake() {
  const C = 20, GX = W / C, GY = H / C;
  let sn, dir, nd, food, tm, step, score, dead, flash = 0;
  const place = () => { for (let i = 0; i < 400; i++) { const f = { x: Math.random() * GX | 0, y: 1 + Math.random() * (GY - 1) | 0 }; if (!sn.some(s => s.x === f.x && s.y === f.y)) return f; } return { x: 1, y: 2 }; };
  return {
    init() { sn = [{ x: 10, y: 12 }, { x: 9, y: 12 }, { x: 8, y: 12 }]; dir = { x: 1, y: 0 }; nd = []; tm = 0; step = .12; score = 0; dead = false; food = place(); },
    key(k) { const m = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k]; if (m && nd.length < 3) nd.push({ x: m[0], y: m[1] }); },
    update(dt) {
      flash = Math.max(0, flash - dt); tm += dt;
      while (tm >= step && !dead) {
        tm -= step; const n = nd.shift(); if (n && !(n.x === -dir.x && n.y === -dir.y) && !(n.x === dir.x && n.y === dir.y)) dir = n;
        const h = { x: sn[0].x + dir.x, y: sn[0].y + dir.y };
        if (h.x < 0 || h.x >= GX || h.y < 1 || h.y >= GY || sn.some(s => s.x === h.x && s.y === h.y)) { dead = true; break; }
        sn.unshift(h);
        if (h.x === food.x && h.y === food.y) { score++; flash = .15; food = place(); step = Math.max(.05, .12 - score * .0022); } else sn.pop();
      }
    },
    draw(g, t) {
      g.fillStyle = '#05030d'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(120,80,255,.13)'; g.lineWidth = 1; for (let x = 0; x <= W; x += C) { g.beginPath(); g.moveTo(x, C); g.lineTo(x, H); g.stroke(); } for (let y = C; y <= H; y += C) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = '#7b4dff'; g.lineWidth = 3; g.strokeRect(1.5, C + 1.5, W - 3, H - C - 3);
      const pulse = 1 + Math.sin(t * 8) * .18; g.shadowColor = '#ff3d9a'; g.shadowBlur = 18; g.fillStyle = '#ff5fb0'; g.beginPath(); g.arc(food.x * C + C / 2, food.y * C + C / 2, 7 * pulse, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(food.x * C + C / 2 - 2, food.y * C + C / 2 - 2, 2, 0, TAU); g.fill();
      g.shadowColor = '#37ffb0'; g.shadowBlur = 14;
      sn.forEach((s, i) => { const k = 1 - i / (sn.length + 6); g.fillStyle = `hsl(${150 + i * 3},100%,${35 + 30 * k}%)`; g.beginPath(); g.roundRect(s.x * C + 1.5, s.y * C + 1.5, C - 3, C - 3, i ? 5 : 7); g.fill(); });
      g.shadowBlur = 0; const h = sn[0]; g.fillStyle = '#05030d'; g.beginPath(); g.arc(h.x * C + C / 2 + dir.y * 4 + dir.x * 3, h.y * C + C / 2 + dir.x * 4 + dir.y * 3, 2, 0, TAU); g.arc(h.x * C + C / 2 - dir.y * 4 + dir.x * 3, h.y * C + C / 2 - dir.x * 4 + dir.y * 3, 2, 0, TAU); g.fill();
      if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 1.2})`; g.fillRect(0, 0, W, H); }
      g.fillStyle = '#ffe45e'; g.font = "700 15px 'Rajdhani',Arial"; g.textAlign = 'left'; g.fillText('ORBS ' + score, 10, 15);
    },
    get score() { return score; }, get dead() { return dead; }
  };
}

function Blaster() {
  let P, zs, bs, splat, t, kills, nextZ, fire, dead, shake = 0, inv = 0;
  return {
    init() { P = { x: W / 2, y: H / 2, a: 0, hp: 5 }; zs = []; bs = []; splat = []; t = 0; kills = 0; nextZ = .6; fire = 0; dead = false; inv = 0; },
    key() { },
    update(dt, inp) {
      t += dt; fire -= dt; inv -= dt; shake = Math.max(0, shake - dt * 30);
      const dx = (inp.keys.d || inp.keys.arrowright ? 1 : 0) - (inp.keys.a || inp.keys.arrowleft ? 1 : 0), dy = (inp.keys.s || inp.keys.arrowdown ? 1 : 0) - (inp.keys.w || inp.keys.arrowup ? 1 : 0), l = Math.hypot(dx, dy) || 1;
      P.x = Math.max(18, Math.min(W - 18, P.x + dx / l * 150 * dt)); P.y = Math.max(18, Math.min(H - 18, P.y + dy / l * 150 * dt));
      P.a = Math.atan2(inp.my - P.y, inp.mx - P.x);
      if ((inp.down || inp.keys[' ']) && fire <= 0) { fire = .17; bs.push({ x: P.x + Math.cos(P.a) * 20, y: P.y + Math.sin(P.a) * 20, vx: Math.cos(P.a) * 560, vy: Math.sin(P.a) * 560, l: 1 }); shake = 2; }
      nextZ -= dt; if (nextZ <= 0) { nextZ = Math.max(.22, .85 - t * .012); const e = Math.random() * 4 | 0, p = Math.random(); const tank = t > 18 && Math.random() < .2; zs.push({ x: e === 0 ? -20 : e === 1 ? W + 20 : p * W, y: e === 2 ? -20 : e === 3 ? H + 20 : p * H, hp: tank ? 3 : 1, r: tank ? 17 : 12, sp: (tank ? 36 : 48) + Math.min(70, t * 1.1) + Math.random() * 18, tank, ph: Math.random() * 6 }); }
      for (const b of bs) { b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; }
      for (const z of zs) { const a = Math.atan2(P.y - z.y, P.x - z.x); z.a = a; z.x += Math.cos(a) * z.sp * dt; z.y += Math.sin(a) * z.sp * dt; z.ph += dt * 7; }
      for (const z of zs) for (const b of bs) if (b.l > 0 && Math.hypot(z.x - b.x, z.y - b.y) < z.r + 3) { b.l = 0; z.hp--; z.x += b.vx * .01; z.y += b.vy * .01; if (z.hp <= 0) { z.dead = 1; kills++; for (let i = 0; i < 7; i++) splat.push({ x: z.x + (Math.random() - .5) * 18, y: z.y + (Math.random() - .5) * 18, r: 1.5 + Math.random() * 3.5 }); if (splat.length > 160) splat.splice(0, 20); } }
      for (const z of zs) if (!z.dead && inv <= 0 && Math.hypot(z.x - P.x, z.y - P.y) < z.r + 11) { P.hp--; inv = .9; shake = 9; z.dead = 1; if (P.hp <= 0) dead = true; }
      bs = bs.filter(b => b.l > 0 && b.x > -10 && b.x < W + 10 && b.y > -10 && b.y < H + 10); zs = zs.filter(z => !z.dead);
    },
    draw(g, t2, inp) {
      g.save(); if (shake > 0) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
      g.fillStyle = '#1b1d24'; g.fillRect(-10, -10, W + 20, H + 20);
      g.strokeStyle = '#272a33'; g.lineWidth = 2; for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = '#d6c14a55'; for (let x = 20; x < W; x += 60) g.fillRect(x, H / 2 - 2, 30, 4);
      g.fillStyle = 'rgba(110,10,10,.7)'; for (const s of splat) { g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.fill(); }
      for (const b of bs) { g.strokeStyle = '#ffe58a'; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .02, b.y - b.vy * .02); g.stroke(); }
      for (const z of zs) {
        g.save(); g.translate(z.x, z.y); g.rotate(z.a); const sw = Math.sin(z.ph) * 4;
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 3, z.r + 2, z.r, 0, 0, TAU); g.fill();
        g.fillStyle = z.tank ? '#4d7a3a' : '#6aa84f'; g.beginPath(); g.ellipse(0, 0, z.r * .8, z.r, 0, 0, TAU); g.fill();
        g.fillStyle = '#5b9143'; g.fillRect(2, -z.r + sw * .3, z.r + 4, 4); g.fillRect(2, z.r - 5 - sw * .3, z.r + 4, 4);
        g.fillStyle = z.tank ? '#8bd06c' : '#9bd77a'; g.beginPath(); g.arc(z.r * .1, 0, z.r * .55, 0, TAU); g.fill();
        g.fillStyle = '#c0392b'; g.beginPath(); g.arc(z.r * .38, -3, 1.8, 0, TAU); g.arc(z.r * .38, 3, 1.8, 0, TAU); g.fill();
        g.restore();
      }
      if (inv > 0 && Math.floor(inv * 12) % 2) g.globalAlpha = .4;
      g.save(); g.translate(P.x, P.y); g.rotate(P.a); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 3, 13, 11, 0, 0, TAU); g.fill();
      g.fillStyle = '#2b6fd6'; g.beginPath(); g.ellipse(0, 0, 8, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(1, 0, 6.5, 0, TAU); g.fill(); g.fillStyle = '#3b2a1a'; g.beginPath(); g.arc(-1, 0, 6, .6, TAU - .6); g.fill();
      g.fillStyle = '#222'; g.fillRect(4, 3, 20, 5); g.fillStyle = '#555'; g.fillRect(20, 3.5, 6, 4); g.restore(); g.globalAlpha = 1;
      if (fire > .12) { g.fillStyle = '#fff2a8'; g.beginPath(); g.arc(P.x + Math.cos(P.a) * 30, P.y + Math.sin(P.a) * 30, 6, 0, TAU); g.fill(); }
      g.restore();
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 1.5; g.beginPath(); g.arc(inp.mx, inp.my, 9, 0, TAU); g.moveTo(inp.mx - 14, inp.my); g.lineTo(inp.mx + 14, inp.my); g.moveTo(inp.mx, inp.my - 14); g.lineTo(inp.mx, inp.my + 14); g.stroke();
      g.fillStyle = '#ff5a5a'; g.font = "700 18px 'Rajdhani',Arial"; g.textAlign = 'left'; g.fillText('♥'.repeat(Math.max(0, P.hp)), 10, 24); g.fillStyle = '#ffe45e'; g.textAlign = 'right'; g.fillText('KILLS ' + kills, W - 10, 24);
      if (inv > .5) { g.fillStyle = `rgba(200,0,0,${(inv - .5) * .5})`; g.fillRect(0, 0, W, H); }
    },
    get score() { return kills; }, get dead() { return dead; }
  };
}

function Turbo() {
  const RX = 150, RW = 340, LN = 4, LW = RW / LN;
  let px, cars, coins, dist, sp, off, dead, tm, coinN, spawn, boom = 0;
  return {
    init() { px = RX + RW / 2; cars = []; coins = []; dist = 0; sp = 230; off = 0; dead = false; tm = 0; coinN = 0; spawn = .5; boom = 0; },
    key() { },
    update(dt, inp) {
      if (dead) { boom += dt; return; }
      tm += dt; sp = Math.min(560, 230 + tm * 7); dist += sp * dt / 10; off = (off + sp * dt) % 80;
      const dx = (inp.keys.d || inp.keys.arrowright ? 1 : 0) - (inp.keys.a || inp.keys.arrowleft ? 1 : 0);
      px = Math.max(RX + 16, Math.min(RX + RW - 16, px + dx * 270 * dt));
      spawn -= dt; if (spawn <= 0) {
        spawn = Math.max(.32, .8 - tm * .008); const l = Math.random() * LN | 0, x = RX + l * LW + LW / 2;
        if (Math.random() < .28) coins.push({ x, y: -20 }); else if (!cars.some(c => c.y < 60 && Math.abs(c.x - x) < 10)) cars.push({ x, y: -50, v: sp * (.35 + Math.random() * .35), col: `hsl(${Math.random() * 360 | 0},65%,50%)`, tr: Math.random() < .25 });
      }
      for (const c of cars) c.y += (sp - c.v) * dt; for (const c of coins) c.y += sp * dt;
      for (const c of cars) if (Math.abs(c.x - px) < 18 && Math.abs(c.y - 400) < (c.tr ? 48 : 40)) dead = true;
      for (const c of coins) if (!c.got && Math.abs(c.x - px) < 20 && Math.abs(c.y - 400) < 26) { c.got = 1; coinN++; }
      cars = cars.filter(c => c.y < H + 80); coins = coins.filter(c => !c.got && c.y < H + 30);
    },
    draw(g, t) {
      g.fillStyle = '#0d3b1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#145a28'; for (let y = -80 + off; y < H; y += 80) { g.fillRect(0, y, RX - 20, 40); g.fillRect(RX + RW + 20, y, W, 40); }
      g.fillStyle = '#2e3138'; g.fillRect(RX, 0, RW, H); g.fillStyle = '#e8e8e8'; g.fillRect(RX - 6, 0, 6, H); g.fillRect(RX + RW, 0, 6, H);
      g.fillStyle = '#eee'; for (let l = 1; l < LN; l++) for (let y = -80 + off; y < H; y += 80) g.fillRect(RX + l * LW - 2, y, 4, 40);
      for (const c of coins) { g.save(); g.translate(c.x, c.y); g.scale(Math.abs(Math.cos(t * 5 + c.y * .02)) * .8 + .2, 1); g.shadowColor = '#ffd23f'; g.shadowBlur = 12; g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.fillStyle = '#b48a00'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('$', 0, 4); g.restore(); }
      const car = (x, y, col, tr) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 15, y - 33, 34, 70); g.fillStyle = col; g.beginPath(); g.roundRect(x - 16, y - (tr ? 46 : 36), 32, tr ? 92 : 72, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 11, y - (tr ? 20 : 18), 22, 16); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 16, y - (tr ? 46 : 36), 6, tr ? 92 : 72); g.fillStyle = '#ff3b3b'; g.fillRect(x - 14, y + (tr ? 42 : 32), 8, 3); g.fillRect(x + 6, y + (tr ? 42 : 32), 8, 3); };
      for (const c of cars) car(c.x, c.y, c.col, c.tr);
      if (!dead) { g.save(); g.shadowColor = '#37e7ff'; g.shadowBlur = 16; car(px, 400, '#1ec7ff', false); g.restore(); g.fillStyle = '#fff'; g.fillRect(px - 14, 366, 8, 3); g.fillRect(px + 6, 366, 8, 3); g.fillStyle = '#ff6a00'; for (let i = 0; i < 3; i++) g.fillRect(px - 5 + i * 4, 438 + Math.random() * 6, 3, 6 + Math.random() * 8); }
      else { g.fillStyle = `rgba(255,${160 - boom * 100 | 0},0,${Math.max(0, .9 - boom)})`; g.beginPath(); g.arc(px, 400, 30 + boom * 90, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, 34); g.fillStyle = '#ffe45e'; g.font = "700 18px 'Rajdhani',Arial"; g.textAlign = 'left'; g.fillText(Math.floor(dist) + ' m', 12, 23); g.textAlign = 'center'; g.fillText('COINS ' + coinN, W / 2, 23); g.textAlign = 'right'; g.fillText(Math.round(sp / 3) + ' km/h', W - 12, 23);
    },
    get score() { return Math.floor(dist) + coinN * 25; }, get dead() { return dead && boom > .8; }
  };
}

const MAKE = { snake: Snake, blaster: Blaster, turbo: Turbo };

// ------------------------------------------------------------------ overlay runner
// opts: { free, cost, take(cost)->bool, give(amount), onClose() }
export function playArcade(id, opts = {}) {
  if (ui) return; const meta = ARCADE_GAMES.find(g => g.id === id); if (!meta) return;
  injectStyle(); window.__arc = true;
  const root = document.createElement('div'); root.id = 'arc';
  root.innerHTML = `<div class='cab'><div class='ttl'>${meta.icon} ${meta.name}${opts.free ? ' · FREE PLAY' : ''}</div><canvas width='${W}' height='${H}'></canvas><div class='crt'></div><div class='ft'><span class='l'></span><span>ESC to leave</span></div></div>`;
  document.body.appendChild(root);
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), foot = root.querySelector('.l');
  const game = MAKE[id](), inp = { keys: {}, mx: W / 2, my: H / 2, down: false };
  let state = 'ready', msg = meta.desc, last = performance.now(), raf = 0, result = '', closed = false;
  const cost = opts.free ? 0 : (opts.cost | 0);
  game.init();
  const start = () => {
    if (state === 'play') return;
    if (cost && opts.take && !opts.take(cost)) { msg = 'Not enough cash — you need $' + cost; return; }
    game.init(); state = 'play'; msg = ''; result = '';
  };
  const finish = () => {
    state = 'over'; const sc = game.score; let line = 'SCORE ' + sc;
    if (hiSave(id, sc)) line += ' · NEW BEST!'; else line += ' · BEST ' + arcadeBest(id);
    if (!opts.free) { const pay = meta.pay(sc); if (pay > 0 && opts.give) opts.give(pay); line += pay > 0 ? ' · +$' + pay : ' · no payout'; }
    result = line;
  };
  const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); root.remove(); window.__arc = false; ui = null; opts.onClose && opts.onClose(); };
  const kd = e => {
    const k = e.key.toLowerCase(); e.preventDefault(); e.stopImmediatePropagation();
    if (k === 'escape') { close(); return; }
    inp.keys[k] = 1;
    if (state !== 'play' && (k === ' ' || k === 'enter')) { start(); return; }
    if (state === 'play') game.key && game.key(k);
  };
  const ku = e => { inp.keys[e.key.toLowerCase()] = 0; e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
  const pos = e => { const r = cv.getBoundingClientRect(); inp.mx = (e.clientX - r.left) * W / r.width; inp.my = (e.clientY - r.top) * H / r.height; };
  cv.addEventListener('mousemove', pos); cv.addEventListener('mousedown', e => { pos(e); inp.down = true; if (state !== 'play') start(); });
  addEventListener('mouseup', () => inp.down = false);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    if (state === 'play') { game.update(dt, inp); if (game.dead) finish(); } else if (state === 'over' && id === 'turbo') game.update(dt, inp);
    game.draw(g, t, inp);
    if (state !== 'play') {
      g.fillStyle = 'rgba(5,0,15,.72)'; g.fillRect(0, 0, W, H); g.textAlign = 'center';
      g.fillStyle = '#ffe45e'; g.shadowColor = '#ff9a00'; g.shadowBlur = 16; g.font = "900 44px 'Bebas Neue',Impact,sans-serif";
      g.fillText(state === 'over' ? 'GAME OVER' : meta.name, W / 2, H / 2 - 40); g.shadowBlur = 0;
      g.fillStyle = '#fff'; g.font = "600 20px 'Rajdhani',Arial"; if (state === 'over') g.fillText(result, W / 2, H / 2 - 4);
      g.fillStyle = '#b9a8ff'; g.font = "500 16px 'Rajdhani',Arial"; g.fillText(msg || (state === 'over' ? '' : meta.desc), W / 2, H / 2 + 26);
      if (Math.floor(t * 2) % 2) { g.fillStyle = '#7CFF8A'; g.font = "700 20px 'Rajdhani',Arial"; g.fillText((state === 'over' ? 'PRESS SPACE TO PLAY AGAIN' : 'PRESS SPACE OR CLICK TO START') + (cost ? ' · $' + cost : ' · FREE'), W / 2, H / 2 + 66); }
    }
    foot.textContent = opts.free ? 'Free cabinet · no payouts · best ' + arcadeBest(id) : 'Entry $' + cost + ' · payout by score · best ' + arcadeBest(id);
    raf = requestAnimationFrame(loop);
  };
  ui = { close }; raf = requestAnimationFrame(loop);
}
export function arcadeOpen() { return !!ui; }
