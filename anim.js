// Character animation system for Ragdoll City.
// Poses plug into gta-graphics.drawPed(..., pose): { L:[x,y], R:[x,y], lean, rot, held(g), after(g) } in the ped's local space (facing +x).
// Timed animations: smoke, drink, eat, take, grab, jack. Held (re-armed every frame) animations: steal, fish.
// Scene particles (smoke puffs, crumbs, flying cash, Zzz) live here and are drawn with drawFx() inside the active scene transform.
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, k) => a + (b - a) * k;
const mix2 = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)];

export function foodSprite(g, kind, x, y, s = 1, frac = 1) {
  const k = Math.sqrt(Math.max(.18, frac)); g.save(); g.translate(x, y); g.scale(s * k, s * k);
  const dot = (c, px, py, r) => { g.fillStyle = c; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  switch (kind) {
    case 'burger': dot('#d9923a', 0, 0, 5.2); dot('#b8721f', 0, 0, 4.2); dot('#5a2e1a', 0, 0, 3.4); dot('#6dbb4a', 0, 0, 2.6); dot('#ffc531', 1, -1, 1.4); break;
    case 'taco': g.fillStyle = '#f2b84b'; g.beginPath(); g.ellipse(0, 0, 6, 3.4, 0, 0, TAU); g.fill(); g.fillStyle = '#4caf50'; g.fillRect(-4, -1.2, 8, 1.6); dot('#e63946', -1.5, 0, 1); dot('#e63946', 2, .3, 1); break;
    case 'pizza': g.fillStyle = '#e9b66a'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-5, -4.4); g.lineTo(-5, 4.4); g.closePath(); g.fill(); g.fillStyle = '#f6c453'; g.beginPath(); g.moveTo(4.6, 0); g.lineTo(-3.8, -3.2); g.lineTo(-3.8, 3.2); g.closePath(); g.fill(); dot('#c8321f', -1, -1, 1.2); dot('#c8321f', 1.4, 1, 1.1); dot('#c8321f', -2.4, 1.6, 1); break;
    case 'sushi': g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(0, 0, 5.2, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = '#f08a6b'; g.beginPath(); g.ellipse(0, -.4, 5.4, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(-4, -.8, 8, .6); break;
    case 'roll': dot('#1d2a24', 0, 0, 4.4); dot('#f4efe6', 0, 0, 3.4); dot('#f08a6b', -.8, -.4, 1.2); dot('#7fc45a', 1, .6, 1); break;
    case 'fries': for (let i = -3; i <= 3; i++) { g.fillStyle = '#f2c14e'; g.fillRect(i * 1.3 - .5, -4.5 + Math.abs(i) * .35, 1.2, 8); } g.fillStyle = '#d9382b'; g.fillRect(-5, 1.8, 10, 3); break;
    case 'cup': dot('#e8e8e8', 0, 0, 4.2); dot('#7a4b2a', 0, 0, 3.2); dot('#c99a6a', -.8, -.6, 1.1); break;
    case 'soda': dot('#c9d0d6', 0, 0, 3.8); dot('#e0453b', 0, 0, 3); dot('#ffffff', -1, -1, .9); break;
    case 'bowl': dot('#e9e2d0', 0, 0, 5.4); dot('#d9b24a', 0, 0, 4.4); dot('#f6efd0', -1.2, -.8, 1.4); dot('#7fc45a', 1.4, 1, 1); break;
    case 'sandwich': g.fillStyle = '#d9b36a'; g.fillRect(-5.5, -3.6, 11, 7.2); g.fillStyle = '#6dbb4a'; g.fillRect(-5.5, -1.2, 11, 1.4); g.fillStyle = '#e07a7a'; g.fillRect(-5.5, .2, 11, 1.3); break;
    case 'cake': g.fillStyle = '#f2a8c4'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-5, -4); g.lineTo(-5, 4); g.closePath(); g.fill(); dot('#d63a66', -2.6, 0, 1.2); break;
    case 'pastry': g.fillStyle = '#e3b35c'; g.beginPath(); g.ellipse(0, 0, 6, 3.4, .3, 0, TAU); g.fill(); g.strokeStyle = '#b98a3a'; g.lineWidth = .7; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 2, -3); g.lineTo(i * 2 + 1, 3); g.stroke(); } break;
    default: dot('#f2c14e', 0, 0, 4); dot('#c98a2a', 0, 0, 2.6);
  }
  g.restore();
}

