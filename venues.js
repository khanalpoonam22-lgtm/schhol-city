// Weekend venues: Mall (2 floors, buy or rob), Airsoft arena (team battle) and Stadium (watch/bet or play 4 sports).
import { MW, MH, runModal, hit, btn, beep } from './modal.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
const inRect = (x, y, r, m = 0) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
function slide(o, dx, dy, walls, rad) { o.x += dx; if (walls.some(w => inRect(o.x, o.y, w, rad))) o.x -= dx; o.y += dy; if (walls.some(w => inRect(o.x, o.y, w, rad))) o.y -= dy; }
function los(a, b, walls) { const n = 14; for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (walls.some(w => inRect(x, y, w, 0))) return false; } return true; }
const bar = (g, x, y, w, v, col) => { g.fillStyle = '#000a'; g.fillRect(x, y, w, 5); g.fillStyle = col; g.fillRect(x, y, w * clamp(v, 0, 1), 5); };

// ================================================================ MALL
export function playMall(host) {
  const STORES = [
    { n: 'PHARMACY', f: 0, x: 30, y: 60, w: 170, h: 100, c: '#2e9e6a', loot: [250, 450], buy: [['Bandage +25 HP', 20, 'heal', 25], ['Painkillers +40 HP', 35, 'heal', 40], ['Medkit +70 HP', 60, 'heal', 70]] },
    { n: 'ELECTRONICS', f: 0, x: 220, y: 60, w: 170, h: 100, c: '#3a6fd8', loot: [500, 800], buy: [['Headphones', 150, 'item', 'Headphones'], ['Smartphone', 200, 'item', 'Smartphone'], ['Game console', 300, 'item', 'Game console']] },
    { n: 'SNEAKERS', f: 0, x: 410, y: 60, w: 170, h: 100, c: '#d8703a', loot: [300, 550], buy: [['Runner sneakers', 90, 'item', 'Sneakers'], ['Limited edition kicks', 220, 'item', 'Limited kicks']] },
    { n: 'FOOD COURT', f: 0, x: 600, y: 60, w: 170, h: 100, c: '#d8a53a', loot: [200, 350], buy: [['Burger +40 food', 10, 'feed', 40], ['Pizza slice +30 food', 6, 'feed', 30], ['Smoothie +20 food, +10 HP', 8, 'feed', 20]] },
    { n: 'JEWELRY', f: 1, x: 30, y: 60, w: 170, h: 100, c: '#a24bff', loot: [900, 1500], buy: [['Silver chain', 250, 'item', 'Silver chain'], ['Diamond ring', 900, 'item', 'Diamond ring']] },
    { n: 'BOUTIQUE', f: 1, x: 220, y: 60, w: 170, h: 100, c: '#ff4fd8', loot: [400, 700], buy: [['Designer jacket', 300, 'item', 'Designer jacket'], ['Sunglasses', 120, 'item', 'Sunglasses']] },
    { n: 'ARCADE KIDS', f: 1, x: 410, y: 60, w: 170, h: 100, c: '#37e7ff', loot: [200, 400], buy: [['Plush toy', 40, 'item', 'Plush toy'], ['Token pack (gift)', 60, 'item', 'Arcade tokens']] },
    { n: 'PHONE HUB', f: 1, x: 600, y: 60, w: 170, h: 100, c: '#7cffb0', loot: [450, 700], buy: [['Phone case', 25, 'item', 'Phone case'], ['Smartwatch', 250, 'item', 'Smartwatch']] }
  ];
  STORES.forEach(s => { s.reg = { x: s.x + s.w / 2, y: s.y + s.h - 14 }; s.robbed = 0; s.cd = 0 });
  const walls = f => STORES.filter(s => s.f === f).flatMap(s => [{ x: s.x, y: s.y, w: s.w, h: 10 }, { x: s.x, y: s.y, w: 8, h: s.h }, { x: s.x + s.w - 8, y: s.y, w: 8, h: s.h }, { x: s.x, y: s.y + s.h - 6, w: s.w / 2 - 26, h: 6 }, { x: s.x + s.w / 2 + 26, y: s.y + s.h - 6, w: s.w / 2 - 26, h: 6 }]).concat([{ x: 0, y: 0, w: 800, h: 14 }, { x: 0, y: 500, w: 800, h: 20 }, { x: 0, y: 0, w: 14, h: 520 }, { x: 786, y: 0, w: 14, h: 520 }]);
  const planters = [{ x: 150, y: 300, w: 40, h: 40 }, { x: 610, y: 300, w: 40, h: 40 }];
  let fl = 0, p = { x: 400, y: 460, a: -1.57 }, alert = 0, copsCalled = 0, rob = null, menu = null, msg = 'Welcome to the mall. E: shop at a register, hold F: rob it.', mt = 4, earned = 0, over = false, flash = 0, hpT = 0;
  const guards = [0, 1, 2, 3].map(i => ({ f: i % 2, x: 150 + i * 160, y: 250 + (i % 2) * 90, tx: 400, ty: 260, cd: 1, a: 0, hp: 3 }));
  const stairs = { x: 360, y: 230, w: 80, h: 60 }, exit = { x: 340, y: 482, w: 120, h: 18 };
  const say = m => { msg = m; mt = 4 }, W = () => walls(fl).concat(planters);
  const G = {
    key(k) { if (k === 'e') { if (menu) return; if (inRect(p.x, p.y, stairs, 6)) { fl = 1 - fl; say('Floor ' + (fl + 1)); p.y += fl ? 0 : 0; beep(500, .1); return } for (const s of STORES) if (s.f === fl && Math.hypot(p.x - s.reg.x, p.y - s.reg.y) < 44) { if (alert > .5 && !s.robbed) { say('The cashier won’t serve you while security is after you.'); return } menu = s; return } } },
    click(x, y) { if (!menu) return; const bk = { x: 560, y: 380, w: 100, h: 34 }; if (hit(x, y, bk)) { menu = null; return } menu.buy.forEach((it, i) => { if (hit(x, y, { x: 250, y: 190 + i * 52, w: 300, h: 44 })) { if (!host.take(it[1])) { say('Not enough cash.'); return } if (it[2] === 'heal') host.heal(it[3]); else if (it[2] === 'feed') { host.feed(it[3]); if (it[0].includes('Smoothie')) host.heal(10) } else host.item(it[3], it[1]); say('Bought ' + it[0]); beep(700, .08) } }) },
    update(dt, inp) {
      if (mt > 0) mt -= dt; flash = Math.max(0, flash - dt); if (host.hp() <= 0) { over = true; return } if (menu) return;
      const k = inp.keys, sp = (k.shift ? 170 : 120) * dt, dx = (k.d ? 1 : 0) - (k.a ? 1 : 0), dy = (k.s ? 1 : 0) - (k.w ? 1 : 0), l = Math.hypot(dx, dy) || 1; if (dx || dy) { slide(p, dx / l * sp, dy / l * sp, W(), 9); p.a = Math.atan2(dy, dx) }
      if (inRect(p.x, p.y, exit, 0)) { if (alert > .5) host.heat(1); over = true; return }
      // robbing
      const near = STORES.find(s => s.f === fl && Math.hypot(p.x - s.reg.x, p.y - s.reg.y) < 44 && !s.robbed);
      if (k.f && near) { if (!rob || rob.s !== near) rob = { s: near, t: 0 }; rob.t += dt; if (rob.t === dt) { alert = Math.max(alert, .4); } if (rob.t > 3) { const v = Math.round(rnd(...near.loot)); host.give(v); earned += v; near.robbed = 1; rob = null; alert = 1; say('Robbed ' + near.n + ' for $' + v + '! Security is coming.'); beep(300, .2, 'sawtooth'); if (!copsCalled) { copsCalled = 1; host.heat(2.1); } } } else rob = null;
      // guards
      for (const g of guards) {
        const d = Math.hypot(p.x - g.x, p.y - g.y), seen = g.f === fl && d < 300 && los(g, p, W()); if (seen && alert > .3) g.chase = 6; g.chase = Math.max(0, (g.chase || 0) - dt);
        if (g.f !== fl && alert > .5 && g.chase > 0) { g.f = fl; } let tx = g.tx, ty = g.ty; if (g.chase > 0 && g.f === fl) { tx = p.x; ty = p.y; g.a = Math.atan2(p.y - g.y, p.x - g.x); if (d > 150) { slide(g, Math.cos(g.a) * 100 * dt, Math.sin(g.a) * 100 * dt, W(), 9); } g.cd -= dt; if (seen && g.cd <= 0) { g.cd = .85; if (Math.random() < .75) { host.damage(5); flash = .25; beep(160, .08, 'square'); } g.shot = .12 } }
        else { const a = Math.atan2(ty - g.y, tx - g.x); slide(g, Math.cos(a) * 45 * dt, Math.sin(a) * 45 * dt, W(), 9); g.a = a; if (Math.hypot(tx - g.x, ty - g.y) < 14) { g.tx = rnd(60, 740); g.ty = rnd(200, 440) } }
        g.shot = Math.max(0, (g.shot || 0) - dt);
      }
      alert = Math.max(0, alert - dt * .02); if (guards.every(g => !g.chase)) alert = Math.max(0, alert - dt * .1);
    },
    done: () => over,
    draw(g, t, inp) {
      g.fillStyle = '#d9d2c3'; g.fillRect(0, 0, 800, 520); g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < 800; x += 40) for (let y = 0; y < 520; y += 40) if ((x + y) / 40 % 2) g.fillRect(x, y, 40, 40);
      g.fillStyle = '#2b2e36'; g.fillRect(0, 0, 800, 14); g.fillRect(0, 500, 800, 20);
      for (const s of STORES.filter(s => s.f === fl)) { g.fillStyle = s.c; g.fillRect(s.x, s.y, s.w, s.h); g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(s.x + 8, s.y + 10, s.w - 16, s.h - 16); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 4; i++) g.fillRect(s.x + 16 + i * 36, s.y + 24, 20, 30); g.fillStyle = s.c; g.fillRect(s.x, s.y + 2, s.w, 18); g.fillStyle = '#fff'; g.font = '700 13px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(s.n, s.x + s.w / 2, s.y + 16); g.fillStyle = '#5a3217'; g.fillRect(s.reg.x - 18, s.reg.y - 8, 36, 12); g.fillStyle = s.robbed ? '#a33' : '#7CFF8A'; g.fillRect(s.reg.x - 5, s.reg.y - 11, 10, 5); }
      for (const pl of planters) { g.fillStyle = '#6b4a2a'; g.fillRect(pl.x, pl.y, pl.w, pl.h); g.fillStyle = '#2e8b3a'; g.beginPath(); g.arc(pl.x + 20, pl.y + 20, 16, 0, TAU); g.fill(); }
      g.fillStyle = fl ? '#b9c3d6' : '#c9b99a'; g.fillRect(stairs.x, stairs.y, stairs.w, stairs.h); g.strokeStyle = '#555'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(stairs.x, stairs.y + 4 + i * 7); g.lineTo(stairs.x + stairs.w, stairs.y + 4 + i * 7); g.stroke(); } g.fillStyle = '#222'; g.font = '700 11px Rajdhani,Arial'; g.fillText('ESCALATOR ' + (fl ? '▼' : '▲') + ' [E]', stairs.x + 40, stairs.y + 74);
      g.fillStyle = '#1f6b3a'; g.fillRect(exit.x, exit.y, exit.w, exit.h); g.fillStyle = '#fff'; g.fillText('EXIT', 400, 495);
      for (const gd of guards) if (gd.f === fl) { g.fillStyle = '#1b2a4a'; g.beginPath(); g.arc(gd.x, gd.y, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.save(); g.translate(gd.x, gd.y); g.rotate(gd.a); g.fillStyle = '#111'; g.fillRect(6, -2, 12, 4); g.restore(); if (gd.shot > 0) { g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(gd.x, gd.y); g.lineTo(p.x, p.y); g.stroke(); } if (gd.chase > 0) { g.fillStyle = '#f33'; g.fillText('!', gd.x, gd.y - 14); } }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = '#e53935'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#111'; g.fillRect(5, -3, 8, 6); g.restore();
      if (rob) { g.fillStyle = '#000a'; g.fillRect(p.x - 25, p.y - 24, 50, 7); g.fillStyle = '#ffd23f'; g.fillRect(p.x - 25, p.y - 24, 50 * rob.t / 3, 7); }
      if (flash > 0) { g.fillStyle = `rgba(255,0,0,${flash * .6})`; g.fillRect(0, 0, 800, 520); }
      g.fillStyle = '#000a'; g.fillRect(0, 0, 800, 44); g.fillStyle = '#fff'; g.font = '700 16px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText('MALL · FLOOR ' + (fl + 1) + '   HP ' + Math.round(host.hp()) + '   CASH $' + host.cash().toLocaleString('en-US') + (earned ? '   STOLEN $' + earned : ''), 20, 28); bar(g, 640, 14, 140, alert, '#ff3d57'); g.fillStyle = '#ffb3b3'; g.font = '11px Rajdhani,Arial'; g.fillText('SECURITY ALERT', 640, 40);
      if (mt > 0) { g.textAlign = 'center'; g.fillStyle = '#000b'; g.fillRect(150, 470 - 30, 500, 26); g.fillStyle = '#fff'; g.font = '700 15px Rajdhani,Arial'; g.fillText(msg, 400, 456); }
      if (menu) { g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, 0, 800, 520); g.fillStyle = '#12161f'; g.fillRect(230, 120, 340, 300); g.strokeStyle = menu.c; g.lineWidth = 3; g.strokeRect(230, 120, 340, 300); g.fillStyle = menu.c; g.font = '900 26px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(menu.n, 400, 158); menu.buy.forEach((it, i) => { btn(g, { x: 250, y: 190 + i * 52, w: 300, h: 44, fs: 16 }, it[0] + '  ·  $' + it[1], false, '#26324a') }); btn(g, { x: 560, y: 380, w: 100, h: 34 }, 'BACK', false, '#7a2a2a'); }
    }
  };
  runModal('🛍 MALL · WEEKEND ONLY', G, host);
}

