// VIP room games: interactive dice, slot machine and 9-ball pool. Each runs in the shared modal (modal.js).
import { MW, MH, runModal, hit, btn, beep } from './modal.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pickW = a => a[Math.random() * a.length | 0];
const felt = (g, c1, c2) => { const q = g.createRadialGradient(MW / 2, MH / 2, 40, MW / 2, MH / 2, 520); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, MW, MH); };
const hud = (g, h, extra = '') => { g.fillStyle = '#7CFF8A'; g.font = '700 22px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText('CASH $' + h.cash().toLocaleString('en-US') + extra, 18, 30); };

// ---------------------------------------------------------------- DICE
function pips(g, x, y, s, v, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#f7f3ea'; g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * .18); g.fill(); g.stroke();
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
  g.fillStyle = v === 1 ? '#d22' : '#111'; for (const [a, b] of P) { g.beginPath(); g.arc(a * s * .27, b * s * .27, s * .075, 0, TAU); g.fill(); } g.restore();
}
export function playDice(host) {
  const NM = ['Vinny', 'Mags', 'Big Sal', 'Duchess', 'Ronnie', 'Tilly'];
  const seats = [{ nm: 'You', x: 400, y: 440 }, { nm: pickW(NM), x: 130, y: 250 }, { nm: pickW(NM.filter(n => n)), x: 400, y: 80 }, { nm: pickW(NM), x: 670, y: 250 }];
  let bet = 100, phase = 'bet', turn = 0, dice = [], res = [], msg = 'Pick a bet, then throw. Highest two-dice total takes the pot.', wait = 0, chips = [], lastBet = 0;
  const bets = [50, 200, 500].map((b, i) => ({ x: 270 + i * 90, y: 470, w: 80, h: 36, b })), roll = { x: 610, y: 465, w: 150, h: 44 };
  const throwDice = i => { const s = seats[i]; const tx = 400 + rnd(-60, 60), ty = 260 + rnd(-30, 30), d = Math.hypot(tx - s.x, ty - s.y); dice = [0, 1].map(k => ({ x: s.x + k * 16, y: s.y, vx: (tx - s.x) / d * rnd(380, 520) + rnd(-40, 40), vy: (ty - s.y) / d * rnd(380, 520) + rnd(-40, 40), rot: rnd(0, 6), vr: rnd(-18, 18), val: 1 + Math.random() * 6 | 0, fin: 1 + Math.random() * 6 | 0, t: 0, done: 0 })); beep(180, .08, 'square'); };
  const G = {
    init() { },
    click(x, y) { if (phase === 'bet') { for (const b of bets) if (hit(x, y, b)) bet = b.b; if (hit(x, y, roll)) G.start(); } else if (phase === 'end' && hit(x, y, roll)) { phase = 'bet'; msg = 'Place your bet.'; res = []; dice = []; } },
    key(k) { if (k === ' ' || k === 'enter') G.click(roll.x + 1, roll.y + 1); },
    start() { if (!host.take(bet)) { msg = 'Not enough cash for that bet.'; return; } lastBet = bet; phase = 'roll'; turn = 0; res = []; throwDice(0); msg = 'Rolling…'; },
    update(dt) {
      if (phase !== 'roll') return; if (wait > 0) { wait -= dt; if (wait <= 0) { turn++; if (turn >= 4) G.finish(); else throwDice(turn); } return; }
      let all = true; for (const d of dice) {
        if (d.done) continue; all = false; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; const f = Math.pow(.02, dt); d.vx *= f; d.vy *= f; d.vr *= f;
        if (d.x < 255 || d.x > 545) { d.vx *= -.6; d.x = Math.max(255, Math.min(545, d.x)); beep(300, .03, 'square', .02); } if (d.y < 170 || d.y > 350) { d.vy *= -.6; d.y = Math.max(170, Math.min(350, d.y)); beep(300, .03, 'square', .02); }
        if (d.t < 1.2) d.val = 1 + Math.random() * 6 | 0; else if (Math.hypot(d.vx, d.vy) < 14 || d.t > 1.8) { d.done = 1; d.val = d.fin; d.vx = d.vy = d.vr = 0; }
      }
      if (all && dice.every(d => d.done)) { res[turn] = dice[0].val + dice[1].val; res[turn + 100] = dice.map(d => d.val); wait = .9; }
    },
    finish() {
      const top = Math.max(...res.slice(0, 4)), wn = res.slice(0, 4).filter(x => x === top).length;
      if (res[0] === top) { const gain = Math.round(lastBet * 3 / wn); host.give(gain); host.win(); msg = 'YOU WIN $' + gain + (wn > 1 ? ' (split)' : '') + '!'; for (let i = 0; i < 40; i++) chips.push({ x: 400, y: 260, vx: rnd(-300, 300), vy: rnd(-400, -80), t: 0 }); beep(660, .15); setTimeout(() => beep(880, .2), 150); }
      else { msg = seats[res.indexOf(top)].nm + ' takes the pot. -$' + lastBet; beep(120, .3, 'sawtooth'); } phase = 'end';
    },
    draw(g, t) {
      felt(g, '#0f6b3a', '#06301a'); g.strokeStyle = '#5a3a1a'; g.lineWidth = 16; g.beginPath(); g.roundRect(240, 160, 320, 200, 24); g.stroke(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.roundRect(248, 168, 304, 184, 18); g.fill();
      hud(g, host);
      seats.forEach((s, i) => { g.fillStyle = i === turn && phase === 'roll' ? '#ffd23f' : '#223'; g.beginPath(); g.arc(s.x, s.y + (i === 0 ? 30 : i === 2 ? -30 : 0), 28, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '700 16px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(s.nm, s.x, s.y + (i === 0 ? 60 : i === 2 ? -45 : 48)); if (res[i] != null) { g.fillStyle = '#ffe45e'; g.font = '900 26px Rajdhani,Arial'; g.fillText(res[i], s.x, s.y + (i === 0 ? 38 : i === 2 ? -22 : 6)); } });
      for (const d of dice) pips(g, d.x, d.y, 34, d.val, d.rot);
      for (const c of chips) { c.t += .016; c.x += c.vx * .016; c.y += c.vy * .016; c.vy += 14; g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(c.x, c.y, 7, 0, TAU); g.fill(); } chips = chips.filter(c => c.y < MH + 20);
      g.fillStyle = '#fff'; g.font = '700 22px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(msg, 400, 410 - (phase === 'roll' ? 0 : 0));
      if (phase === 'bet') { bets.forEach(b => btn(g, b, '$' + b.b, bet === b.b)); btn(g, roll, 'THROW ($' + bet + ')', false); } else if (phase === 'end') btn(g, roll, 'PLAY AGAIN', false);
    }
  };
  runModal('🎲 HIGH ROLLER DICE', G, host);
}

// ---------------------------------------------------------------- SLOTS
const SYM = [
  (g, s) => { g.strokeStyle = '#3a8a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -s * .1); g.quadraticCurveTo(s * .15, -s * .45, s * .25, -s * .4); g.moveTo(0, -s * .1); g.quadraticCurveTo(-s * .1, -s * .4, -s * .25, -s * .38); g.stroke(); g.fillStyle = '#e0202a'; for (const x of [-.2, .2]) { g.beginPath(); g.arc(x * s, s * .15, s * .22, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x * s - 5, s * .08, s * .06, 0, TAU); g.fill(); g.fillStyle = '#e0202a'; } },
  (g, s) => { g.fillStyle = '#ffe14d'; g.strokeStyle = '#b99a00'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, s * .4, s * .28, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#e8c800'; g.beginPath(); g.arc(s * .38, 0, s * .06, 0, TAU); g.fill(); },
  (g, s) => { g.fillStyle = '#ffd23f'; g.strokeStyle = '#a07a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(-s * .3, s * .25); g.quadraticCurveTo(-s * .3, -s * .35, 0, -s * .38); g.quadraticCurveTo(s * .3, -s * .35, s * .3, s * .25); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c99a00'; g.beginPath(); g.arc(0, s * .33, s * .08, 0, TAU); g.fill(); },
  (g, s) => { g.fillStyle = '#111'; g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.roundRect(-s * .42, -s * .22, s * .84, s * .44, 6); g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.font = '900 ' + s * .3 + 'px Impact,sans-serif'; g.textAlign = 'center'; g.fillText('BAR', 0, s * .1); },
  (g, s) => { g.fillStyle = '#e0202a'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.font = '900 ' + s * .9 + 'px Impact,sans-serif'; g.textAlign = 'center'; g.strokeText('7', 0, s * .3); g.fillText('7', 0, s * .3); }
];
const MULT = [5, 8, 15, 30, 100], WEIGHTS = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 4];
export const slotMult = ix => ix[0] === ix[1] && ix[1] === ix[2] ? MULT[ix[0]] : ix.filter(i => i === 0).length === 2 ? 1 : 0;
export function playSlots(host) {
  let bet = 20, pos = [0, 0, 0], spd = [0, 0, 0], target = [null, null, null], hold = [0, 0, 0], state = 'idle', t = 0, msg = 'Pull the lever or press SPACE.', coins = [], lever = 0, win = 0, cur = [0, 0, 0], want = [null, null, null], stopped = [0, 0, 0];
  const bets = [20, 100, 500].map((b, i) => ({ x: 120 + i * 85, y: 440, w: 75, h: 38, b })), holds = [0, 1, 2].map(i => ({ x: 215 + i * 130, y: 372, w: 90, h: 30, i, fs: 15 })), lev = { x: 640, y: 170, w: 50, h: 150 };
  const G = {
    click(x, y) { if (state !== 'idle') return; for (const b of bets) if (hit(x, y, b)) bet = b.b; for (const h of holds) if (hit(x, y, h)) { if (hold[h.i]) hold[h.i] = 0; else if (hold.filter(Boolean).length < 2) hold[h.i] = 1; } if (hit(x, y, lev)) G.spin(); },
    key(k) { if (k === ' ' || k === 'enter') G.spin(); },
    spin() {
      if (state !== 'idle') return; const cost = Math.round(bet * (1 + .5 * hold.filter(Boolean).length)); if (!host.take(cost)) { msg = 'Not enough cash.'; return; }
      msg = 'Spinning… (cost $' + cost + ')'; state = 'spin'; t = 0; lever = 1; win = 0; target = cur.map((c, i) => hold[i] ? c : pickW(WEIGHTS)); target.forEach((v, i) => { spd[i] = 16; want[i] = null; stopped[i] = 0; }); beep(200, .15, 'square');
    },
    update(dt) {
      lever = Math.max(0, lever - dt * 2.5); if (state !== 'spin') return; t += dt;
      for (let i = 0; i < 3; i++) {
        if (hold[i] || stopped[i]) continue;
        if (t < .9 + i * .55) { pos[i] += spd[i] * dt; continue; }
        if (want[i] == null) { let w = Math.ceil(pos[i]) + 5; while (((w % 5) + 5) % 5 !== target[i]) w++; want[i] = w; }
        pos[i] += (want[i] - pos[i]) * Math.min(1, dt * 8) + .02; if (want[i] - pos[i] < .03) { pos[i] = want[i]; stopped[i] = 1; cur[i] = target[i]; beep(300 + i * 80, .06, 'square'); }
      }
      if ([0, 1, 2].every(i => hold[i] || stopped[i])) { state = 'idle'; hold = [0, 0, 0]; const m = slotMult(cur); win = bet * m; if (m) { host.give(win); host.win(); msg = m > 1 ? 'JACKPOT x' + m + '! +$' + win : 'Two cherries: bet back'; if (m > 1) { for (let i = 0; i < 60; i++) coins.push({ x: 400, y: 250, vx: rnd(-260, 260), vy: rnd(-420, -100) }); beep(880, .2); setTimeout(() => beep(1320, .3), 200); } } else msg = 'No luck. Pull again!'; }
    },
    draw(g, t2) {
      felt(g, '#3a0a3f', '#12031a'); hud(g, host); g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.shadowColor = '#ff9a00'; g.shadowBlur = 20; g.beginPath(); g.roundRect(150, 60, 500, 300, 24); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#0a0a12'; g.fillRect(166, 76, 468, 268);
      for (let i = 0; i < 3; i++) {
        const cx = 235 + i * 165; g.save(); g.beginPath(); g.rect(cx - 70, 86, 140, 248); g.clip(); g.fillStyle = '#f4f0e6'; g.fillRect(cx - 70, 86, 140, 248);
        const p = pos[i], base = Math.floor(p), fr = p - base; for (let k = -2; k <= 2; k++) { const idx = (((base + k) % 5) + 5) % 5, y = 210 + (k + fr) * 90; g.save(); g.translate(cx, y); SYM[idx](g, 74); g.restore(); }
        const sh = g.createLinearGradient(0, 86, 0, 334); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(.3, 'rgba(0,0,0,0)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(cx - 70, 86, 140, 248); g.restore();
        if (hold[i]) { g.fillStyle = 'rgba(255,210,63,.25)'; g.fillRect(cx - 70, 86, 140, 248); }
      }
      g.strokeStyle = 'rgba(255,40,40,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(166, 210); g.lineTo(634, 210); g.stroke();
      holds.forEach(h => btn(g, h, hold[h.i] ? 'HELD' : 'HOLD (+50%)', hold[h.i], '#444')); bets.forEach(b => btn(g, b, '$' + b.b, bet === b.b));
      g.strokeStyle = '#aaa'; g.lineWidth = 8; g.beginPath(); g.moveTo(665, 320); g.lineTo(665, 250 + lever * 70 - 60 * (1 - lever)); g.stroke(); g.fillStyle = '#e0202a'; g.beginPath(); g.arc(665, 180 + lever * 120, 20, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '700 12px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText('PULL', 665, 340);
      g.fillStyle = '#fff'; g.font = '700 22px Rajdhani,Arial'; g.fillText(msg, 400, 432); g.textAlign = 'left'; g.font = '14px Rajdhani,Arial'; g.fillStyle = '#b9a8ff'; MULT.forEach((m, i) => { g.save(); g.translate(560 + (i % 2) * 120, 450 + Math.floor(i / 2) * 22); g.scale(.25, .25); SYM[i](g, 74); g.restore(); g.fillText('×' + m, 575 + (i % 2) * 120, 455 + Math.floor(i / 2) * 22); });
      for (const c of coins) { c.x += c.vx * .016; c.y += c.vy * .016; c.vy += 16; g.fillStyle = '#ffd23f'; g.strokeStyle = '#a07a00'; g.beginPath(); g.ellipse(c.x, c.y, 8, 8 * Math.abs(Math.cos(c.x / 10)), 0, 0, TAU); g.fill(); g.stroke(); } coins = coins.filter(c => c.y < MH + 20);
    }
  };
  runModal('🎰 LUCKY 777', G, host);
}

// ---------------------------------------------------------------- POOL (9-ball vs the house)
export function playPool(host) {
  const X0 = 100, Y0 = 110, TW = 600, TH = 300, R = 9, PR = 17, CL = ['#f2d41a', '#1c4fd1', '#d62828', '#6a2fa0', '#f28a1a', '#1b8a3a', '#8a1c1c', '#111', '#f2d41a'];
  const POCK = [[X0, Y0], [X0 + TW / 2, Y0 - 4], [X0 + TW, Y0], [X0, Y0 + TH], [X0 + TW / 2, Y0 + TH + 4], [X0 + TW, Y0 + TH]];
  let balls = [], phase = 'bet', turn = 0, bet = 50, msg = 'Pick a stake. You shoot first.', power = 0, charging = false, first = null, potted = [], lowest = 1, handBall = false, aiT = 0, won = null, shotBy = 0;
  const bets = [50, 200].map((b, i) => ({ x: 300 + i * 100, y: 450, w: 90, h: 38, b })), go = { x: 520, y: 450, w: 150, h: 38 };
  const rack = () => {
    balls = [{ n: 0, x: X0 + TW * .25, y: Y0 + TH / 2, vx: 0, vy: 0, in: 0 }]; const mid = [2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5), rows = [1, 2, 3, 2, 1], hx = X0 + TW * .72; let k = 0;
    rows.forEach((n, r) => { for (let j = 0; j < n; j++) { const num = r === 0 ? 1 : (r === 2 && j === 1) ? 9 : mid[k++]; balls.push({ n: num, x: hx + r * R * 1.75, y: Y0 + TH / 2 + (j - (n - 1) / 2) * R * 2.05, vx: 0, vy: 0, in: 0 }); } });
  };
  const live = () => balls.filter(b => !b.in), cue = () => balls[0], moving = () => live().some(b => Math.hypot(b.vx, b.vy) > 1);
  const lowN = () => Math.min(...balls.filter(b => b.n && !b.in).map(b => b.n));
  const shoot = (ang, p, who) => { const c = cue(); c.vx = Math.cos(ang) * p * 950; c.vy = Math.sin(ang) * p * 950; first = null; potted = []; lowest = lowN(); shotBy = who; phase = 'roll'; beep(220, .05, 'square', .06); };
  const place = (x, y) => { const c = cue(); x = Math.max(X0 + R, Math.min(X0 + TW - R, x)); y = Math.max(Y0 + R, Math.min(Y0 + TH - R, y)); if (live().some(b => b !== c && Math.hypot(b.x - x, b.y - y) < R * 2)) return false; c.x = x; c.y = y; c.in = 0; c.vx = c.vy = 0; return true; };
  const step = dt => {
    const L = live(); for (const b of L) { b.x += b.vx * dt; b.y += b.vy * dt; const s = Math.hypot(b.vx, b.vy); if (s > 0) { const ns = Math.max(0, s - (22 + s * .5) * dt); b.vx *= ns / s; b.vy *= ns / s; if (ns < 5) b.vx = b.vy = 0; } }
    for (const b of L) { for (const p of POCK) if (Math.hypot(b.x - p[0], b.y - p[1]) < PR) { b.in = 1; b.vx = b.vy = 0; if (b.n) potted.push(b.n); beep(140, .1, 'triangle', .06); break; } if (b.in) continue; if (b.x < X0 + R) { b.x = X0 + R; b.vx = Math.abs(b.vx) * .85; } if (b.x > X0 + TW - R) { b.x = X0 + TW - R; b.vx = -Math.abs(b.vx) * .85; } if (b.y < Y0 + R) { b.y = Y0 + R; b.vy = Math.abs(b.vy) * .85; } if (b.y > Y0 + TH - R) { b.y = Y0 + TH - R; b.vy = -Math.abs(b.vy) * .85; } }
    const A = live(); for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      const a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R * 2 || d === 0) continue; const nx = dx / d, ny = dy / d, ov = R * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; b.vx -= rv * nx; b.vy -= rv * ny; if (first == null && (a.n === 0 || b.n === 0)) first = a.n === 0 ? b.n : a.n; if (-rv > 60) beep(500 + Math.random() * 200, .02, 'square', .03); }
    }
  };
  const settle = () => {
    const who = shotBy, c = cue(); let foul = false; if (c.in) foul = true; if (first == null || first !== lowest) foul = true;
    const nine = balls.find(b => b.n === 9);
    if (nine.in) { if (foul) { nine.in = 0; nine.x = X0 + TW * .72; nine.y = Y0 + TH / 2; nine.vx = nine.vy = 0; msg = (who ? 'Foul on the house · 9 re-spotted' : 'Foul! 9-ball re-spotted'); } else { won = who === 0; phase = 'end'; const pay = bet * 2; if (won) { host.give(pay); host.win(); } msg = won ? 'You sank the 9! +$' + pay : 'The house sank the 9. -$' + bet; return; } }
    let next = foul || !potted.length ? 1 - who : who; if (foul) { msg = (who ? 'House fouls' : 'Foul') + ' · ball in hand for ' + (next ? 'the house' : 'you'); handBall = true; if (c.in) { c.in = 0; c.x = X0 + TW * .25; c.y = Y0 + TH / 2; } } else if (potted.length) msg = (who ? 'House' : 'You') + ' pot' + (who ? 's' : '') + ' ' + potted.join(', ') + ' · shoots again'; else msg = next ? 'House to shoot' : 'Your shot'; if (handBall && next === 1) { for (let i = 0; i < 40 && !place(rnd(X0 + 30, X0 + TW * .4), rnd(Y0 + 20, Y0 + TH - 20)); i++); handBall = false; }
    turn = next; phase = 'aim'; aiT = 1;
  };
  const aiShoot = () => {
    const c = cue(), t = balls.find(b => b.n === lowN() && !b.in); let best = null;
    for (const p of POCK) { const dx = p[0] - t.x, dy = p[1] - t.y, d = Math.hypot(dx, dy), gx = t.x - dx / d * R * 2, gy = t.y - dy / d * R * 2, ang = Math.atan2(gy - c.y, gx - c.x), cutA = Math.abs(((Math.atan2(t.y - c.y, t.x - c.x) - Math.atan2(dy, dx)) + 3 * Math.PI) % TAU - Math.PI), dist = Math.hypot(gx - c.x, gy - c.y) + d; if (cutA < 1.1 && (!best || dist < best.dist)) best = { ang, dist }; }
    const ang = (best ? best.ang : Math.atan2(t.y - c.y, t.x - c.x)) + rnd(-.035, .035); shoot(ang, Math.min(1, .35 + (best ? best.dist : 300) / 800 + rnd(0, .15)), 1);
  };
  const G = {
    click(x, y) {
      if (phase === 'bet') { for (const b of bets) if (hit(x, y, b)) bet = b.b; if (hit(x, y, go)) { if (!host.take(bet)) { msg = 'Not enough cash.'; return; } rack(); phase = 'aim'; turn = 0; msg = 'Your break. Hold the mouse to charge, release to shoot.'; } return; }
      if (phase === 'end') { if (hit(x, y, go)) { phase = 'bet'; msg = 'Pick a stake.'; } return; }
      if (phase === 'aim' && turn === 0) { if (handBall) { if (place(x, y)) { handBall = false; msg = 'Cue ball placed.'; } return; } charging = true; power = 0; }
    },
    up(x, y) { if (charging && phase === 'aim' && turn === 0) { charging = false; if (power > .05) { const c = cue(); shoot(Math.atan2(y - c.y, x - c.x), power, 0); } } charging = false; },
    canLeave() { return phase !== 'roll'; },
    update(dt, inp) {
      if (phase === 'roll') { for (let i = 0; i < 4; i++) step(dt / 4); if (!moving()) { live().forEach(b => b.vx = b.vy = 0); settle(); } }
      else if (phase === 'aim' && turn === 1 && !handBall) { aiT -= dt; if (aiT <= 0) aiShoot(); }
      if (charging) power = Math.min(1, power + dt * .9);
    },
    draw(g, t, inp) {
      felt(g, '#20140b', '#0a0604'); hud(g, host, phase === 'bet' ? '' : ' · stake $' + bet);
      g.fillStyle = '#5a3217'; g.beginPath(); g.roundRect(X0 - 34, Y0 - 34, TW + 68, TH + 68, 22); g.fill(); g.fillStyle = '#146b3a'; g.fillRect(X0, Y0, TW, TH); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(X0, Y0, TW, TH);
      g.fillStyle = '#050505'; for (const p of POCK) { g.beginPath(); g.arc(p[0], p[1], PR, 0, TAU); g.fill(); }
      for (const b of live()) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(b.x + 2, b.y + 3, R, 0, TAU); g.fill(); g.fillStyle = b.n ? CL[b.n - 1] : '#fff'; g.beginPath(); g.arc(b.x, b.y, R, 0, TAU); g.fill(); if (b.n > 8) { g.fillStyle = '#fff'; g.fillRect(b.x - R, b.y - 3, R * 2, 6); g.fillStyle = CL[8]; g.save(); g.beginPath(); g.arc(b.x, b.y, R, 0, TAU); g.clip(); g.fillStyle = '#fff'; g.fillRect(b.x - R, b.y - 4, R * 2, 8); g.restore(); } if (b.n) { g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 4, 0, TAU); g.fill(); g.fillStyle = '#000'; g.font = '700 7px Arial'; g.textAlign = 'center'; g.fillText(b.n, b.x, b.y + 2.5); } g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(b.x - 3, b.y - 3, 2, 0, TAU); g.fill(); }
      if (phase === 'aim' && turn === 0) {
        const c = cue(); if (handBall) { g.strokeStyle = '#ffd23f'; g.setLineDash([4, 4]); g.beginPath(); g.arc(inp.mx, inp.my, R, 0, TAU); g.stroke(); g.setLineDash([]); }
        else { const a = Math.atan2(inp.my - c.y, inp.mx - c.x), ca = Math.cos(a), sa = Math.sin(a); let d = 900, hb = null; for (const b of live()) { if (b === c) continue; const px = b.x - c.x, py = b.y - c.y, pr = px * ca + py * sa; if (pr < 0) continue; const perp = Math.abs(-px * sa + py * ca); if (perp < R * 2) { const dd = pr - Math.sqrt(4 * R * R - perp * perp); if (dd < d) { d = dd; hb = b; } } } for (const [wx, wd] of [[ca > 0 ? (X0 + TW - R - c.x) / ca : ca < 0 ? (X0 + R - c.x) / ca : 1e9, 0], [sa > 0 ? (Y0 + TH - R - c.y) / sa : sa < 0 ? (Y0 + R - c.y) / sa : 1e9, 0]]) d = Math.min(d, wx);
          g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + ca * d, c.y + sa * d); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(c.x + ca * d, c.y + sa * d, R, 0, TAU); g.stroke();
          const pull = charging ? power * 50 : 0; g.strokeStyle = '#d9b27a'; g.lineWidth = 5; g.beginPath(); g.moveTo(c.x - ca * (R + 6 + pull), c.y - sa * (R + 6 + pull)); g.lineTo(c.x - ca * (R + 220 + pull), c.y - sa * (R + 220 + pull)); g.stroke(); g.lineWidth = 1;
          g.fillStyle = '#111'; g.fillRect(100, 66, 200, 14); g.fillStyle = power > .8 ? '#e33' : '#7CFF8A'; g.fillRect(100, 66, 200 * power, 14); g.fillStyle = '#fff'; g.font = '14px Rajdhani,Arial'; g.textAlign = 'left'; g.fillText('POWER', 306, 78); }
      }
      g.fillStyle = '#fff'; g.font = '700 20px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(msg, 400, 440); g.font = '14px Rajdhani,Arial'; g.fillStyle = '#b9a8ff'; g.fillText(phase === 'aim' ? (turn === 0 ? 'YOUR SHOT · hit the lowest ball first · pot the 9 to win' : 'HOUSE IS SHOOTING…') : '', 400, 470);
      if (phase === 'bet') { bets.forEach(b => btn(g, b, '$' + b.b, bet === b.b)); btn(g, go, 'RACK UP', false); } else if (phase === 'end') btn(g, go, 'PLAY AGAIN', false);
    }
  };
  runModal('🎱 9-BALL · VIP TABLE', G, host);
}
