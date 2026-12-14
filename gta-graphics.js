// GTA-style rendering helpers for Ragdoll City.
// Everything here is presentation only: it never touches game state.
export const TAU = Math.PI * 2;
export const T = 512; // ground tile size (px)

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
const hash2 = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------------------------------------------------------------- textures */
function noiseTex(size, base, seed, o = {}) {
  const { speck = 900, light = 'rgba(255,255,255,.07)', dark = 'rgba(0,0,0,.09)', blotch = 16, bl = .04, bd = .06, stones = 0 } = o;
  const c = mkCanvas(size, size), g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < blotch; i++) {
    const x = R() * size, y = R() * size, r = 24 + R() * 60, col = R() < .5 ? `rgba(255,255,255,${bl})` : `rgba(0,0,0,${bd})`;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  for (let i = 0; i < speck; i++) { g.fillStyle = R() < .5 ? light : dark; const s = R() < .85 ? 1 : 2; g.fillRect(R() * size | 0, R() * size | 0, s, s); }
  for (let i = 0; i < stones; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(R() * size, R() * size, 1 + R() * 1.4, 0, TAU); g.fill(); }
  return c;
}
const TEX = {};
function tex(name) {
  if (TEX[name]) return TEX[name];
  const D = {
    asphalt: () => noiseTex(256, '#383c42', 11, { speck: 2600, stones: 160 }),
    concrete: () => noiseTex(256, '#8d8e88', 12, { speck: 1500, bl: .05 }),
    lot: () => noiseTex(256, '#6a6e6b', 13, { speck: 1500, stones: 60 }),
    sand: () => noiseTex(256, '#d4c39d', 14, { speck: 2400, light: 'rgba(255,255,255,.12)', dark: 'rgba(120,90,40,.12)' }),
    sand2: () => noiseTex(256, '#dab97f', 15, { speck: 2400, light: 'rgba(255,255,255,.12)', dark: 'rgba(120,80,30,.14)' }),
    miaRoad: () => noiseTex(256, '#47484f', 16, { speck: 2200, stones: 120 }),
    miaWalk: () => noiseTex(256, '#d6c4a6', 17, { speck: 1400, bl: .06, bd: .04 }),
    miaLot: () => noiseTex(256, '#e6cdb2', 18, { speck: 1200, bl: .05, bd: .04 }),
    grass: () => noiseTex(256, '#4f8a43', 19, { speck: 3200, light: 'rgba(190,255,150,.13)', dark: 'rgba(0,40,0,.18)', bl: .05, bd: .09 }),
    wood: () => { const c = noiseTex(128, '#8b6a47', 20, { speck: 500 }), g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 128, 1.5); g.fillStyle = 'rgba(255,255,255,.07)'; for (let y = 2; y < 128; y += 16) g.fillRect(0, y, 128, 2); return c; },
    grain: () => noiseTex(160, '#808080', 21, { speck: 5200, light: 'rgba(255,255,255,.5)', dark: 'rgba(0,0,0,.5)', blotch: 0 }),
  };
  return (TEX[name] = D[name]());
}
const pat = (g, n) => g.createPattern(tex(n), 'repeat');