// ================================================================ AIRSOFT
export function playAirsoft(host) {
  const POOL = ['Kai', 'Rosa', 'Dante', 'Mina', 'Jax', 'Lena', 'Omar', 'Tess', 'Boone', 'Yuki'], FEE = 100, PAY = 350;
  let phase = 'teams', side = 0, asg = POOL.map(() => -1), msg = 'Build your teams. Click a name to cycle RED / BLUE / OUT.', pl = [], bul = [], t = 0, res = '', fx = [];
  const OB = [{ x: 380, y: 240, w: 40, h: 40 }, { x: 200, y: 140, w: 24, h: 90 }, { x: 576, y: 290, w: 24, h: 90 }, { x: 200, y: 330, w: 90, h: 22 }, { x: 510, y: 168, w: 90, h: 22 }, { x: 300, y: 90, w: 60, h: 22 }, { x: 440, y: 408, w: 60, h: 22 }, { x: 120, y: 240, w: 26, h: 26 }, { x: 654, y: 254, w: 26, h: 26 }, { x: 380, y: 120, w: 40, h: 14 }, { x: 380, y: 386, w: 40, h: 14 }];
  const AR = [{ x: 0, y: 0, w: 800, h: 64 }, { x: 0, y: 500, w: 800, h: 20 }, { x: 0, y: 0, w: 14, h: 520 }, { x: 786, y: 0, w: 14, h: 520 }], WL = OB.concat(AR);
  const rows = POOL.map((n, i) => ({ n, i, y: 100 + i * 34 })), sideBtn = [{ x: 560, y: 120, w: 200, h: 50 }, { x: 560, y: 180, w: 200, h: 50 }], go = { x: 560, y: 300, w: 200, h: 50 }, rnd2 = { x: 560, y: 360, w: 200, h: 40 };
  const col = ['#e5383b', '#2f7bf0'], endBtn = { x: 300, y: 265, w: 200, h: 50 };
  const G = {
    click(x, y) {
      if (phase === 'teams') {
        rows.forEach(r => { if (hit(x, y, { x: 40, y: r.y, w: 300, h: 28 })) asg[r.i] = asg[r.i] === 0 ? 1 : asg[r.i] === 1 ? -1 : 0; });
        if (hit(x, y, sideBtn[0])) side = 0; if (hit(x, y, sideBtn[1])) side = 1; if (hit(x, y, rnd2)) asg = POOL.map(() => pick([0, 1, 0, 1, -1]));
        if (hit(x, y, go)) { const c = [0, 1].map(s => asg.filter(a => a === s).length + (side === s ? 1 : 0)); if (c[0] < 1 || c[1] < 1) { msg = 'Each team needs at least one player.'; return; } if (!host.take(FEE)) { msg = 'Entry fee is $' + FEE + '.'; return; } G.start(); }
      } else if (phase === 'end' && hit(x, y, endBtn)) { phase = 'teams'; msg = 'Build your teams.'; }
    },
    start() {
      pl = []; bul = []; fx = []; let rs = 0, bs = 0; const sp = (team) => { const n = team ? bs++ : rs++; return { x: team ? 740 : 60, y: 130 + n * 62 % 330 + 20 }; };
      pl.push({ me: 1, team: side, nm: 'YOU', hp: 3, ...sp(side), a: side ? Math.PI : 0, cd: 0 }); POOL.forEach((n, i) => { if (asg[i] >= 0) pl.push({ team: asg[i], nm: n, hp: 3, ...sp(asg[i]), a: asg[i] ? Math.PI : 0, cd: rnd(.3, 1), react: 0, wp: null }); }); phase = 'play'; t = 0; msg = 'GO!'; beep(800, .2);
    },
    update(dt, inp) {
      if (phase !== 'play') return; t += dt; const me = pl.find(q => q.me), alive = pl.filter(q => q.hp > 0);
      if (me.hp > 0) { const k = inp.keys, sp = (k.shift ? 190 : 140) * dt, dx = (k.d ? 1 : 0) - (k.a ? 1 : 0), dy = (k.s ? 1 : 0) - (k.w ? 1 : 0), l = Math.hypot(dx, dy) || 1; slide(me, dx / l * sp, dy / l * sp, WL, 9); me.a = Math.atan2(inp.my - me.y, inp.mx - me.x); me.cd -= dt; if (inp.down && me.cd <= 0) { me.cd = .13; bul.push({ x: me.x, y: me.y, vx: Math.cos(me.a + rnd(-.04, .04)) * 560, vy: Math.sin(me.a + rnd(-.04, .04)) * 560, team: me.team, life: 1, me: 1 }); beep(900, .02, 'square', .02); } }
      for (const q of alive) {
        if (q.me) continue; const en = alive.filter(e => e.team !== q.team); if (!en.length) continue; en.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)); const tg = en.find(e => los(q, e, OB) && Math.hypot(e.x - q.x, e.y - q.y) < 380);
        q.cd -= dt; if (tg) { q.a = Math.atan2(tg.y - q.y, tg.x - q.x); q.react += dt; const d = Math.hypot(tg.x - q.x, tg.y - q.y), str = Math.sin(t * 2 + q.nm.length * 3) > 0 ? 1 : -1; const f = d > 210 ? 1 : d < 140 ? -1 : 0; slide(q, (Math.cos(q.a) * f - Math.sin(q.a) * str * .7) * 80 * dt, (Math.sin(q.a) * f + Math.cos(q.a) * str * .7) * 80 * dt, WL, 9); if (q.react > .45 && q.cd <= 0) { q.cd = rnd(.28, .5); const e = rnd(-.11, .11); bul.push({ x: q.x, y: q.y, vx: Math.cos(q.a + e) * 480, vy: Math.sin(q.a + e) * 480, team: q.team, life: 1 }); } }
        else { q.react = 0; if (!q.wp || Math.hypot(q.wp.x - q.x, q.wp.y - q.y) < 14 || Math.random() < .004) { const e = en[0]; q.wp = { x: clamp(e.x + rnd(-150, 150), 30, 770), y: clamp(e.y + rnd(-150, 150), 80, 480) }; } const a = Math.atan2(q.wp.y - q.y, q.wp.x - q.x); q.a = a; slide(q, Math.cos(a) * 85 * dt, Math.sin(a) * 85 * dt, WL, 9); }
      }
      for (const b of bul) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (WL.some(w => inRect(b.x, b.y, w, 0))) { b.life = 0; fx.push({ x: b.x, y: b.y, t: .2 }); continue; } for (const q of alive) if (q.hp > 0 && q.team !== b.team && Math.hypot(q.x - b.x, q.y - b.y) < 10) { q.hp--; b.life = 0; fx.push({ x: q.x, y: q.y, t: .5, hit: 1 }); if (q.hp <= 0) { beep(200, .2, 'sawtooth'); if (q.me) msg = 'You are out!'; } else if (q.me) beep(300, .1, 'square'); break; } }
      bul = bul.filter(b => b.life > 0); fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
      const left = [0, 1].map(s => pl.filter(q => q.team === s && q.hp > 0).length);
      if (!left[0] || !left[1]) { const won = left[side] > 0; phase = 'end'; res = won ? 'YOUR TEAM WINS · +$' + PAY : 'Your team lost.'; if (won) { host.give(PAY); host.win(); beep(880, .3); } else beep(150, .4, 'sawtooth'); }
    },
    draw(g, tt, inp) {
      g.fillStyle = '#16221a'; g.fillRect(0, 0, MW, MH);
      if (phase === 'teams') {
        g.fillStyle = '#ffe45e'; g.font = '700 24px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText('AIRSOFT TEAM BUILDER · entry $' + FEE + ' · win $' + PAY, 40, 56); g.font = '14px Rajdhani,Arial'; g.fillStyle = '#9fb6a5'; g.fillText(msg, 40, 80);
        rows.forEach(r => { const a = asg[r.i]; g.fillStyle = a < 0 ? '#2a3a2e' : col[a]; g.beginPath(); g.roundRect(40, r.y, 300, 28, 8); g.fill(); g.fillStyle = '#fff'; g.font = '700 16px Rajdhani,Arial'; g.fillText(r.n, 56, r.y + 20); g.textAlign = 'right'; g.fillText(a < 0 ? 'OUT' : a ? 'BLUE' : 'RED', 326, r.y + 20); g.textAlign = 'left'; });
        g.fillStyle = '#fff'; g.font = '700 15px Rajdhani,Arial'; g.fillText('YOU PLAY FOR:', 560, 110); sideBtn.forEach((b, i) => btn(g, b, i ? 'BLUE TEAM' : 'RED TEAM', side === i, col[i])); btn(g, rnd2, 'RANDOM TEAMS', false, '#444'); btn(g, go, 'START MATCH', false);
        const c = [0, 1].map(s => asg.filter(a => a === s).length + (side === s ? 1 : 0)); g.fillStyle = '#ffd'; g.fillText('Red ' + c[0] + '  vs  Blue ' + c[1], 560, 440); g.textAlign='left'; g.fillText('WASD move · mouse aim · hold click to fire · 3 hits and you are out', 40, 480);
        return;
      }
      g.fillStyle = '#2d5a36'; g.fillRect(14, 64, 772, 436); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(400, 64); g.lineTo(400, 500); g.stroke(); g.beginPath(); g.arc(400, 282, 50, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(229,56,59,.18)'; g.fillRect(14, 64, 80, 436); g.fillStyle = 'rgba(47,123,240,.18)'; g.fillRect(706, 64, 80, 436);
      for (const o of OB) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(o.x + 3, o.y + 4, o.w, o.h); g.fillStyle = '#c9a56a'; g.fillRect(o.x, o.y, o.w, o.h); g.strokeStyle = '#6b4a22'; g.lineWidth = 2; g.strokeRect(o.x, o.y, o.w, o.h); }
      g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 800, 64); g.fillRect(0, 500, 800, 20);
      for (const q of pl) { if (q.hp <= 0) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(q.x, q.y, 8, 0, TAU); g.fill(); continue; } g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = col[q.team]; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = q.me ? '#ffe45e' : '#fff'; g.lineWidth = q.me ? 3 : 1.5; g.stroke(); g.fillStyle = '#111'; g.fillRect(6, -2, 14, 4); g.restore(); bar(g, q.x - 11, q.y - 18, 22, q.hp / 3, '#7CFF8A'); g.fillStyle = '#fff'; g.font = '10px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(q.nm, q.x, q.y - 22); }
      g.fillStyle = '#ffd23f'; for (const b of bul) { g.beginPath(); g.arc(b.x, b.y, 2.2, 0, TAU); g.fill(); }
      for (const f of fx) { g.fillStyle = f.hit ? `rgba(255,255,255,${f.t * 2})` : `rgba(255,220,120,${f.t * 4})`; g.beginPath(); g.arc(f.x, f.y, f.hit ? 14 * (1 - f.t) + 6 : 5, 0, TAU); g.fill(); if (f.hit) { g.fillStyle = '#fff'; g.font = '700 12px Rajdhani,Arial'; g.fillText('HIT!', f.x, f.y - 14); } }
      const left = [0, 1].map(s => pl.filter(q => q.team === s && q.hp > 0).length); g.fillStyle = '#e5383b'; g.font = '900 24px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText('RED ' + left[0], 30, 40); g.fillStyle = '#2f7bf0'; g.textAlign = 'right'; g.fillText('BLUE ' + left[1], 770, 40); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 14px Rajdhani,Arial'; g.fillText((side ? 'You: BLUE' : 'You: RED') + ' · ' + Math.floor(t) + 's', 400, 36);
      if (phase === 'end') { g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, 180, 800, 150); g.fillStyle = '#ffe45e'; g.font = '900 36px Rajdhani,Arial'; g.fillText(res, 400, 240); btn(g, endBtn, 'PLAY AGAIN', false); }
    }
  };
  runModal('🔫 AIRSOFT ARENA · TEAM BATTLE', G, host);
}