export class Anim {
  constructor() { this.cur = null; this.h = null; this.p = []; this.scene = ''; this.face = null; this.sleep = null; this.t = 0; }
  // ---- control
  start(kind, o = {}) {
    const D = { smoke: o.cigar ? 5.6 : 4.4, drink: 3.7, eat: (o.bites || 4) * .95 + .5, take: .72, grab: .95, jack: .55, stretch: 1.6 }[kind] || 1;
    this.cur = { kind, t: 0, D, o, fired: {} };
    if (o.tx != null && o.fx != null) this.face = Math.atan2(o.ty - o.fy, o.tx - o.fx); else this.face = null;
  }
  hold(kind, data) { this.h = { kind, data: data || {}, until: performance.now() + 140 }; }
  active() { return !!this.cur || (this.h && this.h.until > performance.now()); }
  busy() { return !!this.cur; }
  facing(a) { return this.cur && this.face != null ? this.face : a; }
  startSleep(o) { this.sleep = { t: 0, D: o.D || 5.2, ...o }; }
  // ---- per frame (scene coords of the player)
  update(ds, x, y, a, scene) {
    if (scene !== this.scene) { this.scene = scene; this.p.length = 0; }
    this.t += ds;
    const c = this.cur;
    if (c) {
      c.t += ds; const t = c.t, o = c.o, mx = x + Math.cos(a) * 5.5, my = y + Math.sin(a) * 5.5;
      if (c.kind === 'smoke') {
        const puffs = o.cigar ? [.5, 2.7] : [.4, 2.3];
        for (const s of puffs) {
          if (t > s + 1.25 && t < s + 1.95 && Math.random() < ds * 26) this.emit('smoke', mx, my, { big: o.cigar ? 1.4 : 1, vx: Math.cos(a) * .35, vy: Math.sin(a) * .35 });
        }
        if (t > 3.3 && Math.random() < ds * 3) this.emit('smoke', x + Math.cos(a) * 12, y + Math.sin(a) * 12 - 2, { big: .5, vx: 0, vy: -.1 });
      } else if (c.kind === 'drink') {
        if (t > .8 && t < 2.4 && Math.random() < ds * 9) this.emit('bubble', mx + Math.cos(a) * 6, my + Math.sin(a) * 6, { col: o.col });
        if (t > 3.1 && !c.fired.ah) { c.fired.ah = 1; this.emit('text', x, y - 20, { s: o.alc ? 'Ahhh… 🍺' : 'Ahh!', col: '#b6ff6a' }); }
      } else if (c.kind === 'eat') {
        const bt = (t - .2) / .95, bi = Math.floor(bt), ph = bt - bi;
        if (bt > 0 && bi < (o.bites || 4) && ph > .38 && ph < .45 && !c.fired['b' + bi]) { c.fired['b' + bi] = 1; for (let i = 0; i < 4; i++) this.emit('crumb', mx, my, { col: o.col || '#d9a05a' }); if (o.onBite) o.onBite(bi + 1); }
      } else if (c.kind === 'take') {
        if (t > .26 && !c.fired.g) { c.fired.g = 1; if (o.tx != null) this.emit('fly', o.tx, o.ty, { ex: x, ey: y, col: o.col || '#ffd23f', life: .42, r: 3.4 }); }
      } else if (c.kind === 'grab') {
        if (t < .5) for (let i = 0; i < 2; i++) if (Math.random() < ds * 24) this.emit('fly', o.tx, o.ty, { ex: x + Math.cos(a) * 14, ey: y + Math.sin(a) * 14, col: o.col || '#4fd36a', life: .36, r: 3, bill: 1 });
      } else if (c.kind === 'stretch') { /* nothing */ }
      if (c.t >= c.D) { if (c.o.onDone) c.o.onDone(); this.cur = null; this.face = null; }
    }
    if (this.h && this.h.until < performance.now()) this.h = null;
    if (this.h && this.h.kind === 'steal' && Math.random() < ds * 7) { const d = this.h.data; this.emit('fly', d.tx != null ? d.tx : x, d.ty != null ? d.ty : y, { ex: x + Math.cos(a) * 14, ey: y + Math.sin(a) * 14, col: '#4fd36a', life: .38, r: 3, bill: 1 }); }
    if (this.sleep) {
      const s = this.sleep; s.t += ds; if (Math.random() < ds * 1.2 && s.t > .8 && s.t < s.D - 1) this.emit('z', s.bx + 22, s.by - 26, {});
      if (s.t >= s.D) { const f = s.onDone; this.sleep = null; f && f(); }
    }
    for (const q of this.p) {
      q.age += ds;
      if (q.kind === 'fly') { const k = clamp(q.age / q.life); q.x = mix(q.sx, q.ex, ease(k)); q.y = mix(q.sy, q.ey, ease(k)) - Math.sin(k * Math.PI) * 14; }
      else { q.x += q.vx * ds * 60; q.y += q.vy * ds * 60; q.vx *= .985; q.vy *= .985; if (q.kind === 'crumb') q.vy += .09; }
    }
    this.p = this.p.filter(q => q.age < q.life);
  }
  emit(kind, x, y, o) {
    if (this.p.length > 90) return; const r = Math.random;
    const q = { kind, x, y, age: 0, life: 1, vx: 0, vy: 0, r: 2, col: o.col || '#fff', s: o.s };
    if (kind === 'smoke') { q.life = 1.5 + r() * .9; q.vx = (o.vx || 0) + (r() - .5) * .5 + .12; q.vy = (o.vy || 0) + (r() - .5) * .5 - .08; q.r = (2.6 + r() * 2) * (o.big || 1); q.grow = 9 * (o.big || 1); }
    else if (kind === 'bubble') { q.life = .7; q.vy = -.5; q.vx = (r() - .5) * .5; q.r = 1.2 + r(); }
    else if (kind === 'crumb') { q.life = .55; q.vx = (r() - .5) * 1.6; q.vy = -.8 - r(); q.r = 1 + r() * .8; }
    else if (kind === 'text') { q.life = 1.3; q.vy = -.45; }
    else if (kind === 'z') { q.life = 2.1; q.vx = .3; q.vy = -.35; q.r = 10 + r() * 6; }
    else if (kind === 'fly') { q.life = o.life || .4; q.sx = x; q.sy = y; q.ex = o.ex; q.ey = o.ey; q.r = o.r || 3; q.bill = o.bill; }
    this.p.push(q);
  }
  drawFx(g) {
    for (const q of this.p) {
      const k = q.age / q.life;
      if (q.kind === 'smoke') { g.globalAlpha = .36 * (1 - k) * (k < .1 ? k * 10 : 1); g.fillStyle = '#e4e6ea'; g.beginPath(); g.arc(q.x, q.y, q.r + q.grow * k, 0, TAU); g.fill(); g.globalAlpha = .18 * (1 - k); g.fillStyle = '#9aa0aa'; g.beginPath(); g.arc(q.x + 1.5, q.y + 1.5, (q.r + q.grow * k) * .8, 0, TAU); g.fill(); }
      else if (q.kind === 'bubble') { g.globalAlpha = 1 - k; g.strokeStyle = '#fff'; g.lineWidth = .8; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.stroke(); }
      else if (q.kind === 'crumb') { g.globalAlpha = 1 - k; g.fillStyle = q.col; g.fillRect(q.x, q.y, q.r, q.r); }
      else if (q.kind === 'text') { g.globalAlpha = 1 - k * k; g.font = '800 15px "Rajdhani",sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.strokeText(q.s, q.x, q.y); g.fillStyle = q.col; g.fillText(q.s, q.x, q.y); }
      else if (q.kind === 'z') { g.globalAlpha = Math.sin(k * Math.PI); g.font = `900 ${q.r}px "Bebas Neue",Impact,sans-serif`; g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.strokeStyle = '#17233a'; g.lineWidth = 3; g.strokeText('Z', q.x + Math.sin(k * 8) * 3, q.y); g.fillText('Z', q.x + Math.sin(k * 8) * 3, q.y); }
      else if (q.kind === 'fly') { g.globalAlpha = 1; if (q.bill) { g.save(); g.translate(q.x, q.y); g.rotate(k * 9); g.fillStyle = '#3fae5a'; g.fillRect(-4, -2.4, 8, 4.8); g.fillStyle = '#9be8a8'; g.fillRect(-1.4, -1.4, 2.8, 2.8); g.restore(); } else { g.fillStyle = q.col; g.beginPath(); g.arc(q.x, q.y, q.r * (1 - k * .5), 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(q.x, q.y, q.r * 1.8, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } }
      g.globalAlpha = 1;
    }
  }
  // ---- pose
  pose(now) {
    const c = this.cur;
    if (c) {
      const t = c.t, o = c.o;
      if (c.kind === 'smoke') return this.poseSmoke(t, o);
      if (c.kind === 'drink') return this.poseDrink(t, o);
      if (c.kind === 'eat') return this.poseEat(t, o);
      if (c.kind === 'take') return this.poseTake(t, o);
      if (c.kind === 'grab') return this.poseGrab(t, o);
      if (c.kind === 'jack') { const k = Math.sin(clamp(t / c.D) * Math.PI); return { L: [10 + k * 4, -8 + k * 3], R: [9 + k * 5, 7 - k * 2], lean: k * 2.5 }; }
      if (c.kind === 'stretch') { const k = Math.sin(clamp(t / c.D) * Math.PI); return { L: [2, -10 - k * 4], R: [2, 10 + k * 4], lean: -k * 1.4 }; }
    }
    const h = this.h;
    if (h && h.until > performance.now()) {
      if (h.kind === 'steal') return this.poseSteal(now / 1000, h.data);
      if (h.kind === 'fish' && h.data.fn) return h.data.fn(now / 1000);
    }
    return null;
  }
  poseSmoke(t, o) {
    const puffs = o.cigar ? [.5, 2.7] : [.4, 2.3]; let k = 0;
    for (const s of puffs) k = Math.max(k, ease(seg(t, s, s + .45)) * (1 - ease(seg(t, s + 1.0, s + 1.4))));
    const inh = puffs.reduce((m, s) => Math.max(m, seg(t, s + .45, s + .8) * (1 - seg(t, s + .9, s + 1.1))), 0);
    const hand = mix2([10.5, 6.8], [8.4, 2.6], k), st = mix2([10.5, 6.2], [4.4, .4], k), en = mix2([16.5, 5.2], [11.4 + (o.cigar ? 1.5 : 0), .9], k);
    const wid = o.cigar ? 2.5 : 1.5;
    return {
      R: hand, lean: k * .4,
      held: g => {
        g.lineCap = 'round';
        g.strokeStyle = o.cigar ? '#6b3a1c' : '#f6f4ee'; g.lineWidth = wid; g.beginPath(); g.moveTo(st[0], st[1]); g.lineTo(en[0], en[1]); g.stroke();
        if (o.cigar) { g.strokeStyle = '#d8b24a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(st[0] + (en[0] - st[0]) * .25, st[1] + (en[1] - st[1]) * .25); g.lineTo(st[0] + (en[0] - st[0]) * .33, st[1] + (en[1] - st[1]) * .33); g.stroke(); }
        else { g.strokeStyle = '#d98a3a'; g.lineWidth = wid; g.beginPath(); g.moveTo(st[0], st[1]); g.lineTo(st[0] + (en[0] - st[0]) * .16, st[1] + (en[1] - st[1]) * .16); g.stroke(); }
        g.fillStyle = `rgba(255,${110 + inh * 80 | 0},40,${.75 + inh * .25})`; g.beginPath(); g.arc(en[0], en[1], 1.2 + inh * .6, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(en[0], en[1], 0, en[0], en[1], 7 + inh * 5); gr.addColorStop(0, `rgba(255,150,40,${.55 + inh * .4})`); gr.addColorStop(1, 'rgba(255,100,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(en[0], en[1], 7 + inh * 5, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
      }
    };
  }
  poseDrink(t, o) {
    const k = ease(seg(t, 0, .6)) * (1 - ease(seg(t, 2.95, 3.5))), tilt = ease(seg(t, .6, 1.0)) * (1 - ease(seg(t, 2.5, 2.9))), gulp = tilt * Math.sin(t * 9) * .5;
    const hand = mix2([10.5, 7], [8.2, .8 + gulp * .3], k);
    const col = o.col || '#c98a2a', can = o.kind === 'can' || o.kind === 'cup';
    return {
      R: hand, rot: -tilt * .1,
      after: g => {
        const neck = mix2([10.5, 6.6], [5.2, .2], k), len = mix(11, 7.2, tilt), ang = mix(.05, -.42, k) - tilt * .0;
        g.save(); g.translate(neck[0], neck[1]); g.rotate(ang);
        if (can) { g.fillStyle = col; g.beginPath(); g.roundRect(0, -2.4, len, 4.8, 1.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(len * .3, -2.4, 1.2, 4.8); g.fillStyle = '#cfd5da'; g.fillRect(0, -2.4, 1.6, 4.8); }
        else {
          g.fillStyle = col; g.beginPath(); g.roundRect(len * .38, -2.5, len * .62, 5, 2); g.fill(); g.beginPath(); g.moveTo(len * .4, -2.5); g.lineTo(len * .2, -1.1); g.lineTo(len * .2, 1.1); g.lineTo(len * .4, 2.5); g.closePath(); g.fill();
          g.fillRect(0, -1.1, len * .24, 2.2); g.fillStyle = '#e8e2cf'; g.fillRect(len * .55, -2.5, len * .16, 5); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(len * .4, -1.8, len * .5, .9);
        }
        g.restore();
        g.fillStyle = o.skin || '#e8b98f'; g.beginPath(); g.arc(hand[0], hand[1], 2.1, 0, TAU); g.fill();
      }
    };
  }
  poseEat(t, o) {
    const n = o.bites || 4, bt = (t - .2) / .95, bi = Math.floor(bt), ph = bt - bi, done = bt >= n, k = done || bt < 0 ? 0 : ease(seg(ph, 0, .32)) * (1 - ease(seg(ph, .62, .95)));
    const rem = clamp(1 - (bt < 0 ? 0 : Math.min(n, bi + (ph > .45 ? 1 : 0))) / n);
    const hand = mix2([11, 5.6], [8, 1.6], k), chew = !done && ph > .4 && ph < .75 ? Math.sin(t * 34) : 0;
    return {
      R: hand, lean: k * .6 + chew * .12,
      held: g => { if (rem > .02) foodSprite(g, o.sprite || 'burger', hand[0] + 2.8, hand[1] - .4, 1.15, rem); },
      after: g => { if (chew) { g.fillStyle = 'rgba(255,170,150,.6)'; g.beginPath(); g.arc(1, -4.6 - chew * .5, 1.5, 0, TAU); g.arc(1, 4.6 + chew * .5, 1.5, 0, TAU); g.fill(); } }
    };
  }
  poseTake(t, o) {
    const D = .72, k = ease(seg(t, 0, .26)) * (1 - ease(seg(t, .3, .55))), got = t > .27, back = 1 - k;
    const reach = [15, o.side || 1], rest = [8.4, 3.2];
    const R = got ? mix2(rest, reach, k) : mix2([11, 6], reach, k);
    return { R, lean: k * 2.2, held: g => { if (got && t < .6) { g.fillStyle = o.col || '#ffd23f'; g.beginPath(); g.roundRect(R[0] + .5, R[1] - 2.6, 5.2, 5.2, 1.4); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .7; g.stroke(); } } };
  }
  poseGrab(t, o) {
    const k = Math.sin(clamp(t / .5) * Math.PI);
    return { L: [11 + k * 3, -3.6 + Math.sin(t * 26) * 1.6], R: [11 + k * 3, 3.6 - Math.sin(t * 26) * 1.6], lean: k * 2.4, held: g => this.bag(g, 17.5, 0, clamp(t / .6)) };
  }
  poseSteal(t, d) {
    const p = d.p || 0;
    return {
      L: [11.5 + Math.sin(t * 15) * 2.2, -3.4 + Math.cos(t * 11) * 2], R: [11.5 + Math.cos(t * 13) * 2.2, 3.4 + Math.sin(t * 16) * 2], lean: 2.2,
      rot: Math.sin(t * 3.4) * .3, held: g => this.bag(g, 17.5, 0, p)
    };
  }
  bag(g, x, y, fill = 0) {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(1.5, 1.5, 8, 6, 0, 0, TAU); g.fill();
    g.fillStyle = '#20242d'; g.beginPath(); g.roundRect(-7.5, -5.8, 15, 11.6, 4); g.fill(); g.strokeStyle = '#0b0d11'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#343b49'; g.beginPath(); g.roundRect(-6, -4.6, 12, 9.2, 3); g.fill();
    g.strokeStyle = '#9aa3b3'; g.lineWidth = .8; g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.stroke();
    if (fill > .05) { g.fillStyle = '#3fae5a'; for (let i = 0; i < 3; i++) g.fillRect(-4 + i * 3, -2.4 - fill * 2.6 + (i % 2), 2.6, 3.4 + fill * 2); g.fillStyle = '#7fe08e'; g.fillRect(-1, -3 - fill * 2, 2, 2); }
    g.restore();
  }
}

// ---- sleeping figure drawn lying in bed (scene coords). bx,by = bed pillow centre
export function drawSleeper(g, o) {
  const { x, y, av, t, shirt } = o, br = 1 + Math.sin(t * 1.7) * .018;
  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(2, 3, 22, 44, 0, 0, TAU); g.fill();
  // pillow
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-24, -52, 48, 26, 9); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.roundRect(-24, -34, 48, 8, 4); g.fill();
  // blanket body
  g.save(); g.scale(br, 1);
  g.fillStyle = '#d95a7e'; g.beginPath(); g.moveTo(-23, -22); g.quadraticCurveTo(-27, 10, -21, 46); g.lineTo(21, 46); g.quadraticCurveTo(27, 10, 23, -22); g.quadraticCurveTo(0, -30, -23, -22); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(-23, -22); g.quadraticCurveTo(0, -30, 23, -22); g.lineTo(22, -12); g.quadraticCurveTo(0, -20, -22, -12); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (const [a, b] of [[-8, 6], [6, 22], [-4, 34]]) { g.beginPath(); g.moveTo(-20, a); g.quadraticCurveTo(0, b, 20, a + 4); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(-8, 26, 9, 14, 0, 0, TAU); g.ellipse(9, 28, 9, 15, 0, 0, TAU); g.fill();
  g.restore();
  // shoulder + arm peeking out
  g.fillStyle = shirt || '#ff3d57'; g.beginPath(); g.ellipse(-21, -18, 6, 10, .2, 0, TAU); g.fill();
  g.fillStyle = (av && av.sk) || '#e8b98f'; g.beginPath(); g.arc(-22, -6, 3.2, 0, TAU); g.fill();
  // head on the pillow
  const sk = (av && av.sk) || '#e8b98f', hc = (av && av.hc) || '#222';
  g.fillStyle = sk; g.beginPath(); g.arc(0, -39, 11.5, 0, TAU); g.fill();
  g.fillStyle = hc; const h = av ? av.h : 1;
  if (h !== 0) { g.beginPath(); g.arc(0, -42, 11.8, Math.PI * 1.02, Math.PI * 1.98); g.fill(); if (h === 2 || h === 5) { g.beginPath(); g.ellipse(0, -39, 13, 11, 0, 0, TAU); g.fill(); g.fillStyle = sk; g.beginPath(); g.ellipse(0, -36, 9, 8, 0, 0, TAU); g.fill(); } if (h === 4) { g.beginPath(); g.arc(0, -40, 14, 0, TAU); g.fill(); g.fillStyle = sk; g.beginPath(); g.arc(0, -37, 9.4, 0, TAU); g.fill(); } }
  g.strokeStyle = 'rgba(40,20,10,.7)'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, -37); g.lineTo(-2, -36.3); g.moveTo(2, -36.3); g.lineTo(5, -37); g.stroke();
  g.beginPath(); g.arc(0, -32.5, 2.2, .2, Math.PI - .2); g.stroke();
  g.restore();
}