// soft round puff used for smoke, scorch marks, glow
let PUFF, SCORCH;
export function puffSprite() {
  if (PUFF) return PUFF;
  const c = mkCanvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (PUFF = c);
}
function scorchSprite() {
  if (SCORCH) return SCORCH;
  const c = mkCanvas(128, 128), g = c.getContext('2d'), R = rng(5);
  for (let i = 0; i < 9; i++) {
    const x = 64 + (R() - .5) * 46, y = 64 + (R() - .5) * 46, r = 26 + R() * 28, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(8,6,5,.55)'); gr.addColorStop(.6, 'rgba(8,6,5,.28)'); gr.addColorStop(1, 'rgba(8,6,5,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  return (SCORCH = c);
}
export function drawScorch(g, d) {
  g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.globalAlpha = Math.min(1, d.k || 1); g.drawImage(scorchSprite(), -d.r, -d.r, d.r * 2, d.r * 2); g.restore();
}
const tinted = {};
function puffTint(col) { // cached coloured puff
  if (tinted[col]) return tinted[col];
  const c = mkCanvas(64, 64), g = c.getContext('2d');
  g.drawImage(puffSprite(), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 64, 64);
  return (tinted[col] = c);
}
export function drawSmoke(g, f) {
  const t = 1 - f.life / f.m, r = f.r * (.6 + t * 1.6);
  g.globalAlpha = Math.max(0, (f.a || .5) * (1 - t) * Math.min(1, t * 6 + .3));
  g.drawImage(puffTint(f.c || '#2b2b2e'), f.x - r, f.y - r, r * 2, r * 2); g.globalAlpha = 1;
}
export function glow(g, x, y, r, col, a = 1) {
  g.globalAlpha = a; g.drawImage(puffTint(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

/* ---------------------------------------------------------------- palms */
export function drawPalm(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(14, 12, 30, 12, -.35, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(10, 8, 22, 9, -.3, 0, TAU); g.fill();
  const R = rng((x * 7 + y * 13) | 0);
  g.lineCap = 'round';
  g.strokeStyle = '#6d4c2d'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(-5, -6, 0, -24); g.stroke();
  g.strokeStyle = '#9a7248'; g.lineWidth = 2; g.beginPath(); g.moveTo(-1, 6); g.quadraticCurveTo(-6, -6, -1, -22); g.stroke();
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + i * TAU / N + (R() - .5) * .25, L = 26 + R() * 9, cx = Math.cos(a), sy = Math.sin(a);
    const tx = cx * L, ty = -24 + sy * L * .8, mx = cx * L * .55, my = -26 + sy * L * .45 - 5;
    g.fillStyle = i % 2 ? '#2f7a49' : '#4a9d56';
    g.beginPath(); g.moveTo(0, -24);
    g.quadraticCurveTo(mx - sy * 6, my + cx * 6, tx, ty);
    g.quadraticCurveTo(mx + sy * 6, my - cx * 6, 0, -24); g.fill();
    g.strokeStyle = 'rgba(210,255,190,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
  }
  g.fillStyle = '#7a5a30'; g.beginPath(); g.arc(0, -24, 5, 0, TAU); g.fill();
  g.fillStyle = '#4a3418'; g.beginPath(); g.arc(-2, -22, 2, 0, TAU); g.arc(2.5, -23, 2, 0, TAU); g.fill();
  g.restore();
}

/* ---------------------------------------------------------------- ground */
export class Ground {
  constructor(cfg) { this.c = cfg; this.tiles = new Map(); this.q = []; }
  get(tx, ty, make = true) {
    const k = tx + ',' + ty; let t = this.tiles.get(k);
    if (!t && make) { t = this.paint(tx, ty); this.tiles.set(k, t); }
    return t;
  }
  draw(g, cam, W, H) {
    const { WX, WS } = this.c;
    const x0 = Math.max(0, Math.floor(cam.x / T)), x1 = Math.min(Math.ceil(WX / T) - 1, Math.floor((cam.x + W) / T));
    const y0 = Math.max(0, Math.floor(cam.y / T)), y1 = Math.min(Math.ceil(WS / T) - 1, Math.floor((cam.y + H) / T));
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) g.drawImage(this.get(tx, ty), tx * T, ty * T);
    g.imageSmoothingEnabled = sm;
    // pre-bake a neighbouring tile per frame so driving never hitches
    for (let ty = y0 - 1; ty <= y1 + 1; ty++) for (let tx = x0 - 1; tx <= x1 + 1; tx++) {
      if (tx < 0 || ty < 0 || tx * T >= WX || ty * T >= WS) continue;
      if (!this.get(tx, ty, false)) { this.get(tx, ty); return; }
    }
  }
  paint(tx, ty) {
    const c = mkCanvas(T, T), g = c.getContext('2d'), X0 = tx * T, Y0 = ty * T;
    g.translate(-X0, -Y0);
    const hit = (x, y, w, h) => x < X0 + T && x + w > X0 && y < Y0 + T && y + h > Y0;
    const R = rng((tx * 73856093) ^ (ty * 19349663) ^ 77);
    g.fillStyle = '#16191e'; g.fillRect(X0, Y0, T, T);
    g.beginPath(); g.rect(0, 0, this.c.WX, this.c.WS); g.clip();
    this.paintOutside(g, hit, X0, Y0);
    this.paintShore(g, hit, R);
    this.paintOld(g, hit, R);
    this.paintMia(g, hit, R);
    this.paintLots(g, hit);
    this.paintBeach(g, hit, R);
    this.paintShadows(g, hit);
    if (this.c.hook) this.c.hook(g, X0, Y0, T);
    this.paintLamps(g, hit);
    this.paintPalms(g, hit);
    return c;
  }
  paintOutside(g, hit, X0, Y0) {
    if (hit(0, 2400, 2640, 600)) { // out-of-bounds industrial dark ground
      g.fillStyle = pat(g, 'lot'); g.fillRect(0, 2400, 2640, 600);
      g.fillStyle = 'rgba(0,0,12,.62)'; g.fillRect(0, 2400, 2640, 600);
      g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 2;
      for (let x = 0; x <= 2640; x += 60) { g.beginPath(); g.moveTo(x, 2400); g.lineTo(x, 3000); g.stroke(); }
    }
  }
  paintShore(g, hit, R) {
    // sand strips beside the causeway, water channel, bridge
    if (!hit(2400, 0, 600, 3000)) return;
    g.fillStyle = pat(g, 'sand'); g.fillRect(2400, 0, 600, 3000);
    // darker wet sand near water
    for (const [x, d] of [[2640, -1], [2760, 1]]) {
      const gr = g.createLinearGradient(x + d * 46, 0, x, 0);
      gr.addColorStop(0, 'rgba(120,95,55,0)'); gr.addColorStop(1, 'rgba(110,85,50,.5)');
      g.fillStyle = gr; g.fillRect(d < 0 ? x - 46 : x, 0, 46, 3000);
    }
    // water
    const wg = g.createLinearGradient(2640, 0, 2760, 0);
    wg.addColorStop(0, '#39bccb'); wg.addColorStop(.25, '#1b88a8'); wg.addColorStop(.5, '#0f6489'); wg.addColorStop(.75, '#1b88a8'); wg.addColorStop(1, '#39bccb');
    g.fillStyle = wg; g.fillRect(2640, 0, 120, 3000);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(2638, 0, 5, 3000); g.fillRect(2757, 0, 5, 3000);
    // scattered rocks, reeds and shells on the shore
    const S = rng(4242);
    for (let i = 0; i < 160; i++) {
      const x = S() < .5 ? 2410 + S() * 215 : 2775 + S() * 215, y = S() * 3000, k = S();
      if (!hit(x - 12, y - 12, 24, 24)) continue;
      if (k < .45) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + 2, y + 3, 6, 4, 0, 0, TAU); g.fill(); g.fillStyle = k < .22 ? '#8c8579' : '#a39b8c'; g.beginPath(); g.ellipse(x, y, 5, 3.5, S() * 3, 0, TAU); g.fill(); }
      else if (k < .8) { g.strokeStyle = '#7a9a4a'; g.lineWidth = 1.6; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q - 2.5) * 2.2, y - 7 - S() * 6); g.stroke(); } }
      else { g.fillStyle = '#fff3e4'; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); }
    }
    // bridge deck
    if (hit(2610, 1080, 180, 240)) {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(2626, 1096, 148, 222);
      g.fillStyle = pat(g, 'concrete'); g.fillRect(2630, 1090, 140, 220);
      g.fillStyle = pat(g, 'asphalt'); g.fillRect(2630, 1112, 140, 176);
      g.fillStyle = '#e9e1c9'; g.fillRect(2630, 1112, 140, 3); g.fillRect(2630, 1285, 140, 3);
      g.fillStyle = '#d9b640'; for (let x = 2636; x < 2766; x += 24) g.fillRect(x, 1199, 14, 2.5);
      // rails and posts
      for (const y of [1090, 1304]) {
        g.fillStyle = '#2a2f35'; g.fillRect(2630, y, 140, 6); g.fillStyle = '#9aa3ab'; g.fillRect(2630, y + 1, 140, 1.5);
        for (let x = 2632; x < 2772; x += 28) { g.fillStyle = '#4b535b'; g.fillRect(x, y - 2, 5, 10); g.fillStyle = '#c1c8ce'; g.fillRect(x, y - 2, 5, 2); }
      }
      g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 1112; y < 1288; y += 11) g.fillRect(2630, y, 140, 1);
    }
  }
  paintOld(g, hit, R) {
    if (!hit(0, 0, 2400, 2400)) return;
    g.fillStyle = pat(g, 'asphalt'); g.fillRect(0, 0, 2400, 2400);
    const roadV = (xc, y0, y1) => { // one road segment with wear + markings (vertical)
      g.fillStyle = 'rgba(0,0,0,.13)';
      for (const o of [-54, -30, 30, 54]) g.fillRect(xc + o - 6, y0, 12, y1 - y0);
      g.fillStyle = 'rgba(255,255,255,.035)'; for (const o of [-42, 42]) g.fillRect(xc + o - 3, y0, 6, y1 - y0);
      g.fillStyle = 'rgba(217,182,64,.92)'; g.fillRect(xc - 4.5, y0, 2, y1 - y0); g.fillRect(xc + 2.5, y0, 2, y1 - y0);
      g.fillStyle = 'rgba(232,232,222,.5)'; g.fillRect(xc - 74, y0, 2, y1 - y0); g.fillRect(xc + 72, y0, 2, y1 - y0);
    };
    const roadH = (yc, x0, x1) => {
      g.fillStyle = 'rgba(0,0,0,.13)';
      for (const o of [-54, -30, 30, 54]) g.fillRect(x0, yc + o - 6, x1 - x0, 12);
      g.fillStyle = 'rgba(255,255,255,.035)'; for (const o of [-42, 42]) g.fillRect(x0, yc + o - 3, x1 - x0, 6);
      g.fillStyle = 'rgba(217,182,64,.92)'; g.fillRect(x0, yc - 4.5, x1 - x0, 2); g.fillRect(x0, yc + 2.5, x1 - x0, 2);
      g.fillStyle = 'rgba(232,232,222,.5)'; g.fillRect(x0, yc - 74, x1 - x0, 2); g.fillRect(x0, yc + 72, x1 - x0, 2);
    };
    for (let k = 0; k <= 4; k++) for (let j = 0; j < 4; j++) {
      const c = k * 600, a = j * 600 + 120, b = j * 600 + 480;
      if (hit(c - 90, a, 180, b - a)) roadV(c, a, b);
      if (hit(a, c - 90, b - a, 180)) roadH(c, a, b);
    }
    // edge stubs at the world border
    for (let k = 0; k <= 4; k++) { const c = k * 600; if (hit(c - 90, 0, 180, 120)) roadV(c, 0, 80); if (hit(0, c - 90, 120, 180)) roadH(c, 0, 80); }
    this.roadDetail(g, hit, R, 0, 0, 5, 5, 600, 160, true);
  }
  // crosswalks, stop lines, manholes, patches, cracks, tire marks (all per-item seeded so tiles agree)
  roadDetail(g, hit, R, ox, oy, nx, ny, pitch, roadW, old) {
    const hw = roadW / 2, zl = old ? 88 : 58, ZW = old ? 144 : 90;
    const x1 = ox + (nx - 1) * pitch, y1 = oy + (ny - 1) * pitch;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const cx = ox + i * pitch, cy = oy + j * pitch;
      if (!hit(cx - 170, cy - 170, 340, 340)) continue;
      const IR = rng(i * 131 + j * 17 + ox + 3);
      for (let dir = 0; dir < 4; dir++) {
        const a = dir * Math.PI / 2, px = cx + Math.round(Math.sin(a)) * (zl + 30), py = cy - Math.round(Math.cos(a)) * (zl + 30);
        if (px < ox - 1 || px > x1 + 1 || py < oy - 1 || py > y1 + 1) continue;
        g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = 'rgba(238,236,222,.85)';
        for (let q = -ZW / 2 + 4; q < ZW / 2 - 4; q += 13) { g.globalAlpha = .62 + IR() * .3; g.fillRect(q, -zl - 28, 7, 26); }
        g.globalAlpha = .85; g.fillRect(-hw + 4, -zl - 40, hw - 6, 4); g.restore(); g.globalAlpha = 1;
      }
      for (let n = 0; n < 3; n++) {
        const mx = cx + (IR() - .5) * (old ? 130 : 70), my = cy + (IR() - .5) * (old ? 130 : 70), k = IR();
        if (k < .4) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(mx, my, 8, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.2; g.beginPath(); g.arc(mx, my, 6, 0, TAU); g.moveTo(mx - 6, my); g.lineTo(mx + 6, my); g.moveTo(mx, my - 6); g.lineTo(mx, my + 6); g.stroke(); }
        else if (k < .75) { g.fillStyle = `rgba(${IR() < .5 ? '0,0,0' : '255,255,255'},.07)`; g.fillRect(mx, my, 24 + IR() * 36, 12 + IR() * 26); }
      }
      g.strokeStyle = 'rgba(0,0,0,.26)'; g.lineWidth = 3; g.lineCap = 'round';
      for (let n = 0; n < 3; n++) { const a0 = IR() * TAU, r = (old ? 58 : 40) + IR() * 14; g.beginPath(); g.arc(cx, cy, r, a0, a0 + .7 + IR() * .8); g.stroke(); }
    }
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1;
    for (let n = 0; n < 110; n++) {
      const CR = rng(n * 977 + ox + 5), i = (CR() * nx) | 0, j = (CR() * (ny - 1)) | 0, i2 = (CR() * (nx - 1)) | 0, j2 = (CR() * ny) | 0, vert = CR() < .5, t = CR() * (pitch - 260) + 130, off = (CR() - .5) * (roadW - 24);
      const x = vert ? ox + i * pitch + off : ox + i2 * pitch + t, y = vert ? oy + j * pitch + t : oy + j2 * pitch + off;
      if (!hit(x - 40, y - 40, 80, 80)) continue;
      g.beginPath(); g.moveTo(x, y); let px = x, py = y; for (let q = 0; q < 5; q++) { px += (CR() - .3) * 9; py += (CR() - .5) * 9; g.lineTo(px, py); } g.stroke();
    }
  }
  paintMia(g, hit, R) {
    const { X2, WX, WS } = this.c;
    if (!hit(X2, 0, WX - X2, WS)) return;
    g.fillStyle = pat(g, 'miaWalk'); g.fillRect(X2, 0, WX - X2, WS);
    // roads: 96 wide inside 160 wide sidewalk bands
    g.fillStyle = pat(g, 'miaRoad');
    for (let k = 0; k <= 4; k++) g.fillRect(X2 + k * 600 - 48, 0, 96, WS);
    for (let k = 0; k <= 5; k++) g.fillRect(X2, k * 600 - 48, WX - X2, 96);
    // curb lines
    g.fillStyle = 'rgba(0,0,0,.35)'; g.strokeStyle = '#efe3cd';
    for (let k = 0; k <= 4; k++) for (const o of [-48, 48]) g.fillRect(X2 + k * 600 + o - 1, 0, 2, WS);
    for (let k = 0; k <= 5; k++) for (const o of [-48, 48]) g.fillRect(X2, k * 600 + o - 1, WX - X2, 2);
    g.fillStyle = 'rgba(255,248,232,.55)';
    for (let k = 0; k <= 4; k++) for (const o of [-49, 47]) g.fillRect(X2 + k * 600 + o, 0, 2, WS);
    for (let k = 0; k <= 5; k++) for (const o of [-49, 47]) g.fillRect(X2, k * 600 + o, WX - X2, 2);
    // pavement slabs on sidewalks
    g.fillStyle = 'rgba(0,0,0,.07)';
    for (let k = 0; k <= 4; k++) for (let y = 0; y < WS; y += 32) for (const o of [-80, 48]) { const x = X2 + k * 600 + o; if (hit(x, y, 32, 1)) g.fillRect(x, y, 32, 1); }
    // lane markings: dashed white centre
    g.fillStyle = 'rgba(247,238,215,.8)';
    for (let k = 0; k <= 4; k++) for (let y = 0; y < WS; y += 36) { const x = X2 + k * 600 - 1.5; if (hit(x, y, 3, 20)) g.fillRect(x, y, 3, 20); }
    for (let k = 0; k <= 5; k++) for (let x = X2; x < WX; x += 36) { const y = k * 600 - 1.5; if (hit(x, y, 20, 3)) g.fillRect(x, y, 20, 3); }
    // clear markings inside intersections
    g.fillStyle = pat(g, 'miaRoad');
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 5; j++) { const x = X2 + i * 600 - 50, y = j * 600 - 50; if (hit(x, y, 100, 100)) g.fillRect(x, y, 100, 100); }
    this.roadDetail(g, hit, R, X2, 0, 5, 6, 600, 96, false);
  }
  paintBeach(g, hit, R) {
    const { X2, WX } = this.c;
    if (!hit(X2, 2820, WX - X2, 180)) return;
    // sand, boardwalk, ocean
    g.fillStyle = pat(g, 'sand2'); g.fillRect(X2, 2830, WX - X2, 104);
    const wet = g.createLinearGradient(0, 2896, 0, 2934); wet.addColorStop(0, 'rgba(110,75,30,0)'); wet.addColorStop(1, 'rgba(90,60,25,.5)');
    g.fillStyle = wet; g.fillRect(X2, 2896, WX - X2, 38);
    g.fillStyle = pat(g, 'wood'); g.fillRect(X2, 2824, WX - X2, 32);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X2, 2854, WX - X2, 4);
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let x = X2; x < WX; x += 38) g.fillRect(x, 2824, 1.5, 32);
    g.fillStyle = '#5c432b'; g.fillRect(X2, 2824, WX - X2, 3);
    const og = g.createLinearGradient(0, 2932, 0, 3000); og.addColorStop(0, '#3fc6cf'); og.addColorStop(.5, '#1d97b4'); og.addColorStop(1, '#0d6a93');
    g.fillStyle = og; g.fillRect(X2, 2932, WX - X2, 68);
    // towels + umbrellas + palms handled by decor lists
    const S = rng(808);
    for (let x = X2 + 90; x < WX - 30; x += 190) {
      const y = 2872 + S() * 30;
      if (!hit(x - 40, y - 30, 120, 70)) continue;
      g.save(); g.translate(x, y); g.rotate((S() - .5) * .5);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(2, 3, 34, 16);
      g.fillStyle = ['#ff6c9c', '#4ed0e6', '#ffd24e', '#9b7bff'][(x / 190 | 0) % 4]; g.fillRect(0, 0, 34, 16);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let q = 4; q < 34; q += 9) g.fillRect(q, 0, 4, 16);
      g.restore();
    }
    for (let x = this.c.X2 + 130; x < WX - 30; x += 360) {
      const ux = x + 54, uy = 2898; if (!hit(ux - 34, uy - 30, 68, 68)) continue;
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(ux + 7, uy + 9, 21, 17, 0, 0, TAU); g.fill();
      const c1 = (x % 2) ? '#ff5f68' : '#ffd24a';
      for (let q = 0; q < 8; q++) { g.fillStyle = q % 2 ? '#fff6e8' : c1; g.beginPath(); g.moveTo(ux, uy); g.arc(ux, uy, 19, q * TAU / 8, (q + 1) * TAU / 8); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(ux, uy, 19, 0, TAU); g.stroke();
      g.fillStyle = '#5a4630'; g.beginPath(); g.arc(ux, uy, 2.4, 0, TAU); g.fill();
    }
  }
  paintLots(g, hit) {
    const { X2, bl } = this.c;
    const lot = (bx, by, mia) => {
      if (!hit(bx - 6, by - 6, 452, 452)) return;
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, bx - 3, by - 3, 446, 446, 13); g.fill();
      g.fillStyle = mia ? '#f4e8d2' : '#b7b5aa'; rr(g, bx, by, 440, 440, 11); g.fill();
      g.fillStyle = pat(g, mia ? 'miaLot' : 'concrete'); rr(g, bx + 3, by + 3, 434, 434, 9); g.fill();
      g.strokeStyle = mia ? 'rgba(120,80,40,.1)' : 'rgba(0,0,0,.09)'; g.lineWidth = 1; g.beginPath();
      for (let q = 36; q < 440; q += 36) { g.moveTo(bx + q, by + 4); g.lineTo(bx + q, by + 436); g.moveTo(bx + 4, by + q); g.lineTo(bx + 436, by + q); }
      g.stroke();
      // painted kerb highlight along the top-left, darker along bottom-right
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx + 10, by + 2); g.lineTo(bx + 430, by + 2); g.moveTo(bx + 2, by + 10); g.lineTo(bx + 2, by + 430); g.stroke();
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) lot(i * 600 + 80, j * 600 + 80, false);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) lot(X2 + i * 600 + 80, j * 600 + 80, true);
    // lawns, hedges and paths for houses; parking bays in front of shops
    for (const b of bl) {
      if (!hit(b.x - 34, b.y - 34, b.w + 68, b.h + 130)) continue;
      const bx = b.x - 30, by = b.y - 30;
      if (b.k === 'house') {
        g.fillStyle = pat(g, 'grass'); rr(g, bx + 8, by + 8, 424, 424, 8); g.fill();
        g.fillStyle = b.mia ? '#e3d2b4' : '#b6ad9d'; g.fillRect(b.door.x + 6, b.y + b.h, 48, 130); // path
        g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = b.y + b.h; y < b.y + b.h + 130; y += 12) g.fillRect(b.door.x + 6, y, 48, 1);
        for (let q = 0; q < 14; q++) { // hedge bushes along the lot edge
          const hx = bx + 18 + q * 29, hy = by + 420; if (Math.abs(hx - b.door.x - 30) < 40) continue;
          g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(hx + 2, hy + 3, 12, 0, TAU); g.fill(); g.fillStyle = '#2f6d34'; g.beginPath(); g.arc(hx, hy, 11, 0, TAU); g.fill(); g.fillStyle = '#4c9a49'; g.beginPath(); g.arc(hx - 2, hy - 2, 6, 0, TAU); g.fill();
        }
        // flowers
        const S = rng((b.x * 3 + b.y) | 0);
        for (let q = 0; q < 26; q++) { g.fillStyle = ['#ff6c9c', '#ffd24e', '#ffffff', '#ff8a50'][q % 4]; g.beginPath(); g.arc(bx + 20 + S() * 400, by + 340 + S() * 70, 1.8, 0, TAU); g.fill(); }
      } else if (b.k === 'store' || b.k === 'toolshop') {
        // parking bay lines on the forecourt
        g.strokeStyle = 'rgba(240,240,225,.5)'; g.lineWidth = 2; g.beginPath();
        for (let q = 0; q <= 5; q++) { g.moveTo(b.x + 40 + q * 60, b.y + b.h + 70); g.lineTo(b.x + 40 + q * 60, b.y + b.h + 100); }
        g.stroke();
      }
    }
  }
  paintShadows(g, hit) {
    for (const b of this.c.bl) {
      if (!hit(b.x, b.y, b.w + 40, b.h + 44)) continue;
      for (let t = 1; t <= 10; t++) { g.fillStyle = 'rgba(8,10,22,.05)'; g.fillRect(b.x + t * 2.5, b.y + t * 3, b.w, b.h); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6); // contact AO
    }
  }
  paintLamps(g, hit) {
    const { X2 } = this.c;
    const lamp = (x, y, col) => {
      if (!hit(x - 40, y - 40, 80, 80)) return;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 7, y + 8, 8, 5, .6, 0, TAU); g.fill();
      g.strokeStyle = '#2b2e33'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 15, y - 15); g.stroke();
      g.fillStyle = '#3b3f45'; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); g.fillStyle = '#6b7078'; g.beginPath(); g.arc(x - 1, y - 1, 2, 0, TAU); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(x - 16, y - 16, 5, 3, -.78, 0, TAU); g.fill();
    };
    for (let i = 0; i <= 4; i++) { for (let j = 0; j <= 4; j++) lamp(i * 600 + 70, j * 600 + 70, '#ffe2a8'); for (let j = 0; j <= 5; j++) lamp(X2 + i * 600 + 70, j * 600 + 70, '#c8fff6'); }
    // bridge lamps
    for (const y of [1094, 1306]) for (const x of [2640, 2760]) lamp(x, y, '#c8fff6');
  }
  paintPalms(g, hit) {
    const { X2, WX } = this.c;
    for (const p of [[3052, 180, 1], [3550, 548, .9], [4250, 160, 1], [4750, 1140, .9], [3280, 1745, .9], [4540, 1760, 1], [5110, 560, .9]])
      if (hit(p[0] - 60, p[1] - 70, 120, 110)) drawPalm(g, p[0], p[1], p[2]);
    for (let x = X2 + 130; x < WX - 30; x += 360) if (hit(x - 60, 2880 - 70, 120, 110)) drawPalm(g, x, 2880, .72);
    // street palms along the Beach Ville sidewalks
    for (let i = 0; i <= 4; i++) for (let j = 0; j < 5; j++) {
      const x = X2 + i * 600 + 64, y = j * 600 + 300; if ((i + j) % 2) continue;
      if (hit(x - 50, y - 60, 100, 100)) drawPalm(g, x, y, .62);
    }
  }
}