// ================================================================ STADIUM
export const SPORTS = {
  soccer: { n: 'Soccer', teams: ['Ragdoll FC', 'Beach United', 'Harbor Rovers', 'Vice City SC'], size: 4, len: 90 },
  basketball: { n: 'Basketball', teams: ['Ragdoll Hoopers', 'Vice Heat', 'Coral Kings', 'Harbor Jets'], size: 3, len: 100 },
  football: { n: 'Football', teams: ['Ragdoll Wolves', 'Beach Sharks', 'Old Town Bulls', 'Palm Raiders'], size: 5, len: 110 },
  baseball: { n: 'Baseball', teams: ['Ragdoll Sox', 'Beach Pelicans', 'Palm Bats', 'Vice Gulls'], size: 0, len: 0 }
};
export function pickGame() { const sp = pick(Object.keys(SPORTS)), t = SPORTS[sp].teams.slice().sort(() => Math.random() - .5); return { sport: sp, home: t[0], away: t[1] }; }
export function playStadium(host, game) {
  if (game.sport === 'baseball') return playBaseball(host, game);
  const S = SPORTS[game.sport], sp = game.sport, X0 = 30, X1 = 770, Y0 = 70, Y1 = 490, CY = 280, GH = 48;
  let phase = 'menu', mode = 'watch', bet = 50, pick2 = 0, score = [0, 0], clock = S.len, pl = [], ball = null, msg = '', mt = 0, speed = 1, down = 1, freeze = 0, res = '', hoopFx = null, kick = 0, me = null, ptsTxt = [];
  const col = ['#2f7bf0', '#e5383b'], dir = t => t ? -1 : 1, att = t => t ? X0 + 14 : X1 - 14;
  const btns = { watch: { x: 120, y: 200, w: 250, h: 60 }, play: { x: 430, y: 200, w: 250, h: 60 }, b50: { x: 180, y: 330, w: 80, h: 36 }, b200: { x: 270, y: 330, w: 80, h: 36 }, hm: { x: 380, y: 330, w: 120, h: 36 }, aw: { x: 510, y: 330, w: 120, h: 36 } };
  const form = (team, i) => { const n = S.size, y = Y0 + (Y1 - Y0) * (i + 1) / (n + 1), d = dir(team), base = sp === 'football' ? [.3, .36, .42, .3, .38][i] : [.3, .42, .3, .42, .36][i % 5]; return { x: team ? X1 - (X1 - X0) * base : X0 + (X1 - X0) * base, y }; };
  function setup(kickoffTeam = 0, keepBall = null) {
    pl = []; for (const team of [0, 1]) for (let i = 0; i < S.size; i++) { const f = form(team, i); let hx = f.x; if (keepBall) hx = clamp(f.x + (keepBall.x - 400) * .9 * (team === keepBall.team ? 1 : 1), X0 + 20, X1 - 20); pl.push({ team, i, x: hx, y: f.y, hx, hy: f.y, cd: 0, steal: 0, nm: team ? 'A' + i : 'H' + i, me: 0 }); }
    if (mode === 'play') { me = pl.find(p => p.team === 0 && p.i === 1) || pl[1]; me.me = 1; } else me = null;
    const c = keepBall ? pl.filter(p => p.team === keepBall.team).sort((a, b) => Math.hypot(a.x - keepBall.x, a.y - keepBall.y) - Math.hypot(b.x - keepBall.x, b.y - keepBall.y))[0] : pl.find(p => p.team === kickoffTeam && p.i === 0);
    if (keepBall) { c.x = keepBall.x; c.y = keepBall.y; }
    ball = { x: c.x, y: c.y, vx: 0, vy: 0, owner: c, lock: 0, air: null }; freeze = .8;
  }
  const near = (list, x, y) => list.reduce((b, p) => (!b || Math.hypot(p.x - x, p.y - y) < Math.hypot(b.x - x, b.y - y)) ? p : b, null);
  function shoot(p, tx, ty, power = 520) { const a = Math.atan2(ty - p.y, tx - p.x); ball.owner = null; ball.vx = Math.cos(a) * power; ball.vy = Math.sin(a) * power; ball.lock = .3; ball.last = p; kick = 1; beep(260, .05, 'square'); }
  function bshot(p) { const hx = att(p.team), d = Math.hypot(hx - p.x, CY - p.y), def = pl.some(q => q.team !== p.team && Math.hypot(q.x - p.x, q.y - p.y) < 42), prob = clamp(.78 - d / 640 - (def ? .3 : 0), .08, .8), ok = Math.random() < prob; ball.air = { t: 0, dur: .85, fx: p.x, fy: p.y, tx: hx, ty: CY, ok, pts: d > 240 ? 3 : 2, team: p.team }; ball.owner = null; ball.vx = ball.vy = 0; ball.lock = 1; beep(380, .1); }
  function pass(p, tx, ty) { const mates = pl.filter(q => q.team === p.team && q !== p); const a = Math.atan2(ty - p.y, tx - p.x); let best = null, bs = 1e9; for (const q of mates) { const b = Math.atan2(q.y - p.y, q.x - p.x); let da = Math.abs(((b - a) + 3 * Math.PI) % TAU - Math.PI); if (da < 1 && da * 120 + Math.hypot(q.x - p.x, q.y - p.y) * .2 < bs) { bs = da * 120 + Math.hypot(q.x - p.x, q.y - p.y) * .2; best = q; } } if (best) shoot(p, best.x + (best.tx || 0), best.y, 430); }
  function scored(team, pts, why) { score[team] += pts; msg = (team ? game.away : game.home) + ' ' + why + ' +' + pts; mt = 2.2; beep(660, .15); setTimeout(() => beep(990, .2), 150); ptsTxt.push({ t: 1.2, team }); if (sp === 'football') { setup(1 - team); } else setup(1 - team); }
  function tackled(c, d) { if (sp !== 'football') return false; down++; msg = down > 4 ? 'TURNOVER ON DOWNS' : 'TACKLED · down ' + down; mt = 1.6; beep(140, .15, 'sawtooth'); const spot = { x: c.x, y: c.y, team: down > 4 ? d.team : c.team }; if (down > 4) down = 1; setup(0, spot); return true; }
  const G = {
    click(x, y) {
      if (phase === 'menu') { if (hit(x, y, btns.b50)) bet = 50; if (hit(x, y, btns.b200)) bet = 200; if (hit(x, y, btns.hm)) pick2 = 0; if (hit(x, y, btns.aw)) pick2 = 1; if (hit(x, y, btns.watch)) { if (!host.take(bet)) { msg = 'Not enough cash for that bet.'; mt = 2; return; } mode = 'watch'; G.begin(); } if (hit(x, y, btns.play)) { mode = 'play'; G.begin(); } }
      else if (phase === 'play' && me && ball.owner === me && !freeze) { if (sp === 'basketball') bshot(me); else shoot(me, x, y, sp === 'football' ? 480 : 600); }
      else if (phase === 'end' && hit(x, y, { x: 300, y: 330, w: 200, h: 50 })) { phase = 'menu'; score = [0, 0]; }
    },
    key(k) { if (phase !== 'play') return; if (k === 'e' && me && ball.owner === me && !freeze) pass(me, G.inp.mx, G.inp.my); if (k === ' ' && mode === 'watch') speed = speed === 1 ? 3 : 1; },
    begin() { phase = 'play'; clock = S.len; score = [0, 0]; down = 1; msg = (mode === 'watch' ? 'Kickoff! ' : 'You wear the blue #2 jersey. ') + game.home + ' vs ' + game.away; mt = 3; setup(0); },
    update(dt, inp) {
      G.inp = inp; if (mt > 0) mt -= dt; ptsTxt.forEach(p => p.t -= dt); if (phase !== 'play') return; dt *= speed;
      if (freeze > 0) { freeze -= dt; return; } clock -= dt; if (clock <= 0) { G.finish(); return; }
      ball.lock -= dt; kick = Math.max(0, kick - dt);
      if (ball.air) { const a = ball.air; a.t += dt; const k = a.t / a.dur; ball.x = a.fx + (a.tx - a.fx) * k; ball.y = a.fy + (a.ty - a.fy) * k; if (k >= 1) { ball.air = null; if (a.ok) { scored(a.team, a.pts, a.pts === 3 ? 'THREE-POINTER' : 'BASKET'); return; } ball.x = a.tx - dir(a.team) * 14; ball.y = CY + rnd(-30, 30); ball.vx = -dir(a.team) * rnd(60, 160); ball.vy = rnd(-120, 120); ball.lock = 0; msg = 'Missed shot, rebound!'; mt = 1; } }
      const own = ball.owner;
      for (const p of pl) {
        p.cd -= dt; p.steal -= dt; let tx = p.hx, ty = p.hy, spd = 92, mine = own && own.team === p.team;
        if (p.me) { const k = inp.keys, dx = (k.d ? 1 : 0) - (k.a ? 1 : 0), dy = (k.s ? 1 : 0) - (k.w ? 1 : 0), l = Math.hypot(dx, dy) || 1, s = (k.shift ? 140 : 105) * dt; p.x += dx / l * s; p.y += dy / l * s; }
        else if (own === p) { tx = att(p.team); ty = CY + (p.y > CY ? 40 : -40) * Math.sin(p.i + 1); spd = sp === 'football' ? 112 : 100; const d = Math.hypot(att(p.team) - p.x, CY - p.y), pressed = pl.some(q => q.team !== p.team && Math.hypot(q.x - p.x, q.y - p.y) < 55);
          if (p.cd <= 0) { if (sp === 'soccer' && d < 250 && Math.random() < dt * 2.2) { shoot(p, att(p.team), CY + rnd(-GH * .8, GH * .8), 640); p.cd = 1; } else if (sp === 'basketball' && d < 300 && (!pressed || Math.random() < .4) && Math.random() < dt * 2.5) { bshot(p); p.cd = 1.5; } else if (pressed && Math.random() < dt * 1.3 && sp !== 'basketball' || pressed && sp === 'basketball' && Math.random() < dt * 1.4) { const m = pl.filter(q => q.team === p.team && q !== p && (att(p.team) - q.x) * dir(p.team) < (att(p.team) - p.x) * dir(p.team) + 10).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (m) { shoot(p, m.x, m.y, 430); p.cd = .8; } } }
        }
        else if (!own || ball.air) { const c = near(pl.filter(q => q.team === p.team && !q.me), ball.x, ball.y); if (c === p) { tx = ball.x; ty = ball.y; spd = 100; } else { tx = (p.hx + ball.x) / 2; ty = (p.hy + ball.y * .4 + CY * .1) ; } }
        else if (mine) { tx = clamp(p.hx + dir(p.team) * 150, X0 + 20, X1 - 20); ty = p.hy; }
        else { const c = near(pl.filter(q => q.team === p.team && !q.me), own.x, own.y); if (c === p) { tx = own.x; ty = own.y; spd = 96; } else { tx = (p.hx + own.x) / 2; ty = (p.hy + own.y) / 2; } }
        if (!p.me) { const a = Math.atan2(ty - p.y, tx - p.x), d = Math.hypot(tx - p.x, ty - p.y); if (d > 6) { p.x += Math.cos(a) * spd * dt; p.y += Math.sin(a) * spd * dt; } }
        p.x = clamp(p.x, X0 + 6, X1 - 6); p.y = clamp(p.y, Y0 + 6, Y1 - 6);
        // steal / tackle
        if (own && own.team !== p.team && !ball.air && Math.hypot(p.x - own.x, p.y - own.y) < 15) { if (sp === 'football') { if (tackled(own, p)) return; } else if (p.steal <= 0) { p.steal = .45; if (Math.random() < (p.me ? .55 : .35)) { ball.owner = p; ball.lock = .3; msg = 'Steal!'; mt = .8; beep(300, .05); } } }
        // pick up loose ball
        if (!ball.owner && !ball.air && ball.lock <= 0 && Math.hypot(p.x - ball.x, p.y - ball.y) < 13 && !(sp === 'soccer' && false)) { ball.owner = p; ball.lock = .12; }
        else if (!ball.owner && ball.lock <= 0 && ball.last !== p && !ball.air && Math.hypot(p.x - ball.x, p.y - ball.y) < 13) ball.owner = p;
      }
      if (ball.owner && !ball.air) { const o = ball.owner, d = dir(o.team); ball.x = o.x + d * 9; ball.y = o.y; ball.vx = ball.vy = 0; if (sp === 'football') { if (o.team === 0 && o.x > X1 - 24 || o.team === 1 && o.x < X0 + 24) { scored(o.team, 7, 'TOUCHDOWN'); return; } } if (sp === 'soccer') { o.x = clamp(o.x, X0 + 8, X1 - 8); } }
      else if (!ball.air) { ball.x += ball.vx * dt; ball.y += ball.vy * dt; const f = Math.pow(sp === 'soccer' ? .35 : .22, dt); ball.vx *= f; ball.vy *= f; if (ball.y < Y0 + 4 || ball.y > Y1 - 4) { ball.y = clamp(ball.y, Y0 + 4, Y1 - 4); ball.vy *= -.7; }
        if (sp === 'soccer') { if (ball.x < X0 && Math.abs(ball.y - CY) < GH) { scored(1, 1, 'GOAL!'); return; } if (ball.x > X1 && Math.abs(ball.y - CY) < GH) { scored(0, 1, 'GOAL!'); return; } if (ball.x < X0 + 2 || ball.x > X1 - 2) { ball.x = clamp(ball.x, X0 + 2, X1 - 2); ball.vx *= -.6; } }
        else { if (ball.x < X0 + 4 || ball.x > X1 - 4) { ball.x = clamp(ball.x, X0 + 4, X1 - 4); ball.vx *= -.6; } if (sp === 'football' && Math.hypot(ball.vx, ball.vy) < 8 && !ball.owner) { /* incomplete pass: dead ball */ ball.owner = near(pl.filter(q => q.team === (ball.last ? 1 - ball.last.team : 0)), ball.x, ball.y); if (!ball.owner.me) { } } } }
    },
    finish() { phase = 'end'; const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1; let pay = 0; if (mode === 'watch') { if (w === pick2) { pay = bet * 2; host.give(pay); host.win(); } res = (w < 0 ? 'DRAW · bet returned' : (w ? game.away : game.home) + ' win') + (w === pick2 ? ' · you won $' + pay : w < 0 ? '' : ' · bet lost'); if (w < 0) host.give(bet); } else { if (w === 0) { pay = 400; host.give(pay); host.win(); } res = w < 0 ? 'DRAW' : w === 0 ? 'YOUR TEAM WINS · +$400' : 'Your team lost.'; } },
    draw(g, t, inp) {
      g.fillStyle = '#0c1420'; g.fillRect(0, 0, MW, MH);
      if (phase === 'menu') {
        g.fillStyle = '#ffe45e'; g.font = '900 30px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText('RAGDOLL STADIUM · ' + S.n.toUpperCase(), 400, 80); g.fillStyle = col[0]; g.fillText(game.home, 220, 140); g.fillStyle = '#fff'; g.fillText('vs', 400, 140); g.fillStyle = col[1]; g.fillText(game.away, 580, 140);
        btn(g, btns.watch, 'WATCH + BET', false); btn(g, btns.play, 'PLAY (you are #2)', false, '#2a5ac8'); g.fillStyle = '#9fb6cc'; g.font = '14px Rajdhani,Arial'; g.fillText('Bet pays 2x if your team wins', 250, 300); btn(g, btns.b50, '$50', bet === 50, '#444'); btn(g, btns.b200, '$200', bet === 200, '#444'); btn(g, btns.hm, 'HOME', pick2 === 0, col[0]); btn(g, btns.aw, 'AWAY', pick2 === 1, col[1]);
        g.fillStyle = '#fff'; g.fillText(msg, 400, 410); g.fillStyle = '#7b8da0'; g.fillText({ soccer: 'WASD move · click kick toward mouse · E pass · shoot into the goal', basketball: 'WASD move · click shoots (3-pointers pay more) · E pass · touch the ball carrier to steal', football: 'WASD move · run into the end zone for 7 · E pass · tackle carriers by touching them · 4 downs', baseball: '' }[sp], 400, 450); return;
      }
      // field
      const fieldCol = { soccer: '#2f7a3c', basketball: '#b9843d', football: '#2f7a3c' }[sp]; g.fillStyle = fieldCol; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      if (sp === 'football') { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; g.fillRect(X0 + i * 74, Y0, 74, Y1 - Y0); } g.fillStyle = 'rgba(47,123,240,.35)'; g.fillRect(X0, Y0, 50, Y1 - Y0); g.fillStyle = 'rgba(229,56,59,.35)'; g.fillRect(X1 - 50, Y0, 50, Y1 - Y0); }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); g.beginPath(); g.moveTo(400, Y0); g.lineTo(400, Y1); g.stroke(); g.beginPath(); g.arc(400, CY, 50, 0, TAU); g.stroke();
      if (sp === 'soccer') { g.fillStyle = '#fff'; g.fillRect(X0 - 8, CY - GH, 8, GH * 2); g.fillRect(X1, CY - GH, 8, GH * 2); g.strokeRect(X0, CY - 100, 80, 200); g.strokeRect(X1 - 80, CY - 100, 80, 200); }
      if (sp === 'basketball') { for (const hx of [X0 + 10, X1 - 10]) { g.strokeStyle = '#e8590c'; g.lineWidth = 4; g.beginPath(); g.arc(hx, CY, 11, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.fillRect(hx + (hx < 400 ? -6 : 3), CY - 24, 3, 48); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(X0, CY, 240, -1.2, 1.2); g.stroke(); g.beginPath(); g.arc(X1, CY, 240, Math.PI - 1.2, Math.PI + 1.2); g.stroke(); }
      for (const p of pl) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(p.x + 2, p.y + 4, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = col[p.team]; g.beginPath(); g.arc(p.x, p.y, 9, 0, TAU); g.fill(); g.strokeStyle = p.me ? '#ffe45e' : '#fff'; g.lineWidth = p.me ? 3 : 1.5; g.stroke(); g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(p.x, p.y, 4, 0, TAU); g.fill(); if (p.me) { g.fillStyle = '#ffe45e'; g.font = '700 10px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText('YOU', p.x, p.y - 14); } }
      const bz = ball.air ? Math.sin(ball.air.t / ball.air.dur * Math.PI) * 60 : 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(ball.x, ball.y + 3, 6, 3, 0, 0, TAU); g.fill(); g.fillStyle = sp === 'basketball' ? '#e8590c' : sp === 'football' ? '#7a4a22' : '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); if (sp === 'football') g.ellipse(ball.x, ball.y - bz, 8, 5, 0, 0, TAU); else g.arc(ball.x, ball.y - bz, 5.5, 0, TAU); g.fill(); g.stroke();
      if (phase === 'play' && me && ball.owner === me) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(me.x, me.y); g.lineTo(inp.mx, inp.my); g.stroke(); g.setLineDash([]); }
      g.fillStyle = '#05080e'; g.fillRect(0, 0, MW, 62); g.fillStyle = col[0]; g.font = '900 20px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText(game.home, 30, 28); g.textAlign = 'right'; g.fillStyle = col[1]; g.fillText(game.away, 770, 28); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 34px Rajdhani,Arial'; g.fillText(score[0] + ' - ' + score[1], 400, 34); g.font = '14px Rajdhani,Arial'; g.fillStyle = '#9fb6cc'; const c = Math.max(0, Math.ceil(clock)); g.fillText(Math.floor(c / 60) + ':' + String(c % 60).padStart(2, '0') + (sp === 'football' ? ' · down ' + down + '/4' : '') + (mode === 'watch' ? ' · SPACE: ' + (speed > 1 ? 'normal' : 'fast-forward') + ' · bet $' + bet + ' on ' + (pick2 ? game.away : game.home) : ''), 400, 54);
      if (mt > 0) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(180, 250, 440, 40); g.fillStyle = '#ffe45e'; g.font = '900 22px Rajdhani,Arial'; g.fillText(msg, 400, 278); }
      if (phase === 'end') { g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(0, 200, 800, 190); g.fillStyle = '#fff'; g.font = '900 28px Rajdhani,Arial'; g.fillText('FINAL ' + score[0] + ' - ' + score[1], 400, 250); g.fillStyle = '#7CFF8A'; g.font = '700 20px Rajdhani,Arial'; g.fillText(res, 400, 290); btn(g, { x: 300, y: 330, w: 200, h: 50 }, 'BACK TO MENU', false); }
    }
  };
  runModal('🏟 STADIUM · ' + S.n.toUpperCase(), G, host);
}

