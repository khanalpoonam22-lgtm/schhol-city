// Fishing: cast -> wait -> bite -> reel (tension mini-game) -> catch. Pure logic + drawing; the host wires input.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const FISH = {
  river: [['Minnow', 8, .1, '#9fb4c4', 30, .25], ['Perch', 18, .5, '#7fae5c', 28, .35], ['Bass', 38, 1.8, '#5d8f4a', 20, .55], ['Catfish', 60, 3.4, '#8a7a62', 12, .7], ['Old Boot', 1, .6, '#6b4b2a', 10, .1]],
  ocean: [['Mackerel', 26, .8, '#4a90c4', 30, .3], ['Snapper', 50, 2.2, '#d9534f', 24, .5], ['Tuna', 120, 9, '#2f5d8c', 16, .7], ['Swordfish', 210, 22, '#6a7fa8', 9, .85], ['Marlin', 320, 40, '#2fa7d8', 4, .95], ['Old Boot', 1, .6, '#6b4b2a', 8, .1]]
};
export function fishAt(zone) { const L = FISH[zone], tot = L.reduce((s, f) => s + f[4], 0); let r = Math.random() * tot; for (const f of L) { if ((r -= f[4]) <= 0) return mk(f, zone); } return mk(L[0], zone); }
function mk(f, zone) { const wk = f[2] * rnd(.7, 1.35); return { name: f[0], kg: Math.round(wk * 10) / 10, value: Math.max(1, Math.round(f[1] * (.75 + wk / f[2] * .25))), col: f[3], pow: f[5], zone }; }
export function drawFish(g, x, y, len, col, ang = 0, wag = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); const w = len * .26;
  g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(-len * .5, 0); g.lineTo(-len * .72, -w * 1.1 + wag); g.lineTo(-len * .72, w * 1.1 + wag); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 0, len * .5, w, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(len * .04, w * .35, len * .36, w * .35, 0, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(len * .33, -w * .25, w * .3, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(len * .35, -w * .25, w * .15, 0, TAU); g.fill();
  g.restore();
}
export function createFishing(h) {
  const F = { st: 'idle', t: 0, tx: 0, ty: 0, ox: 0, oy: 0, bite: 0, prog: 0, ten: .5, pull: 0, pullT: 0, fish: null, hold: 0, slack: 0, snap: 0, zone: '', caught: 0, last: null, hook: 0, prev: 0, msg: '' };
  const ROD = { len: 40 };
  const rodPose = () => {
    const t = F.t, st = F.st; let th = -.45, bend = .25, L = [9, -3], R = [7, 4], fish = null, spin = 0;
    if (st === 'cast') { const k = t < .28 ? t / .28 : 1; if (t < .28) th = -.45 - k * 1.1; else th = -1.55 + clamp((t - .28) / .2) * 1.6; bend = t < .28 ? .5 : 1.4 - clamp((t - .28) / .3) * 1.1; L = [8 + (t > .28 ? 3 : 0), -3]; R = [6 + (t > .28 ? 4 : 0), 4]; }
    else if (st === 'wait') { th = -.12 + Math.sin(performance.now() / 700) * .03; bend = .5; L = [10, -2]; R = [7, 4]; }
    else if (st === 'bite') { const s = performance.now() / 1000; th = -.12 - .22 - Math.sin(s * 46) * .1; bend = 2.2; L = [10, -2]; R = [7, 4]; }
    else if (st === 'reel') { const s = performance.now() / 1000; spin = s * (F.hold ? 12 : 0); th = -.18 - F.ten * .35 + Math.sin(s * 30) * .02 * F.ten; bend = .8 + F.ten * 1.8; L = [11, -2]; R = [6 + Math.cos(spin) * 2.6, 4 + Math.sin(spin) * 2.6]; }
    else if (st === 'catch') { const k = Math.sin(clamp(t / 1.8) * Math.PI); th = -.9; bend = .3; L = [11, -4 - k * 3]; R = [12 + k * 2, 5 + k * 2]; fish = F.last; }
    return { th, bend, L, R, fish };
  };
  const tipLocal = p => { const d = [Math.cos(p.th), Math.sin(p.th)], n = [-d[1], d[0]]; const b = [7, 1]; return [b[0] + d[0] * ROD.len + n[0] * p.bend * ROD.len * .25, b[1] + d[1] * ROD.len + n[1] * p.bend * ROD.len * .25]; };
  const toWorld = (lx, ly) => { const a = h.P.a, c = Math.cos(a), s = Math.sin(a); return [h.P.x + lx * c - ly * s, h.P.y + lx * s + ly * c]; };
  F.pose = () => {
    const p = rodPose();
    return {
      L: p.L, R: p.R, lean: F.st === 'reel' ? F.ten * 1.2 : 0, held(g) {
        const d = [Math.cos(p.th), Math.sin(p.th)], n = [-d[1], d[0]], b = [7, 1];
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#2b1a0e'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(b[0] - d[0] * 7, b[1] - d[1] * 7);
        const N = 8; for (let i = 0; i <= N; i++) { const s = i / N; g.lineTo(b[0] + d[0] * ROD.len * s + n[0] * p.bend * ROD.len * .25 * s * s, b[1] + d[1] * ROD.len * s + n[1] * p.bend * ROD.len * .25 * s * s); if (i === 2) { g.stroke(); g.strokeStyle = '#7a5230'; g.lineWidth = 2; g.beginPath(); g.moveTo(b[0] + d[0] * ROD.len * s + n[0] * p.bend * ROD.len * .25 * s * s, b[1] + d[1] * ROD.len * s + n[1] * p.bend * ROD.len * .25 * s * s); } }
        g.stroke(); g.fillStyle = '#9aa7b3'; g.beginPath(); g.arc(b[0] + 2, b[1] + 3, 3, 0, TAU); g.fill(); g.strokeStyle = '#333'; g.lineWidth = .8; g.stroke();
        if (p.fish) drawFish(g, 18, -2, 15 + Math.min(20, p.fish.kg * 1.2), p.fish.col, -.4, Math.sin(performance.now() / 60) * 2);
        g.restore();
      }
    };
  };
  F.cancel = (why) => { if (F.st !== 'idle' && F.st !== 'catch' && why) h.toast(why); F.st = 'idle'; F.t = 0; };
  F.active = () => F.st !== 'idle';
  F.cast = (mx, my) => {
    const P = h.P; let dx = mx - P.x, dy = my - P.y, d = Math.hypot(dx, dy) || 1; d = clamp(d, 60, 300); let tx = P.x + dx / d * d, ty = P.y + dy / d * d;
    let z = h.water(tx, ty);
    if (!z) { // walk the line to find the first water tile
      for (let q = 60; q <= 300; q += 10) { const x = P.x + dx / (Math.hypot(dx, dy) || 1) * q, y = P.y + dy / (Math.hypot(dx, dy) || 1) * q; if (h.water(x, y)) { tx = x; ty = y; z = h.water(x, y); break; } }
    }
    if (!z) { h.toast('Aim your cast at the water (river or ocean)'); return; }
    if (z === 'ocean') ty = Math.min(ty, 2985);
    F.tx = tx + rnd(-8, 8); F.ty = ty + rnd(-8, 8); F.ox = P.x; F.oy = P.y; F.zone = z; F.st = 'cast'; F.t = 0; F.rip = [];
  };
  F.update = (ds, equipped, down) => {
    const P = h.P; const pressed = down && !F.prev; F.prev = down;
    if (!equipped || h.getV() || h.getIN()) { if (F.st !== 'idle') F.cancel(); return; }
    if (P.dead) { F.cancel(); return; }
    if (F.st !== 'idle' && F.st !== 'catch' && Math.hypot(P.x - F.ox, P.y - F.oy) > 10) F.cancel('You walked away · line reeled in');
    F.t += ds;
    switch (F.st) {
      case 'idle': if (pressed) F.cast(h.mouse().x, h.mouse().y); break;
      case 'cast': if (F.t > .28 && !F.splash) { F.splash = 1; h.splash(F.tx, F.ty); } if (F.t > .75) { F.st = 'wait'; F.t = 0; F.splash = 0; F.bite = rnd(2.2, 7); F.hook = 0; } break;
      case 'wait': if (pressed && F.t > .6) { F.cancel(); h.toast('You reel the line in'); break; } if (F.t > F.bite) { F.st = 'bite'; F.t = 0; F.fish = fishAt(F.zone); h.splash(F.tx, F.ty); h.beep(880, .08); } break;
      case 'bite': if (pressed) { F.st = 'reel'; F.t = 0; F.prog = .12; F.ten = .5; F.pull = 0; F.pullT = 0; F.slack = 0; F.snap = 0; F.hold = 0; h.toast('Hooked! Hold the mouse to reel · keep tension in the green'); h.beep(520, .1); } else if (F.t > 1.25) { F.st = 'wait'; F.t = 0; F.bite = rnd(2.5, 6); h.toast('It got away… wait for the next bite'); } break;
      case 'reel': {
        const f = F.fish; F.hold = down ? 1 : 0; F.pullT -= ds; if (F.pullT <= 0) { F.pullT = rnd(.35, 1.1); F.pull = Math.random() < .5 + f.pow * .2 ? rnd(.4, 1) * (.5 + f.pow) : -rnd(0, .3); }
        F.ten += ((F.hold ? .62 : -.55) + F.pull * .7 * (.55 + f.pow * .7)) * ds; F.ten = clamp(F.ten);
        const good = F.ten > .28 && F.ten < .74; F.prog += ds * (F.hold ? (good ? .2 : .06) : -.04) * (1.15 - f.pow * .45); F.prog = clamp(F.prog);
        if (F.ten > .96) F.snap += ds; else F.snap = Math.max(0, F.snap - ds * .6); if (F.ten < .06) F.slack += ds; else F.slack = Math.max(0, F.slack - ds * .6);
        if (Math.random() < .25) h.ripple(F.tx + (F.ox - F.tx) * F.prog * .9, F.ty + (F.oy - F.ty) * F.prog * .9);
        if (F.snap > .55) { F.cancel(); h.toast('SNAP! The line broke and the fish escaped'); h.beep(150, .25); }
        else if (F.slack > 1.6) { F.cancel(); h.toast('Too slack · the fish spat the hook'); }
        else if (F.prog >= 1) { F.st = 'catch'; F.t = 0; F.last = f; F.caught++; h.addFish(f); h.beep(660, .12); setTimeout(() => h.beep(990, .15), 120); }
        break;
      }
      case 'catch': if (F.t > 2.1) { F.st = 'idle'; F.t = 0; } break;
    }
  };
  F.bobber = () => { // world position + height
    if (F.st === 'cast') { const k = clamp((F.t - .28) / .45); const x = F.ox + (F.tx - F.ox) * k, y = F.oy + (F.ty - F.oy) * k; return { x, y, z: Math.sin(k * Math.PI) * 55 * (k > 0 ? 1 : 0), vis: F.t > .28 }; }
    if (F.st === 'reel') { const k = F.prog * .9; return { x: F.tx + (F.ox - F.tx) * k, y: F.ty + (F.oy - F.ty) * k, z: 0, vis: 1, dunk: 1 }; }
    if (F.st === 'wait' || F.st === 'bite') return { x: F.tx, y: F.ty + Math.sin(performance.now() / 500) * .8, z: 0, vis: 1, dunk: F.st === 'bite' ? Math.abs(Math.sin(performance.now() / 55)) : 0 };
    return null;
  };
  F.draw = g => {
    if (F.st === 'idle' || F.st === 'catch') return; const b = F.bobber(); if (!b || !b.vis) return;
    const tp = toWorld(...tipLocal(rodPose())), bx = b.x, by = b.y - b.z; const now = performance.now();
    // ripples
    if (F.st === 'wait' || F.st === 'bite' || F.st === 'reel') { g.save(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const k = ((now / 1400) + i / 3) % 1; g.globalAlpha = (1 - k) * (F.st === 'bite' ? .9 : .5); g.beginPath(); g.ellipse(b.x, b.y, 4 + k * (F.st === 'bite' ? 22 : 14), 2 + k * (F.st === 'bite' ? 12 : 8), 0, 0, TAU); g.stroke(); } g.restore(); }
    if (F.st === 'reel' && F.fish) { g.save(); g.globalAlpha = .55; const wob = Math.sin(now / 70) * (4 + F.ten * 6); drawFish(g, b.x + wob * .4, b.y + wob * .3 + 6, 18 + Math.min(26, F.fish.kg * 1.4), '#0b2b44', Math.atan2(F.oy - b.y, F.ox - b.x) + Math.PI + Math.sin(now / 90) * .5, Math.sin(now / 50) * 2); g.restore(); }
    // line
    g.save(); g.strokeStyle = 'rgba(240,244,250,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tp[0], tp[1]); const sag = F.st === 'reel' ? 0 : 14 * (1 - b.z / 60); g.quadraticCurveTo((tp[0] + bx) / 2, (tp[1] + by) / 2 + sag, bx, by); g.stroke();
    // bobber
    const dn = (b.dunk || 0) * 3; g.translate(bx, by + dn); g.fillStyle = '#f5f5f5'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill(); g.fillStyle = '#e53935'; g.beginPath(); g.arc(0, 0, 3.6, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.stroke(); g.restore();
    if (F.st === 'bite') { g.save(); g.font = '900 34px Impact,sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#000'; g.fillStyle = '#ffe14d'; const yy = h.P.y - 44 - Math.abs(Math.sin(now / 90)) * 8; g.strokeText('!', h.P.x, yy); g.fillText('!', h.P.x, yy); g.restore(); }
  };
  F.hud = (c, W, H) => {
    if (F.st === 'idle') return; c.save(); c.textAlign = 'center'; const cx = W / 2, y = H - 190;
    const label = { cast: '', wait: 'Waiting for a bite…  (click to reel in)', bite: 'CLICK NOW!', reel: F.hold ? 'Reeling…' : 'Hold the mouse to reel', catch: '' }[F.st];
    if (label) { c.font = 'bold 18px sans-serif'; c.lineWidth = 4; c.strokeStyle = '#000'; c.fillStyle = F.st === 'bite' ? '#ffe14d' : '#fff'; c.strokeText(label, cx, y - 46); c.fillText(label, cx, y - 46); }
    if (F.st === 'reel') {
      const w = 320, x = cx - w / 2; c.fillStyle = 'rgba(8,14,24,.85)'; c.beginPath(); c.roundRect(x - 8, y - 48, w + 16, 78, 10); c.fill();
      c.fillStyle = '#4b2330'; c.fillRect(x, y - 22, w, 14); c.fillStyle = '#2f8f4f'; c.fillRect(x + w * .28, y - 22, w * .46, 14); c.fillStyle = '#fff'; c.fillRect(x + w * F.ten - 2, y - 27, 4, 24);
      c.fillStyle = '#1c2a3d'; c.fillRect(x, y + 4, w, 10); c.fillStyle = '#27c4ff'; c.fillRect(x, y + 4, w * F.prog, 10);
      c.font = 'bold 11px sans-serif'; c.fillStyle = '#9fb6cc'; c.fillText('LINE TENSION', cx, y - 34); c.font = '11px sans-serif'; c.fillText('Too tight snaps the line · too loose loses the fish', cx, y + 28);
    }
    if (F.st === 'catch' && F.last) { const f = F.last; c.font = '900 30px Impact,sans-serif'; c.lineWidth = 5; c.strokeStyle = '#000'; c.fillStyle = '#7CFF8A'; const t = f.name === 'Old Boot' ? 'Just an old boot…' : 'CAUGHT ' + f.name.toUpperCase() + '!'; c.strokeText(t, cx, y - 28); c.fillText(t, cx, y - 28); c.font = 'bold 16px sans-serif'; c.fillStyle = '#fff'; c.strokeText(f.kg + ' kg · worth $' + f.value, cx, y - 6); c.fillText(f.kg + ' kg · worth $' + f.value, cx, y - 6); }
    c.restore();
  };
  return F;
}