/* animated water highlights (drawn every frame on top of the baked tiles) */
export function drawWaterFX(g, t, cam, W, H, X2, WX, WS) {
  const y0 = Math.max(0, cam.y - 20), y1 = Math.min(WS, cam.y + H + 20);
  if (cam.x < 2760 && cam.x + W > 2640) {
    g.lineCap = 'round';
    for (let y = Math.floor(y0 / 38) * 38; y < y1; y += 38) {
      if (y > 1060 && y < 1330) continue;
      const ph = t * .0008 + y * .05, x = 2672 + Math.sin(ph) * 18 + ((y / 38) % 3) * 14;
      g.strokeStyle = 'rgba(210,255,248,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 5, x + 34, y + 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(x + 24, y + 19); g.quadraticCurveTo(x + 36, y + 22, x + 52, y + 19); g.stroke();
    }
  }
  if (cam.y + H > 2920 && cam.x + W > X2) {
    const xa = Math.max(X2, cam.x - 40), xb = Math.min(WX, cam.x + W + 40);
    g.lineCap = 'round';
    for (let r = 0; r < 4; r++) {
      const y = 2944 + r * 14;
      for (let x = Math.floor(xa / 90) * 90; x < xb; x += 90) {
        const ox = Math.sin(t * .0009 + r * 1.7 + x * .02) * 14;
        g.strokeStyle = `rgba(220,255,250,${.42 - r * .07})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x + ox + r * 11, y); g.quadraticCurveTo(x + ox + 20 + r * 11, y - 5, x + ox + 44 + r * 11, y + 1); g.stroke();
      }
    }
    // foam line with breathing edge
    g.beginPath(); g.moveTo(xa, 2934);
    for (let x = xa; x <= xb; x += 14) g.lineTo(x, 2932 + Math.sin(x * .05 + t * .002) * 2.4 + Math.sin(t * .0012) * 3);
    g.lineTo(xb, 2926); g.lineTo(xa, 2926); g.closePath();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
  }
}

/* ---------------------------------------------------------------- buildings */
export function roofShift(b, cam, W, H) {
  const dx = (b.x + b.w / 2) - (cam.x + W / 2), dy = (b.y + b.h / 2) - (cam.y + H / 2), k = .026;
  return { x: Math.max(-26, Math.min(26, dx * k)), y: Math.max(-26, Math.min(26, dy * k)) };
}
export function roofDetail(g, b) {
  const { x, y, w, h } = b, S = rng((x * 7 + y * 3) | 0);
  // lighting: lit from top-left
  const lg = g.createLinearGradient(x, y, x + w * .8, y + h);
  lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.2)');
  g.fillStyle = lg; g.fillRect(x, y, w, h);
  // parapet bevel
  g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, w, 2.5); g.fillRect(x, y, 2.5, h);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y + h - 2.5, w, 2.5); g.fillRect(x + w - 2.5, y, 2.5, h);
  const unit = (ux, uy, uw, uh) => {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(ux + 3, uy + 4, uw, uh);
    g.fillStyle = '#aab1b6'; g.fillRect(ux, uy, uw, uh); g.fillStyle = '#d9dfe2'; g.fillRect(ux, uy, uw, 2.5); g.fillStyle = '#6e767c'; g.fillRect(ux, uy + uh - 2.5, uw, 2.5);
    g.fillStyle = '#2c3135'; g.beginPath(); g.arc(ux + uw / 2, uy + uh / 2, Math.min(uw, uh) * .32, 0, TAU); g.fill();
    g.strokeStyle = '#8a9298'; g.lineWidth = 1; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(ux + uw / 2, uy + uh / 2); const a = q * 2.1 + S() * 3; g.lineTo(ux + uw / 2 + Math.cos(a) * uw * .3, uy + uh / 2 + Math.sin(a) * uh * .3); g.stroke(); }
  };
  if (!b.mia) {
    unit(x + 150, y + 48, 30, 24); unit(x + 150, y + 90, 30, 24);
    if (S() < .6) unit(x + 188, y + 60, 26, 22);
    g.strokeStyle = '#2b2f33'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 180, y + 60); g.lineTo(x + w - 108, y + 64); g.stroke();
    // satellite dish + vent stacks
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 305, y + 60, 12, 10, 0, 0, TAU); g.fill();
    g.fillStyle = '#e4e7e8'; g.beginPath(); g.ellipse(x + 301, y + 56, 11, 9, -.5, 0, TAU); g.fill(); g.fillStyle = '#9ea6aa'; g.beginPath(); g.arc(x + 301, y + 56, 3, 0, TAU); g.fill();
    for (let q = 0; q < 3; q++) { const vx = x + 60 + q * 26, vy = y + 142; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(vx + 2, vy + 3, 6, 0, TAU); g.fill(); g.fillStyle = '#7d858a'; g.beginPath(); g.arc(vx, vy, 5.5, 0, TAU); g.fill(); g.fillStyle = '#2d3236'; g.beginPath(); g.arc(vx, vy, 3.2, 0, TAU); g.fill(); }
  } else {
    // solar panels + lounge chairs + planters on the beach rooftops
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + w - 150, y + 66, 108, 56);
    g.fillStyle = '#1e3a5a'; g.fillRect(x + w - 152, y + 62, 108, 56);
    g.strokeStyle = 'rgba(180,220,255,.45)'; g.lineWidth = 1; g.beginPath();
    for (let q = 0; q <= 6; q++) { g.moveTo(x + w - 152 + q * 18, y + 62); g.lineTo(x + w - 152 + q * 18, y + 118); } for (let q = 0; q <= 3; q++) { g.moveTo(x + w - 152, y + 62 + q * 18.6); g.lineTo(x + w - 44, y + 62 + q * 18.6); } g.stroke();
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(x + w - 152, y + 62); g.lineTo(x + w - 98, y + 62); g.lineTo(x + w - 125, y + 118); g.lineTo(x + w - 152, y + 118); g.fill();
    for (let q = 0; q < 3; q++) { const cx = x + 190 + q * 28, cy = y + 150; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(cx + 2, cy + 2, 18, 34); g.fillStyle = '#fff'; g.fillRect(cx, cy, 18, 34); g.fillStyle = ['#ff7aa8', '#42c9d4', '#ffd35c'][q]; g.fillRect(cx + 2, cy + 2, 14, 12); }
    for (const px of [x + 26, x + w - 40]) { g.fillStyle = '#3a8a4a'; g.beginPath(); g.arc(px + 7, y + h - 70, 11, 0, TAU); g.fill(); g.fillStyle = '#58b366'; g.beginPath(); g.arc(px + 5, y + h - 73, 6, 0, TAU); g.fill(); }
    if (b.k === 'house') { // pool sparkle
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 52, y + 85, 26, 3); g.fillRect(x + 90, y + 102, 20, 3);
    }
  }
  // roof stains / weathering
  for (let q = 0; q < 14; q++) { g.fillStyle = `rgba(0,0,0,${.03 + S() * .05})`; g.fillRect(x + 14 + S() * (w - 60), y + 14 + S() * (h - 70), 14 + S() * 40, 8 + S() * 22); }
}
// Extruded walls (drawn each frame; the roof sprite is offset by o for parallax depth)
export function drawWalls(g, b, o, n, mode) {
  const { x, y, w, h } = b; if (Math.abs(o.x) < .6 && Math.abs(o.y) < .6) return;
  const faces = [];
  if (o.x > .6) faces.push(['L', x, y, x, y + h, .30]); else if (o.x < -.6) faces.push(['R', x + w, y, x + w, y + h, .5]);
  if (o.y > .6) faces.push(['T', x, y, x + w, y, .22]); else if (o.y < -.6) faces.push(['B', x, y + h, x + w, y + h, .58]);
  const FL = [[.14, .3], [.42, .58], [.7, .86]];
  for (const [k, ax, ay, bx, by, dark] of faces) {
    const quad = () => { g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx + o.x, by + o.y); g.lineTo(ax + o.x, ay + o.y); g.closePath(); };
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    if (mode !== 'lit') {
      quad(); g.fillStyle = b.col; g.fill(); g.fillStyle = `rgba(0,0,0,${dark + .05})`; g.fill();
      if (b.mia) { quad(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); }
      // floor ledges
      g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath();
      for (const f of [.34, .64]) { g.moveTo(ax + o.x * f, ay + o.y * f); g.lineTo(bx + o.x * f, by + o.y * f); } g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    }
    // window grid
    const lit = [], dim = [];
    for (let p = 18; p < len - 22; p += 34) {
      for (let fi = 0; fi < 3; fi++) {
        const [t1, t2] = FL[fi], sx = ax + ux * p, sy = ay + uy * p, ex = sx + ux * 16, ey = sy + uy * 16;
        const poly = [sx + o.x * t1, sy + o.y * t1, ex + o.x * t1, ey + o.y * t1, ex + o.x * t2, ey + o.y * t2, sx + o.x * t2, sy + o.y * t2];
        (hash2((b.x + p) | 0, (b.y * 3 + fi * 7 + (k.charCodeAt(0))) | 0) < .55 * n + .08 ? lit : dim).push(poly);
      }
    }
    const fill = (arr, col) => { if (!arr.length) return; g.beginPath(); for (const p of arr) { g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.lineTo(p[4], p[5]); g.lineTo(p[6], p[7]); g.closePath(); } g.fillStyle = col; g.fill(); };
    if (mode === 'lit') { g.globalCompositeOperation = 'lighter'; fill(lit, 'rgba(255,214,130,.85)'); g.globalCompositeOperation = 'source-over'; }
    else { fill(dim.concat(lit), 'rgba(22,34,46,.78)'); fill(dim, 'rgba(160,210,235,.18)'); }
  }
}

/* ---------------------------------------------------------------- cars */
export function drawCar(g, x, y, a, color, L = 70, Wd = 34, o = {}) {
  const k = (o.kind | 0) % 4, hl = L / 2, hw = Wd / 2 - 1;
  // soft shadow (light from top-left)
  g.save(); g.translate(x + 5, y + 7); g.rotate(a);
  g.fillStyle = 'rgba(0,0,0,.16)'; rr(g, -hl - 4, -hw - 4, L + 8, Wd + 6, 12); g.fill();
  g.fillStyle = 'rgba(0,0,0,.26)'; rr(g, -hl, -hw, L, Wd - 2, 9); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(a);
  // wheels with rims
  for (const wx of [hl * .56, -hl * .58]) for (const s of [-1, 1]) {
    const wy = s * (Wd / 2 - .5); g.fillStyle = '#0a0b0d'; rr(g, wx - 7, wy - 3.2, 14, 6.4, 2.6); g.fill();
    g.fillStyle = '#666c72'; g.fillRect(wx - 2.5, wy - 1 + s * .8, 5, 2);
  }
  const body = () => {
    g.beginPath(); g.moveTo(-hl + 9, -hw); g.lineTo(hl - 16, -hw); g.quadraticCurveTo(hl - 3, -hw, hl, -hw + 8); g.lineTo(hl, hw - 8);
    g.quadraticCurveTo(hl - 3, hw, hl - 16, hw); g.lineTo(-hl + 9, hw); g.quadraticCurveTo(-hl, hw, -hl, hw - 7); g.lineTo(-hl, -hw + 7); g.quadraticCurveTo(-hl, -hw, -hl + 9, -hw); g.closePath();
  };
  body(); g.fillStyle = color; g.fill();
  const bg = g.createLinearGradient(0, -hw, 0, hw);
  bg.addColorStop(0, 'rgba(255,255,255,.34)'); bg.addColorStop(.38, 'rgba(255,255,255,.06)'); bg.addColorStop(.7, 'rgba(0,0,0,.12)'); bg.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = bg; g.fill();
  const hg = g.createLinearGradient(-hl, 0, hl, 0); hg.addColorStop(0, 'rgba(0,0,0,.22)'); hg.addColorStop(.5, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(255,255,255,.12)');
  g.fillStyle = hg; g.fill();
  g.lineWidth = 1.3; g.strokeStyle = 'rgba(0,0,0,.6)'; g.stroke();
  // cabin dims per body style
  const P = [[.14, -.30, .04, -.22], [.18, -.40, .10, -.34], [.10, -.36, .03, -.32], [.06, -.26, -.02, -.2]][k];
  const fx = L * P[0], rx = L * P[1], wf = hw - 3.6, wr = hw - 4.4;
  g.beginPath(); g.moveTo(fx, -wf); g.lineTo(fx + 1, wf); g.lineTo(rx, wr); g.lineTo(rx, -wr); g.closePath();
  const gg = g.createLinearGradient(rx, 0, fx, 0); gg.addColorStop(0, '#0e141a'); gg.addColorStop(.6, '#1b2a37'); gg.addColorStop(1, '#2f4a5e');
  g.fillStyle = gg; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.7)'; g.stroke();
  // roof panel
  const rf = L * P[2], rb = L * P[3]; rr(g, rb, -(wr - 3.3), rf - rb, (wr - 3.3) * 2, 3.5); g.fillStyle = color; g.fill();
  const rg = g.createLinearGradient(0, -wr, 0, wr); rg.addColorStop(0, 'rgba(255,255,255,.4)'); rg.addColorStop(.5, 'rgba(255,255,255,.08)'); rg.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = rg; g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .8; g.stroke();
  if (k === 1) { g.strokeStyle = 'rgba(20,20,22,.8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(rb + 3, -wr + 5); g.lineTo(rf - 3, -wr + 5); g.moveTo(rb + 3, wr - 5); g.lineTo(rf - 3, wr - 5); g.stroke(); }
  // windshield glints
  g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(fx - .5, -wf + 1); g.lineTo(fx - .5, -wf + 8); g.lineTo(fx - 6, -wf + 8.5); g.lineTo(fx - 4, -wf + 1.5); g.closePath(); g.fill();
  // hood + door seams, mirrors
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .8; g.beginPath();
  g.moveTo(fx + 3, -hw + 3); g.lineTo(hl - 10, -hw + 7); g.moveTo(fx + 3, hw - 3); g.lineTo(hl - 10, hw - 7);
  g.moveTo(rf * .35, -hw); g.lineTo(rf * .35, -wf); g.moveTo(rf * .35, hw); g.lineTo(rf * .35, wf);
  g.moveTo(rb - 4, -hw); g.lineTo(rb - 4, -wr); g.moveTo(rb - 4, hw); g.lineTo(rb - 4, wr); g.stroke();
  g.fillStyle = color; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .8;
  for (const s of [-1, 1]) { rr(g, fx - 3, s * (hw + .5) - 1.8, 5, 3.6, 1.5); g.fill(); g.stroke(); }
  // lamps
  g.fillStyle = '#fff6cf'; for (const s of [-1, 1]) { rr(g, hl - 4, s * (hw - 5.5) - 2.6, 4.5, 5.2, 1.6); g.fill(); }
  g.fillStyle = '#ff3030'; for (const s of [-1, 1]) { rr(g, -hl - .5, s * (hw - 5.5) - 2.8, 3.4, 5.6, 1.4); g.fill(); }
  g.fillStyle = '#1a1b1e'; rr(g, hl - 2.5, -3.5, 3, 7, 1); g.fill(); // grille
  if (o.dmg > 0) { g.globalAlpha = Math.min(.55, o.dmg * .55); body(); g.fillStyle = '#0a0806'; g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(fx - 2, -4); g.lineTo(fx - 7, 2); g.lineTo(fx - 4, 7); g.moveTo(fx - 7, 2); g.lineTo(fx - 14, 0); g.stroke(); }
  g.restore();
}
export function drawWreck(g, p, t) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, vert = p.h > p.w, L = Math.max(p.w, p.h), Wd = Math.min(p.w, p.h);
  g.save(); g.translate(cx, cy); if (vert) g.rotate(Math.PI / 2);
  g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -L / 2 + 3, -Wd / 2 + 4, L, Wd, 8); g.fill();
  g.fillStyle = '#0a0a0b'; for (const wx of [L * .28, -L * .3]) for (const s of [-1, 1]) rr(g, wx - 7, s * (Wd / 2 - .5) - 3, 14, 6, 2), g.fill();
  rr(g, -L / 2, -Wd / 2 + 1, L, Wd - 2, 8); const gr = g.createLinearGradient(0, -Wd / 2, 0, Wd / 2); gr.addColorStop(0, '#2c2927'); gr.addColorStop(1, '#0b0a09'); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(255,120,40,.5)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#060606'; rr(g, -L * .28, -Wd / 2 + 6, L * .42, Wd - 12, 3); g.fill();
  g.restore();
  // flames
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const ph = t / 110 + i * 1.7, fx = cx + Math.sin(ph) * 7 + (i - 2) * 4, fy = cy + Math.cos(ph * 1.3) * 6, r = 12 + Math.sin(ph * 2) * 3;
    glow(g, fx, fy, r * 1.6, '#ff6a1a', .45); glow(g, fx, fy - 2, r, '#ffd25a', .5);
  }
  g.globalCompositeOperation = 'source-over';
}

/* ---------------------------------------------------------------- props */
export function drawProp(g, p, t) {
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (p.t === 'crate') {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(p.x + 3, p.y + 4, p.w, p.h);
    g.fillStyle = '#b68648'; g.fillRect(p.x, p.y, p.w, p.h);
    g.fillStyle = 'rgba(255,255,255,.14)'; for (let q = 0; q < p.h; q += 6) g.fillRect(p.x + 2, p.y + q + 1, p.w - 4, 2);
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let q = 5; q < p.h; q += 6) g.fillRect(p.x + 2, p.y + q, p.w - 4, 1);
    g.strokeStyle = '#6a4a22'; g.lineWidth = 2.2; g.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    g.lineWidth = 2; g.beginPath(); g.moveTo(p.x + 2, p.y + 2); g.lineTo(p.x + p.w - 2, p.y + p.h - 2); g.stroke();
    g.fillStyle = '#d6d0c0'; for (const [dx, dy] of [[3, 3], [p.w - 3, 3], [3, p.h - 3], [p.w - 3, p.h - 3]]) g.fillRect(p.x + dx - 1, p.y + dy - 1, 2, 2);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(p.x, p.y, p.w, 1.5); g.fillRect(p.x, p.y, 1.5, p.h);
  } else if (p.t === 'barrel') {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(cx + 3.5, cy + 4.5, 12.5, 11.5, 0, 0, TAU); g.fill();
    const gr = g.createRadialGradient(cx - 4, cy - 4, 1, cx, cy, 13); gr.addColorStop(0, '#ff7a6c'); gr.addColorStop(.6, '#d02a26'); gr.addColorStop(1, '#7c1010');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 12, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 12, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 9, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.stroke();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(cx, cy - 5); g.quadraticCurveTo(cx + 5, cy, cx + 1.5, cy + 4.5); g.quadraticCurveTo(cx - 5, cy + 3, cx - 1.5, cy); g.quadraticCurveTo(cx - 1, cy - 2, cx, cy - 5); g.fill();
    g.fillStyle = '#2c2c2e'; g.beginPath(); g.arc(cx + 7, cy - 6, 1.6, 0, TAU); g.fill();
  } else if (p.t === 'pump') {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(p.x - 3, p.y - 1, p.w + 10, p.h + 8);
    g.fillStyle = '#8d8e88'; g.fillRect(p.x - 6, p.y - 4, p.w + 12, p.h + 8); g.fillStyle = '#c7c7bd'; g.fillRect(p.x - 6, p.y - 4, p.w + 12, 2);
    g.fillStyle = '#e8c53a'; g.fillRect(p.x - 6, p.y - 4, 3, 5); g.fillRect(p.x + p.w + 3, p.y - 4, 3, 5); g.fillRect(p.x - 6, p.y + p.h + 1, 3, 3); g.fillRect(p.x + p.w + 3, p.y + p.h + 1, 3, 3);
    const gr = g.createLinearGradient(p.x, 0, p.x + p.w, 0); gr.addColorStop(0, '#e0503e'); gr.addColorStop(1, '#8e1f16');
    g.fillStyle = gr; rr(g, p.x, p.y, p.w, p.h, 3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#10151a'; g.fillRect(p.x + 3, p.y + 4, p.w - 6, 7); g.fillStyle = '#8bff9a'; g.fillRect(p.x + 4, p.y + 5, p.w - 8, 2);
    g.fillStyle = '#fff'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillText('FUEL', cx, p.y + p.h - 5);
    g.strokeStyle = '#111'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x + p.w, p.y + 14); g.quadraticCurveTo(p.x + p.w + 8, p.y + 20, p.x + p.w + 3, p.y + 26); g.stroke();
  } else if (p.t === 'atm' || p.t === 'atm0') {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(p.x + 3, p.y + 4, p.w, p.h);
    const gr = g.createLinearGradient(p.x, p.y, p.x, p.y + p.h); gr.addColorStop(0, p.t === 'atm' ? '#6d7f90' : '#4a4c50'); gr.addColorStop(1, p.t === 'atm' ? '#3f4c58' : '#232427');
    g.fillStyle = gr; rr(g, p.x, p.y, p.w, p.h, 3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = p.t === 'atm' ? '#7CFF8A' : '#0c0c0d'; g.fillRect(p.x + 3, p.y + 3, p.w - 6, 8);
    if (p.t === 'atm') { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(p.x + 3, p.y + 3, p.w - 6, 2); }
    g.fillStyle = 'rgba(255,255,255,.4)'; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) g.fillRect(p.x + 4 + c * 5, p.y + 14 + r * 4, 3, 2.4);
    g.fillStyle = '#111'; g.fillRect(p.x + 4, p.y + p.h - 4, p.w - 8, 2);
  } else if (p.t === 'hyd') {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx + 2, cy + 3, 6, 5, 0, 0, TAU); g.fill();
    g.fillStyle = '#c92d2b'; g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.fill(); g.fillRect(cx - 8, cy - 2, 16, 4);
    g.fillStyle = '#ff7769'; g.beginPath(); g.arc(cx - 1, cy - 1, 3, 0, TAU); g.fill(); g.fillStyle = '#e7e7e7'; g.beginPath(); g.arc(cx - 8, cy, 2, 0, TAU); g.arc(cx + 8, cy, 2, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .8; g.beginPath(); g.arc(cx, cy, 5.5, 0, TAU); g.stroke();
  } else { g.fillStyle = '#e22'; g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill(); }
}

/* ---------------------------------------------------------------- people */
function drawHair(g, v) {
  const hc = v.hc || '#222', sk = v.sk || '#e8b98f';
  if (v.h == 2 || v.h == 4) { g.fillStyle = hc; g.beginPath(); g.arc(-1, 0, v.h == 4 ? 10.5 : 8.4, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .8; g.stroke(); }
  if (v.h == 5) { g.fillStyle = hc; g.beginPath(); g.ellipse(-10, 0, 5, 3, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-6, 0, 2.5, 0, TAU); g.fill(); }
  const hg = g.createRadialGradient(-1.5, -1.5, 1, 0, 0, 6.5); hg.addColorStop(0, sk); hg.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = sk; g.beginPath(); g.arc(0, 0, 5.8, 0, TAU); g.fill(); g.fillStyle = hg; g.fill();
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = .9; g.stroke();
  g.fillStyle = hc;
  if (v.h == 1 || v.h == 2 || v.h == 5) { g.beginPath(); g.arc(-.5, 0, 5.9, 1.55, 4.73); g.fill(); }
  if (v.h == 3) { g.fillRect(-6, -1.6, 12, 3.2); }
  if (v.hat == 1) { g.fillStyle = v.hatc || '#2b4cff'; g.beginPath(); g.arc(0, 0, 6.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(0, 0, 6.3, 1.3, 4.9); g.fill(); g.fillStyle = v.hatc || '#2b4cff'; rr(g, 3, -5.2, 8, 10.4, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, 3, 1, 8, 4.2, 2); g.fill(); }
  if (v.hat == 2) { g.fillStyle = v.hatc || '#2b4cff'; g.beginPath(); g.arc(0, 0, 6.8, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(0, 0, 3.2, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, 6.8, 0, TAU); g.stroke(); }
  if (v.sh) { g.fillStyle = '#0c0c0e'; rr(g, 2, -4.8, 3.6, 9.6, 1.4); g.fill(); g.fillStyle = 'rgba(160,220,255,.5)'; g.fillRect(2.4, -4, 1, 3); }
}
export function drawPed(g, x, y, a, c, gun, fl, av, e, pose) {
  const v = av || { h: 1, hc: '#222', sk: '#e8b98f', hat: 0, sh: 0 };
  let sw = 0;
  if (e) {
    const sp = e._px == null ? 0 : Math.hypot(x - e._px, y - e._py); e._px = x; e._py = y;
    if (sp > 12) { e._sp = 0; } else { e._ph = (e._ph || 0) + sp * .5; e._sp = (e._sp || 0) * .65 + Math.min(sp, 3) * .35; }
    sw = Math.sin(e._ph || 0) * Math.min(1, (e._sp || 0) / 1.1);
  }
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 3.5, y + 4.5, 9.5, 8, 0, 0, TAU); g.fill();
  g.save(); g.translate(x, y); g.rotate(a + (pose && pose.rot || 0)); if (pose && pose.lean) g.translate(pose.lean, 0);
  // shoes
  g.fillStyle = '#17171b'; g.beginPath(); g.ellipse(sw * 5.5, -3.8, 4.4, 2.8, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-sw * 5.5, 3.8, 4.4, 2.8, 0, 0, TAU); g.fill();
  // arms
  const sk = v.sk || '#e8b98f', armW = 3.6;
  g.lineCap = 'round';
  const arm = (sy, hx, hy) => {
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = armW + 1.4; g.beginPath(); g.moveTo(0, sy); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = c; g.lineWidth = armW; g.beginPath(); g.moveTo(0, sy); g.lineTo(hx * .78, sy + (hy - sy) * .78); g.stroke();
    g.fillStyle = sk; g.beginPath(); g.arc(hx, hy, 2.1, 0, TAU); g.fill();
  };
  if (pose && (pose.L || pose.R)) {
    if (pose.L) arm(-6.8, pose.L[0], pose.L[1]); else arm(-7, -sw * 6, -9.2);
    if (pose.R) arm(6.8, pose.R[0], pose.R[1]); else arm(7, sw * 6, 9.2);
  }
  else if (gun) { arm(-6.8, 11, -1.2); arm(6.8, 12.5, 2.4); }
  else { arm(-7, -sw * 6, -9.2); arm(7, sw * 6, 9.2); }
  // torso
  g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 5.6, 9.6, 0, 0, TAU); g.fill();
  const tg = g.createLinearGradient(-5, -9, 5, 9); tg.addColorStop(0, 'rgba(255,255,255,.28)'); tg.addColorStop(.5, 'rgba(255,255,255,0)'); tg.addColorStop(1, 'rgba(0,0,0,.35)');
  g.fillStyle = tg; g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.stroke();
  if (e && e.cop) { g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(1, -3.5, 1.4, 0, TAU); g.fill(); g.fillStyle = '#0d1a52'; g.fillRect(-5, -.8, 4, 1.6); }
  if (e && e.swat) { g.fillStyle = '#0c1016'; rr(g, -4.6, -7.6, 9.4, 15.2, 2.4); g.fill(); g.fillStyle = '#2a3340'; for (const py of [-5.6, 2.2]) { rr(g, 1.4, py, 3, 3.4, .8); g.fill(); } g.fillStyle = '#f2c94c'; g.fillRect(-4, -.6, 3, 1.2); }
  if (e && e.hitman) { g.fillStyle = 'rgba(190,200,210,.85)'; rr(g, -4.2, -6.8, 8.4, 13.6, 2.2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .7; g.stroke(); g.fillStyle = '#c0141c'; g.fillRect(-1, -1, 2.6, 2); }
  if (pose && pose.held) pose.held(g);
  if (gun) {
    g.fillStyle = '#16171a'; rr(g, 9, 1, 14, 3.3, 1); g.fill(); g.fillStyle = '#2b2d31'; g.fillRect(9, 1, 8, 1.2); g.fillStyle = '#16171a'; g.fillRect(10, 3.5, 3, 3.4);
    if (fl > 0) { g.globalCompositeOperation = 'lighter'; glow(g, 27, 2.6, 15, '#ffb030', .9); glow(g, 26, 2.6, 7, '#fff2b0', 1); g.globalCompositeOperation = 'source-over'; }
  }
  g.translate(-.5, 0); drawHair(g, v);
  if (e && e.cop && !e.swat) { g.fillStyle = '#10256e'; g.beginPath(); g.arc(0, 0, 6.4, 0, TAU); g.fill(); g.fillStyle = '#0a1647'; rr(g, 4, -5, 7, 10, 3); g.fill(); g.fillStyle = '#f2c94c'; g.beginPath(); g.arc(1.5, 0, 1.6, 0, TAU); g.fill(); }
  if (e && e.swat) { g.fillStyle = '#1b222c'; g.beginPath(); g.arc(0, 0, 7.2, 0, TAU); g.fill(); g.fillStyle = '#2d3744'; g.beginPath(); g.arc(-.6, 0, 5.2, 0, TAU); g.fill(); g.fillStyle = '#071018'; rr(g, 2.4, -5, 4.6, 10, 2); g.fill(); g.fillStyle = 'rgba(120,200,255,.45)'; g.fillRect(3.4, -4, 1.2, 3); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(0, 0, 7.2, 0, TAU); g.stroke(); }
  if (e && e.hitman) { g.fillStyle = '#0b0b0f'; g.beginPath(); g.arc(-.6, 0, 6.2, 1.5, 4.8); g.fill(); g.fillStyle = '#05050a'; rr(g, 2, -4.8, 3.6, 9.6, 1.4); g.fill(); }
  if (pose && pose.after) pose.after(g);
  g.restore();
}
export function drawRagdoll(g, r, ST) {
  const p = r.p; g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,.25)'; for (const q of p) { g.beginPath(); g.arc(q.x + 3, q.y + 4, 3.5, 0, TAU); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 6.4; g.beginPath(); for (const [a, b] of ST) { g.moveTo(p[a].x, p[a].y); g.lineTo(p[b].x, p[b].y); } g.stroke();
  g.strokeStyle = r.col; g.lineWidth = 4.4; g.beginPath(); for (const [a, b] of ST) { g.moveTo(p[a].x, p[a].y); g.lineTo(p[b].x, p[b].y); } g.stroke();
  g.fillStyle = '#e8b98f'; for (const i of [2, 3]) { g.beginPath(); g.arc(p[i].x, p[i].y, 2.5, 0, TAU); g.fill(); }
  g.fillStyle = '#17171b'; for (const i of [4, 5]) { g.beginPath(); g.arc(p[i].x, p[i].y, 2.8, 0, TAU); g.fill(); }
  g.fillStyle = '#e8b98f'; g.beginPath(); g.arc(p[0].x, p[0].y, 5.6, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#2a2018'; g.beginPath(); g.arc(p[0].x - .8, p[0].y - .5, 5.6, 2.3, 5.2); g.fill();
}

/* ---------------------------------------------------------------- post FX */
export class Post {
  constructor() { this.s1 = mkCanvas(2, 2); this.s2 = mkCanvas(2, 2); this.s3 = mkCanvas(2, 2); this.hp0 = 100; this.flash = 0; }
  bloom(g, cv, W, H, amt) {
    const w1 = Math.max(2, W >> 2), h1 = Math.max(2, H >> 2), w2 = Math.max(2, W >> 4), h2 = Math.max(2, H >> 4);
    if (this.s1.width !== w1 || this.s1.height !== h1) { this.s1.width = w1; this.s1.height = h1; this.s2.width = w1; this.s2.height = h1; this.s3.width = w2; this.s3.height = h2; }
    const a = this.s1.getContext('2d'), b = this.s2.getContext('2d'), c = this.s3.getContext('2d');
    a.globalCompositeOperation = 'copy'; a.imageSmoothingEnabled = true; a.drawImage(cv, 0, 0, w1, h1);
    b.globalCompositeOperation = 'copy'; b.drawImage(this.s1, 0, 0);
    a.globalCompositeOperation = 'multiply'; a.drawImage(this.s2, 0, 0); a.drawImage(this.s2, 0, 0); // keep only the brights
    c.globalCompositeOperation = 'copy'; c.imageSmoothingEnabled = true; c.drawImage(this.s1, 0, 0, w2, h2);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter';
    g.globalAlpha = amt * .7; g.drawImage(this.s1, 0, 0, w1, h1, 0, 0, W, H);
    g.globalAlpha = amt * 1.1; g.drawImage(this.s3, 0, 0, w2, h2, 0, 0, W, H);
    g.restore();
  }
  apply(g, cv, W, H, st) {
    // st: {n, inside, hp, dead, deadMax, heat, spotted, t}
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const n = st.n || 0;
    this.bloom(g, cv, W, H, st.inside ? .1 : .06 + .3 * n);
    // colour grade: warm golden light by day, cold blue at night
    g.globalCompositeOperation = 'soft-light';
    if (!st.inside) {
      g.fillStyle = `rgba(255,160,70,${.34 * (1 - n)})`; g.fillRect(0, 0, W, H);
      g.fillStyle = `rgba(40,90,210,${.32 * n})`; g.fillRect(0, 0, W, H);
    }
    g.globalCompositeOperation = 'overlay';
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(255,200,140,.07)'); lg.addColorStop(1, 'rgba(20,60,110,.12)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    // contrast bump
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = .22; g.drawImage(cv, 0, 0); g.globalAlpha = 1;
    // film grain
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = .07; g.fillStyle = g.createPattern(tex('grain'), 'repeat');
    g.save(); g.translate((Math.random() * 160) | 0, (Math.random() * 160) | 0); g.fillRect(-160, -160, W + 320, H + 320); g.restore(); g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    // vignette
    const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .38, W / 2, H / 2, Math.hypot(W, H) * .56);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(4,6,14,${.5 + .15 * n})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    // damage + low health
    if (st.hp < this.hp0 - .5) this.flash = Math.min(1, this.flash + (this.hp0 - st.hp) / 25);
    this.hp0 = st.hp; this.flash = Math.max(0, this.flash - .035);
    const low = st.hp > 0 && st.hp < 30 ? (.25 + .2 * Math.sin(st.t / 180)) * (1 - st.hp / 30) : 0, dm = Math.max(this.flash * .55, low);
    if (dm > .01 && !st.inside) { const rg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) * .55); rg.addColorStop(0, 'rgba(200,0,0,0)'); rg.addColorStop(1, `rgba(200,10,10,${dm})`); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
    // police lights bleeding in from the screen edges while wanted + spotted
    if (st.heat >= 1 && st.spotted && !st.inside) {
      const ph = Math.floor(st.t / 260) % 2, a = .14 + .05 * Math.sin(st.t / 70);
      g.globalCompositeOperation = 'lighter';
      for (const [x, col] of [[0, ph ? '255,40,60' : '40,90,255'], [W, ph ? '40,90,255' : '255,40,60']]) {
        const pg = g.createRadialGradient(x, H * .35, 0, x, H * .35, Math.min(W, H) * .7); pg.addColorStop(0, `rgba(${col},${a})`); pg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = pg; g.fillRect(0, 0, W, H);
      }
      g.globalCompositeOperation = 'source-over';
    }
    // WASTED
    if (st.dead > 0) {
      const p = Math.min(1, (st.deadMax - st.dead) / 1.2);
      g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${.9 * p})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${.35 * p})`; g.fillRect(0, 0, W, H);
      const fs = Math.min(W * .16, 150) * (1.15 - .15 * p);
      g.globalAlpha = p; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${fs}px "Bebas Neue","Impact","Arial Black",sans-serif`;
      g.lineWidth = fs * .08; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.strokeText('WASTED', W / 2, H / 2); g.fillStyle = '#c4131f'; g.fillText('WASTED', W / 2, H / 2);
      g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
    }
    g.restore();
  }
}