function playBaseball(host, game) {
  let phase = 'menu', mode = 'watch', bet = 50, pick2 = 0, inning = 1, top = true, outs = 0, bases = [0, 0, 0], sc = [0, 0], ab = { b: 0, s: 0 }, pitch = null, swing = -1, res = '', rt = 0, flight = null, msg = '', mt = 0, hitTxt = '', waitT = 0;
  const col = ['#2f7bf0', '#e5383b'], INN = 3, btns = { watch: { x: 120, y: 200, w: 250, h: 60 }, play: { x: 430, y: 200, w: 250, h: 60 }, b50: { x: 180, y: 330, w: 80, h: 36 }, b200: { x: 270, y: 330, w: 80, h: 36 }, hm: { x: 380, y: 330, w: 120, h: 36 }, aw: { x: 510, y: 330, w: 120, h: 36 } };
  const human = () => mode === 'play' && !top;
  const newPitch = () => { pitch = { t: 0, dur: rnd(.62, .9), zone: Math.random() < .62, px: rnd(-1, 1), py: rnd(-1, 1), curve: rnd(-30, 30), auto: rnd(-.07, .07) + (Math.random() < .25 ? rnd(-.2, .2) : 0) }; swing = -1; flight = null; res = ''; };
  const runs = n => { sc[top ? 1 : 0] += n; };
  function advance(n) { let r = 0; const nb = [0, 0, 0]; for (let i = 2; i >= 0; i--) if (bases[i]) { const t = i + 1 + n; if (t >= 4) r++; else nb[t - 1] = 1; } if (n >= 4) r++; else nb[n - 1] = 1; bases = nb; runs(r); return r; }
  function walk() { if (bases[0]) { if (bases[1]) { if (bases[2]) runs(1); bases[2] = 1; } bases[1] = 1; } bases[0] = 1; }
  function out(why) { outs++; res = why; if (outs >= 3) { setTimeout(() => G.half(), 900); phase = 'wait'; } ab = { b: 0, s: 0 }; }
  function result(kind, q) {
    rt = 1.6; if (kind === 'strike') { ab.s++; res = 'STRIKE'; if (ab.s >= 3) { res = 'STRIKE OUT'; out('STRIKE OUT'); } } else if (kind === 'ball') { ab.b++; res = 'BALL'; if (ab.b >= 4) { walk(); res = 'WALK'; ab = { b: 0, s: 0 }; } } else if (kind === 'foul') { if (ab.s < 2) ab.s++; res = 'FOUL BALL'; } else if (kind === 'out') { out('FLY OUT'); flight = { t: 0, d: rnd(120, 230), a: rnd(-1.2, 1.2) }; } else { const n = { '1b': 1, '2b': 2, '3b': 3, hr: 4 }[kind]; const r = advance(n); res = { '1b': 'SINGLE', '2b': 'DOUBLE', '3b': 'TRIPLE', hr: 'HOME RUN!' }[kind] + (r ? ' · ' + r + ' run' + (r > 1 ? 's' : '') : ''); flight = { t: 0, d: n * 70 + 60, a: rnd(-1.1, 1.1), hr: kind === 'hr' }; ab = { b: 0, s: 0 }; beep(kind === 'hr' ? 880 : 600, .15); }
    if (!flight && kind !== 'strike' && kind !== 'ball') flight = { t: 0, d: 60, a: kind === 'foul' ? 2.6 : 0 };
  }
  function judge(diff, zone) { const a = Math.abs(diff); if (!zone && a > .12) return 'ball'; if (a < .035) return Math.random() < .6 ? 'hr' : '3b'; if (a < .075) return Math.random() < .5 ? '2b' : 'hr'; if (a < .12) return Math.random() < .75 ? '1b' : 'out'; if (a < .18) return Math.random() < .55 ? 'foul' : 'out'; return 'strike'; }
  const G = {
    click(x, y) {
      if (phase === 'menu') { if (hit(x, y, btns.b50)) bet = 50; if (hit(x, y, btns.b200)) bet = 200; if (hit(x, y, btns.hm)) pick2 = 0; if (hit(x, y, btns.aw)) pick2 = 1; if (hit(x, y, btns.watch)) { if (!host.take(bet)) { msg = 'Not enough cash for that bet.'; mt = 2; return; } mode = 'watch'; G.begin(); } if (hit(x, y, btns.play)) { mode = 'play'; G.begin(); } }
      else if (phase === 'play' && human() && pitch && swing < 0 && !res) { swing = pitch.t - pitch.dur; beep(400, .05, 'square'); }
      else if (phase === 'end' && hit(x, y, { x: 300, y: 330, w: 200, h: 50 })) phase = 'menu';
    },
    key(k) { if (k === ' ' && phase === 'play' && human() && pitch && swing < 0 && !res) { swing = pitch.t - pitch.dur; beep(400, .05, 'square'); } },
    begin() { phase = 'play'; inning = 1; top = true; outs = 0; bases = [0, 0, 0]; sc = [0, 0]; ab = { b: 0, s: 0 }; msg = 'Play ball! ' + game.away + ' at ' + game.home; mt = 3; waitT = 1; pitch = null; },
    half() { outs = 0; bases = [0, 0, 0]; ab = { b: 0, s: 0 }; if (top) top = false; else { top = true; inning++; } if (inning > INN) { G.finish(); return; } phase = 'play'; pitch = null; waitT = 1; msg = (top ? 'Top' : 'Bottom') + ' of inning ' + inning; mt = 2; },
    finish() { phase = 'end'; const w = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1; let pay = 0; if (mode === 'watch') { if (w === pick2) { pay = bet * 2; host.give(pay); host.win(); } else if (w < 0) host.give(bet); G.res = (w < 0 ? 'TIE · bet returned' : (w ? game.away : game.home) + ' win') + (w === pick2 ? ' · you won $' + pay : ''); } else { if (w === 0) { pay = 400; host.give(pay); host.win(); } G.res = w < 0 ? 'TIE' : w === 0 ? 'YOUR TEAM WINS · +$400' : 'Your team lost.'; } },
    update(dt) {
      if (mt > 0) mt -= dt; if (phase !== 'play') return; if (rt > 0) { rt -= dt; if (flight) flight.t += dt; if (rt <= 0 && phase === 'play') { pitch = null; flight = null; res = ''; waitT = .5; } return; } if (waitT > 0) { waitT -= dt; return; }
      if (!pitch) { newPitch(); return; } pitch.t += dt; const diff = swing >= 0 ? swing : 0;
      if (human()) { if (swing >= 0 && !res) { result(judge(swing, pitch.zone)); } else if (pitch.t > pitch.dur + .2 && !res) { result(pitch.zone ? 'strike' : 'ball'); } }
      else if (pitch.t >= pitch.dur && !res) { const take = !pitch.zone && Math.random() < .6; if (take) result('ball'); else result(judge(pitch.auto, pitch.zone)); }
    },
    done: () => false,
    draw(g, t, inp) {
      g.fillStyle = '#0c1420'; g.fillRect(0, 0, MW, MH);
      if (phase === 'menu') {
        g.fillStyle = '#ffe45e'; g.font = '900 30px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText('RAGDOLL STADIUM · BASEBALL', 400, 80); g.fillStyle = col[0]; g.fillText(game.home, 220, 140); g.fillStyle = '#fff'; g.fillText('vs', 400, 140); g.fillStyle = col[1]; g.fillText(game.away, 580, 140);
        btn(g, btns.watch, 'WATCH + BET', false); btn(g, btns.play, 'PLAY (you bat for home)', false, '#2a5ac8'); g.fillStyle = '#9fb6cc'; g.font = '14px Rajdhani,Arial'; g.fillText('Bet pays 2x if your team wins · 3 innings', 250, 300); btn(g, btns.b50, '$50', bet === 50, '#444'); btn(g, btns.b200, '$200', bet === 200, '#444'); btn(g, btns.hm, 'HOME', pick2 === 0, col[0]); btn(g, btns.aw, 'AWAY', pick2 === 1, col[1]); g.fillStyle = '#fff'; g.fillText(msg, 400, 410); g.fillStyle = '#7b8da0'; g.fillText('Batting: click or SPACE as the ball reaches the plate. Perfect timing = home run. Ignore balls outside the zone.', 400, 450); return;
      }
      g.fillStyle = '#2e6a38'; g.fillRect(0, 62, MW, MH - 62); g.fillStyle = '#b98b52'; g.beginPath(); g.moveTo(400, 440); g.lineTo(130, 230); g.lineTo(400, 70); g.lineTo(670, 230); g.closePath(); g.fillStyle = '#245a2e'; g.fill(); g.fillStyle = '#c4975a'; g.beginPath(); g.moveTo(400, 420); g.lineTo(200, 250); g.lineTo(400, 110); g.lineTo(600, 250); g.closePath(); g.fill(); g.fillStyle = '#3a8a45'; g.beginPath(); g.moveTo(400, 400); g.lineTo(235, 255); g.lineTo(400, 140); g.lineTo(565, 255); g.closePath(); g.fill();
      const B = [[565, 255], [400, 140], [235, 255]]; B.forEach((b, i) => { g.fillStyle = bases[i] ? '#ffe45e' : '#fff'; g.save(); g.translate(b[0], b[1]); g.rotate(Math.PI / 4); g.fillRect(-8, -8, 16, 16); g.restore(); }); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(392, 410); g.lineTo(408, 410); g.lineTo(408, 422); g.lineTo(400, 428); g.lineTo(392, 422); g.fill(); g.fillStyle = '#c4975a'; g.beginPath(); g.arc(400, 290, 18, 0, TAU); g.fill();
      g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(400, 285, 9, 0, TAU); g.fill();
      // strike zone
      const zx = 372, zy = 340, zw = 56, zh = 60; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(zx, zy, zw, zh);
      // batter + bat
      const sw = swing >= 0 ? Math.min(1, (pitch ? pitch.t : 0) - (pitch ? pitch.dur : 0) - swing + .25) : -1; g.fillStyle = top ? col[1] : col[0]; g.beginPath(); g.arc(340, 392, 12, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#d9b27a'; g.lineWidth = 6; g.beginPath(); const ba = swing >= 0 ? -1.2 + (1 - Math.max(0, Math.min(1, sw * 4))) * 0 + Math.min(1, ((pitch ? pitch.t : 0) - (pitch ? pitch.dur : 0) - swing + .05) * 8) * 2.6 : -1.1; g.moveTo(340, 392); g.lineTo(340 + Math.cos(ba) * 42, 392 + Math.sin(ba) * 42); g.stroke();
      if (pitch && !res) { const k = pitch.t / pitch.dur, x = 400 + (pitch.px * 24 + pitch.curve) * Math.sin(Math.min(1, k) * Math.PI * .5) * (pitch.zone ? 0 : 1) + (pitch.zone ? pitch.px * 16 * k : 0), y = 290 + (zy + zh / 2 - 290 + (pitch.zone ? pitch.py * 20 : 40 * Math.sign(pitch.py || 1) + 20) * 1) * Math.min(1, k), r = 3 + 10 * Math.min(1, k); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + r, r, r / 2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#c33'; g.lineWidth = 1; g.stroke(); if (k > .7 && k < 1.05 && human() && swing < 0) { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '900 24px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText('SWING!', 400, 470); } }
      if (flight) { const f = flight, k = Math.min(1, f.t / .9), x = 400 + Math.sin(f.a) * f.d * 2.2 * k, y = 400 - Math.cos(f.a) * f.d * 2.2 * k - Math.sin(k * Math.PI) * 60; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6 - k * 2, 0, TAU); g.fill(); }
      g.fillStyle = '#05080e'; g.fillRect(0, 0, MW, 62); g.fillStyle = col[1]; g.font = '900 20px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText(game.away + '  ' + sc[1], 30, 28); g.fillStyle = col[0]; g.fillText(game.home + '  ' + sc[0], 30, 52); g.fillStyle = '#fff'; g.textAlign = 'right'; g.font = '700 16px Rajdhani,Arial'; g.fillText((top ? '▲ ' : '▼ ') + inning + '/' + INN + '   OUTS ' + outs + '   B ' + ab.b + ' S ' + ab.s, 770, 28); g.fillStyle = '#9fb6cc'; g.font = '13px Rajdhani,Arial'; g.fillText(mode === 'watch' ? 'bet $' + bet + ' on ' + (pick2 ? game.away : game.home) : (human() ? 'YOU ARE BATTING' : 'Away team is batting'), 770, 52);
      if (res) { g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(200, 100, 400, 46); g.fillStyle = '#ffe45e'; g.font = '900 26px Rajdhani,Arial'; g.fillText(res, 400, 134); }
      if (mt > 0 && !res) { g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 20px Rajdhani,Arial'; g.fillText(msg, 400, 130); }
      if (phase === 'end') { g.fillStyle = 'rgba(0,0,0,.78)'; g.fillRect(0, 200, 800, 190); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 28px Rajdhani,Arial'; g.fillText('FINAL ' + sc[1] + ' (away) - ' + sc[0] + ' (home)', 400, 250); g.fillStyle = '#7CFF8A'; g.font = '700 20px Rajdhani,Arial'; g.fillText(G.res, 400, 290); btn(g, { x: 300, y: 330, w: 200, h: 50 }, 'BACK TO MENU', false); }
    }
  };
  runModal('🏟 STADIUM · BASEBALL', G, host);
}
