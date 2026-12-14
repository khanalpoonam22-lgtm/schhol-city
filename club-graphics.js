// Club interior art: baked static room (bar, stage, VIP lounge, arcade room) + animated floor, screens and lights.
const TAU = Math.PI * 2;
const FONT = "'Rajdhani','Segoe UI',Arial,sans-serif";
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function glow(g, x, y, r, c, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c); k.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalAlpha = a; g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
function neonLine(g, x0, y0, x1, y1, c, w = 3) { g.save(); g.lineCap = 'round'; g.shadowColor = c; g.shadowBlur = 14; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#fff'; g.globalAlpha = .55; g.lineWidth = w * .35; g.stroke(); g.restore(); }
function neonText(g, s, x, y, c, size = 20) { g.save(); g.textAlign = 'center'; g.font = `900 ${size}px ${FONT}`; g.shadowColor = c; g.shadowBlur = 16; g.fillStyle = c; g.fillText(s, x, y); g.shadowBlur = 4; g.fillStyle = '#fff'; g.globalAlpha = .75; g.fillText(s, x, y); g.restore(); }

export const ARC_CABS = [{ x: 70, y: 700, w: 60, h: 55, id: 'snake', col: '#37ffb0', nm: 'SNAKE' }, { x: 170, y: 700, w: 60, h: 55, id: 'blaster', col: '#ff5a5a', nm: 'BLASTER' }, { x: 270, y: 700, w: 60, h: 55, id: 'turbo', col: '#37c7ff', nm: 'TURBO' }];

export class ClubGfx {
  bake(CW, CH) {
    if (this.bg && this.bg.width === CW) return this.bg;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
    // polished floor
    g.fillStyle = '#120a22'; g.fillRect(0, 0, CW, CH);
    for (let x = 0; x < CW; x += 100) for (let y = 0; y < CH; y += 100) { g.fillStyle = (x / 100 + y / 100) % 2 ? '#150c28' : '#10081f'; g.fillRect(x, y, 100, 100); }
    g.strokeStyle = 'rgba(160,110,255,.07)'; g.lineWidth = 1; for (let x = 0; x <= CW; x += 100) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CH); g.stroke(); } for (let y = 0; y <= CH; y += 100) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
    // back wall + LED screen wall behind the DJ
    const wl = g.createLinearGradient(0, 0, 0, 62); wl.addColorStop(0, '#05030b'); wl.addColorStop(1, '#241047'); g.fillStyle = wl; g.fillRect(0, 0, CW, 62);
    for (let x = 20; x < CW; x += 46) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x, 6, 2, 50); }
    neonLine(g, 0, 60, CW, 60, '#ff4fd8', 3); neonLine(g, 0, 66, CW, 66, '#6a4bff', 1.5);
    // stage + DJ booth
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(506, 74, 388, 112);
    const st = g.createLinearGradient(0, 70, 0, 180); st.addColorStop(0, '#2a2140'); st.addColorStop(1, '#14102a'); g.fillStyle = st; rr(g, 500, 68, 400, 112, 8); g.fill(); g.strokeStyle = '#ff4fd8'; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#ffffff0a' : '#00000022'; g.fillRect(506 + i * 19.5, 74, 19.5, 100); }
    g.fillStyle = '#0a0a10'; rr(g, 600, 120, 200, 50, 6); g.fill(); g.fillStyle = '#1d2030'; rr(g, 604, 124, 192, 20, 4); g.fill();
    for (const dx of [625, 775]) { g.fillStyle = '#05060a'; g.beginPath(); g.arc(dx, 148, 20, 0, TAU); g.fill(); g.strokeStyle = '#6a7080'; g.lineWidth = 2; g.beginPath(); g.arc(dx, 148, 15, 0, TAU); g.stroke(); g.beginPath(); g.arc(dx, 148, 6, 0, TAU); g.stroke(); }
    g.fillStyle = '#0c0d14'; rr(g, 665, 128, 70, 26, 3); g.fill(); g.fillStyle = '#7fd4ff'; g.fillRect(670, 132, 60, 14);
    for (const sx of [470, 930]) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(sx - 22, 84, 52, 100); g.fillStyle = '#0b0b10'; rr(g, sx - 26, 78, 52, 100, 5); g.fill(); g.strokeStyle = '#2b2f3c'; g.lineWidth = 2; g.stroke(); }
    // bar
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 236, 54, 380);
    const bk = g.createLinearGradient(0, 0, 44, 0); bk.addColorStop(0, '#1a0e26'); bk.addColorStop(1, '#2e1a42'); g.fillStyle = bk; g.fillRect(0, 232, 46, 384);
    for (let r = 0; r < 3; r++) { g.fillStyle = '#4a2c63'; g.fillRect(6 + r * 12, 240, 3, 368); }
    for (let i = 0; i < 18; i++) { const by = 246 + i * 20, col = ['#2fd47a', '#e0457b', '#3a7bd5', '#ffd23f', '#9b59ff', '#ff8a2a'][i % 6]; g.fillStyle = col; g.globalAlpha = .85; rr(g, 12 + (i % 3) * 11, by, 6, 14, 2); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff6'; g.fillRect(14 + (i % 3) * 11, by + 1, 1.5, 11); }
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, 66, 256, 52, 352, 8); g.fill();
    const bw = g.createLinearGradient(56, 0, 112, 0); bw.addColorStop(0, '#5a3418'); bw.addColorStop(.5, '#8a5a2e'); bw.addColorStop(1, '#4a2a12'); g.fillStyle = bw; rr(g, 58, 248, 54, 352, 8); g.fill();
    g.fillStyle = '#c99a62'; rr(g, 58, 248, 14, 352, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(60, 252, 3, 344);
    neonLine(g, 114, 256, 114, 596, '#37d6ff', 3);
    for (let i = 0; i < 6; i++) { const sy = 275 + i * 60; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(142, sy + 3, 11, 0, TAU); g.fill(); g.fillStyle = '#8a1b3d'; g.beginPath(); g.arc(141, sy, 11, 0, TAU); g.fill(); g.fillStyle = '#c93a68'; g.beginPath(); g.arc(139, sy - 2, 7, 0, TAU); g.fill(); }
    // outer neon frame
    g.strokeStyle = '#ff4fd8'; g.lineWidth = 6; g.shadowColor = '#ff4fd8'; g.shadowBlur = 18; g.strokeRect(3, 3, CW - 6, CH - 6); g.shadowBlur = 0;
    // VIP lounge
    const vc = g.createLinearGradient(1060, 70, 1390, 710); vc.addColorStop(0, '#4a0e22'); vc.addColorStop(1, '#2a0714'); g.fillStyle = vc; g.fillRect(1060, 70, 330, 640);
    g.strokeStyle = 'rgba(255,210,100,.18)'; g.lineWidth = 1.5; for (let x = 1070; x < 1390; x += 40) for (let y = 80; y < 710; y += 40) { g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 40, y + 20); g.lineTo(x + 20, y + 40); g.lineTo(x, y + 20); g.closePath(); g.stroke(); }
    g.strokeStyle = '#d8b24a'; g.lineWidth = 4; g.strokeRect(1066, 76, 318, 628);
    for (const r of [[1050, 80, 10, 300], [1050, 440, 10, 260]]) { const wg = g.createLinearGradient(r[0], 0, r[0] + 10, 0); wg.addColorStop(0, '#e8c76a'); wg.addColorStop(1, '#8a6a24'); g.fillStyle = wg; g.fillRect(r[0], r[1], r[2], r[3]); }
    // dice table
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 1156, 208, 124, 84, 18); g.fill(); g.fillStyle = '#3a210f'; rr(g, 1146, 196, 128, 88, 20); g.fill(); g.fillStyle = '#0d7a45'; rr(g, 1153, 203, 114, 74, 15); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 1.5; rr(g, 1160, 210, 100, 60, 11); g.stroke();
    for (const [dx, dy, dc] of [[1190, 236, '#e63946'], [1196, 240, '#3a86ff'], [1230, 230, '#ffd23f'], [1236, 250, '#111']]) { g.fillStyle = dc; g.beginPath(); g.arc(dx, dy, 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.setLineDash([2, 2]); g.lineWidth = 1; g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#fff'; for (const [dx, dy] of [[1214, 238], [1220, 244]]) { g.fillRect(dx, dy, 8, 8); g.fillStyle = '#111'; g.fillRect(dx + 2, dy + 2, 2, 2); g.fillRect(dx + 5, dy + 5, 2, 2); g.fillStyle = '#fff'; }
    // pool table
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, 1136, 398, 150, 90, 12); g.fill(); g.fillStyle = '#4a2a12'; rr(g, 1130, 390, 150, 90, 12); g.fill(); g.fillStyle = '#0f7a46'; rr(g, 1141, 401, 128, 68, 6); g.fill();
    g.fillStyle = '#000'; for (const [px, py] of [[1141, 401], [1205, 401], [1269, 401], [1141, 469], [1205, 469], [1269, 469]]) { g.beginPath(); g.arc(px, py, 5, 0, TAU); g.fill(); }
    for (const [bx, by, bc] of [[1170, 435, '#fff'], [1225, 435, '#f2d41a'], [1233, 430, '#d62828'], [1233, 440, '#1c4fd1'], [1241, 435, '#111']]) { g.fillStyle = bc; g.beginPath(); g.arc(bx, by, 3.6, 0, TAU); g.fill(); }
    g.strokeStyle = '#d9b27a'; g.lineWidth = 3; g.beginPath(); g.moveTo(1290, 400); g.lineTo(1330, 520); g.stroke();
    // slot machines
    for (const sy of [140, 220, 300]) {
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(1306, sy + 6, 52, 62); g.fillStyle = '#7a0f18'; rr(g, 1300, sy, 52, 62, 6); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(1300, sy, 52, 8);
      g.fillStyle = '#0b0b10'; g.fillRect(1306, sy + 14, 34, 22); g.fillStyle = '#fff'; for (let q = 0; q < 3; q++) g.fillRect(1308 + q * 11, sy + 16, 9, 18);
      g.fillStyle = '#c0c4cc'; g.fillRect(1306, sy + 42, 34, 10); g.fillStyle = '#e63946'; g.beginPath(); g.arc(1346, sy + 18, 3, 0, TAU); g.fill();
    }
    // VIP sofas + side tables
    for (const [sx, sy, sw, sh] of [[1090, 560, 140, 50], [1240, 560, 130, 50], [1330, 440, 40, 100]]) { g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, sx + 4, sy + 5, sw, sh, 10); g.fill(); g.fillStyle = '#6b1530'; rr(g, sx, sy, sw, sh, 10); g.fill(); g.fillStyle = '#8a2144'; rr(g, sx + 4, sy + 4, sw - 8, sh - 8, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(sx + 6, sy + 5, sw - 12, 3); }
    g.fillStyle = '#d8b24a'; g.beginPath(); g.arc(1190, 640, 15, 0, TAU); g.fill(); g.fillStyle = '#7a5c18'; g.beginPath(); g.arc(1190, 640, 10, 0, TAU); g.fill();
    // arcade room
    const ac = g.createLinearGradient(30, 640, 390, 870); ac.addColorStop(0, '#0c1a38'); ac.addColorStop(1, '#190c38'); g.fillStyle = ac; g.fillRect(30, 640, 360, 230);
    const R = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#ff4fd8', '#37ffb0', '#ffd23f', '#37c7ff'][i % 4]; g.globalAlpha = .5; const px = 34 + R(i) * 350, py = 664 + R(i + 99) * 200; g.fillRect(px, py, 3, 3); g.fillRect(px + 3, py + 3, 3, 3); g.globalAlpha = 1; }
    g.strokeStyle = '#37c7ff'; g.lineWidth = 4; g.shadowColor = '#37c7ff'; g.shadowBlur = 14; g.strokeRect(30, 640, 360, 230); g.shadowBlur = 0;
    g.fillStyle = '#07101f'; g.fillRect(30, 640, 360, 36); neonLine(g, 30, 676, 390, 676, '#ff4fd8', 2.5);
    neonText(g, 'ARCADE ROOM', 210, 667, '#ffe45e', 24);
    // bean bags + claw machine
    for (const [bx, by, bc] of [[345, 820, '#e0457b'], [95, 830, '#3a86ff'], [150, 835, '#2fd47a']]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(bx + 3, by + 5, 22, 17, 0, 0, TAU); g.fill(); g.fillStyle = bc; g.beginPath(); g.ellipse(bx, by, 22, 17, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(bx - 5, by - 5, 10, 6, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(346, 696, 38, 44); g.fillStyle = '#c93a68'; rr(g, 340, 690, 40, 46, 4); g.fill(); g.fillStyle = '#0c1a38'; g.fillRect(345, 697, 30, 28); g.fillStyle = '#ffd23f'; for (const [x, y] of [[350, 712], [358, 716], [366, 710], [353, 720], [367, 720]]) { g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); }
    // exit mat
    g.fillStyle = '#1f6b3a'; rr(g, 650, CH - 14, 100, 14, 3); g.fill(); g.fillStyle = '#fff'; g.font = `700 10px ${FONT}`; g.textAlign = 'center'; g.fillText('EXIT', 700, CH - 4);
    neonText(g, 'BAR', 86, 232, '#37d6ff', 18); neonText(g, 'DJ KANE', 700, 52, '#ff4fd8', 20); neonText(g, 'VIP LOUNGE · HIGH ROLLERS', 1225, 56, '#ffd23f', 17);
    g.fillStyle = '#ffffffcc'; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.fillText('DICE', 1210, 190); g.fillText('POOL', 1205, 384); g.fillText('SLOTS', 1325, 126);
    return (this.bg = c);
  }
  // everything that sits under the people
  under(g, I, t, bp, CW, CH) {
    g.drawImage(this.bake(CW, CH), 0, 0);
    const beat = 1 - bp;
    // wall visualizer
    for (let i = 0; i < 28; i++) { const h = 6 + (Math.sin(t * 6 + i * .7) * .5 + .5) * 38 * (.4 + beat * .8); g.fillStyle = `hsl(${(i * 12 + t * 80) % 360},95%,60%)`; g.fillRect(520 + i * 13.2, 56 - h, 9, h); }
    // dance floor: raised LED panels
    g.fillStyle = '#05030c'; g.fillRect(392, 292, 616, 416);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) {
      const on = (i + j + I.bn) % 2 === 0, d = Math.hypot(i - 5.5, j - 3.5), pulse = Math.sin(t * 5 - d * 1.1) * .5 + .5;
      g.fillStyle = on ? `hsl(${(i * 30 + j * 30 + I.bn * 60) % 360},90%,${38 + 22 * beat + 12 * pulse}%)` : `hsl(${(i * 20 + t * 40) % 360},50%,${10 + 8 * pulse}%)`; g.fillRect(400 + i * 50, 300 + j * 50, 48, 48);
      if (on) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(400 + i * 50, 300 + j * 50, 48, 4); }
    }
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 12; g.strokeStyle = `hsl(${t * 90 % 360},100%,70%)`; g.lineWidth = 3; g.strokeRect(394, 294, 612, 412); g.restore();
    // speakers pulse
    for (const sx of [470, 930]) { const k = 1 + beat * .12; g.fillStyle = '#16171f'; g.beginPath(); g.arc(sx, 112, 20 * k, 0, TAU); g.fill(); g.strokeStyle = '#59606f'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#05060a'; g.beginPath(); g.arc(sx, 112, 9 * k, 0, TAU); g.fill(); g.fillStyle = '#16171f'; g.beginPath(); g.arc(sx, 152, 13 * k, 0, TAU); g.fill(); g.stroke(); }
    // bar underglow flicker
    glow(g, 114, 430, 120, '#37d6ff', .12 + .04 * Math.sin(t * 3));
    // arcade cabinets (animated screens)
    for (const c of ARC_CABS) this.cabinet(g, c, t);
    if (I.vz) { g.fillStyle = '#7a0f18'; }
    if (!I.vz) { // velvet rope
      g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(1052, 384); g.quadraticCurveTo(1056, 410, 1052, 436); g.stroke(); g.fillStyle = '#d8b24a'; for (const y of [380, 440]) { g.beginPath(); g.arc(1055, y, 5, 0, TAU); g.fill(); }
      g.fillStyle = '#c0182b'; g.beginPath(); g.moveTo(1054, 386); g.quadraticCurveTo(1062, 410, 1054, 434); g.lineTo(1050, 434); g.quadraticCurveTo(1058, 410, 1050, 386); g.fill();
    }
  }
  cabinet(g, c, t) {
    const { x, y, w, h, col, nm, id } = c;
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, x + 4, y + 6, w, h, 6); g.fill();
    g.fillStyle = '#161228'; rr(g, x, y, w, h, 6); g.fill(); g.strokeStyle = col; g.lineWidth = 2; g.shadowColor = col; g.shadowBlur = 10; rr(g, x, y, w, h, 6); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = col; g.globalAlpha = .85; g.fillRect(x + 4, y + 3, w - 8, 9); g.globalAlpha = 1; g.fillStyle = '#05030c'; g.font = `900 8px ${FONT}`; g.textAlign = 'center'; g.fillText(nm, x + w / 2, y + 11);
    g.fillStyle = '#000'; g.fillRect(x + 6, y + 15, w - 12, 22);
    g.save(); g.beginPath(); g.rect(x + 6, y + 15, w - 12, 22); g.clip();
    if (id === 'snake') { g.fillStyle = col; for (let i = 0; i < 6; i++) g.fillRect(x + 9 + ((t * 18 + i * 4) % 36), y + 26 + Math.sin((t * 4 + i) * .8) * 3, 4, 4); g.fillStyle = '#ff5fb0'; g.fillRect(x + 40, y + 20, 4, 4); }
    else if (id === 'blaster') { g.fillStyle = '#6aa84f'; for (let i = 0; i < 4; i++) g.fillRect(x + 8 + ((t * 10 + i * 13) % 40), y + 18 + i * 4, 4, 4); g.fillStyle = '#ffe58a'; g.fillRect(x + 30, y + 31, 6, 4); if (Math.floor(t * 6) % 2) g.fillRect(x + 36, y + 32, 8, 1.5); }
    else { g.fillStyle = '#2e3138'; g.fillRect(x + 18, y + 15, 24, 22); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(x + 29, y + 15 + ((t * 30 + i * 8) % 22), 2, 4); g.fillStyle = col; g.fillRect(x + 25 + Math.sin(t * 2) * 6, y + 30, 6, 5); }
    g.restore(); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 6, y + 15, w - 12, 5);
    g.fillStyle = '#2a2542'; rr(g, x + 5, y + 40, w - 10, 12, 3); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(x + 16, y + 46, 3.2, 0, TAU); g.fill();
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffd23f', '#37c7ff', '#7CFF8A'][i]; g.beginPath(); g.arc(x + 33 + i * 8, y + 46, 2.4, 0, TAU); g.fill(); }
    glow(g, x + w / 2, y + 26, 54, col, .18 + .05 * Math.sin(t * 5 + x));
  }
  // light show on top of everything
  over(g, I, t, CW, CH) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const sx = 560 + i * 70, a = Math.PI / 2 + Math.sin(t * 1.3 + i * 1.7) * .7, L = 560, c = `hsl(${(t * 50 + i * 70) % 360},100%,55%)`;
      g.save(); g.translate(sx, 70); g.rotate(a - Math.PI / 2); const k = g.createLinearGradient(0, 0, 0, L); k.addColorStop(0, c); k.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .13; g.fillStyle = k; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(46, L); g.lineTo(-46, L); g.closePath(); g.fill(); g.restore();
    }
    for (let i = 0; i < 3; i++) glow(g, 700 + Math.cos(t + i * 2) * 260, 500 + Math.sin(t * 1.3 + i * 2) * 160, 120, `hsl(${(t * 60 + i * 120) % 360},90%,55%)`, .16);
    // disco ball sparkles
    for (let i = 0; i < 14; i++) { const a = t * .8 + i * 1.9, r = 40 + (i * 53 % 230); g.fillStyle = `hsla(${(i * 40 + t * 100) % 360},100%,75%,.7)`; g.fillRect(700 + Math.cos(a) * r * 1.5, 500 + Math.sin(a * 1.2) * r, 3, 3); }
    g.restore();
    // disco ball
    g.fillStyle = '#c8cfdc'; g.beginPath(); g.arc(700, 300, 11, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(692 + Math.sin(t * 3) * 3, 295, 3, 3); g.fillStyle = '#6b7388'; g.fillRect(699, 258, 2, 32);
    if (I.vz) glow(g, 1225, 380, 190, '#ffcf70', .14);
  }
}
