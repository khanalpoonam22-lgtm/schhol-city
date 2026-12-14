// Top-down supercar art: Lamborghini Aventador-style, Ferrari F8-style and Bugatti Chiron-style.
// Every car points to +x (nose). Length is 88px. Proportions follow the real cars' plan view:
// wheelbase ~57% of length, width ~43-45% of length, wide haunches and a narrower nose.
const TAU = Math.PI * 2;
const cache = new Map();
const probe = document.createElement('canvas'); probe.width = probe.height = 1;
const pg = probe.getContext('2d', { willReadFrequently: true });
export function rgb(c) {
  let v = cache.get(c); if (v) return v;
  pg.clearRect(0, 0, 1, 1); pg.fillStyle = '#888'; pg.fillStyle = c; pg.fillRect(0, 0, 1, 1);
  const d = pg.getImageData(0, 0, 1, 1).data; v = [d[0], d[1], d[2]]; cache.set(c, v); return v;
}
// k>0 lightens toward white, k<0 darkens toward black
export function shade(c, k) {
  const [r, g, b] = rgb(c), t = k > 0 ? 255 : 0, a = Math.abs(k);
  return `rgb(${Math.round(r + (t - r) * a)},${Math.round(g + (t - g) * a)},${Math.round(b + (t - b) * a)})`;
}
const lum = c => { const [r, g, b] = rgb(c); return (.299 * r + .587 * g + .114 * b) / 255; };

// ---------- geometry helpers
// Draw the same detail on both sides of the car's centre line.
function both(g, fn) { fn(1); g.save(); g.scale(1, -1); fn(-1); g.restore(); }
// Closed outline from half-width points [x, y>=0] running nose -> tail, mirrored. mode 'poly' rounds corners, 'smooth' uses a spline.
function outline(g, half, mode = 'poly', r = 2) {
  const pts = []; for (const p of half) pts.push([p[0], -p[1]]); for (let i = half.length - 1; i >= 0; i--) pts.push([half[i][0], half[i][1]]);
  g.beginPath();
  if (mode === 'smooth') {
    const n = pts.length, at = i => pts[(i + n) % n];
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), t = 6;
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / t, p1[1] + (p2[1] - p0[1]) / t, p2[0] - (p3[0] - p1[0]) / t, p2[1] - (p3[1] - p1[1]) / t, p2[0], p2[1]);
    }
  } else {
    const n = pts.length;
    g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; g.arcTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r); }
  }
  g.closePath();
}
function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

function shadow(g, rx, ry) {
  g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(1.5, 3, rx + 3, ry + 3, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(1.5, 3, rx, ry, 0, 0, TAU); g.fill();
}
// A tyre seen from above: black block with tread grooves and a lit shoulder.
function tyre(g, x, y, len, wid) {
  g.fillStyle = '#050607'; rr(g, x - len / 2, y - wid / 2, len, wid, 2.2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = .7;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * len / 5.2, y - wid / 2 + .8); g.lineTo(x + i * len / 5.2, y + wid / 2 - .8); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x - len / 2 + 2, y - wid / 2 + .5, len - 4, .9);
}
function paint(g, c, h) {
  const gr = g.createLinearGradient(0, -h, 0, h);
  gr.addColorStop(0, shade(c, .3)); gr.addColorStop(.35, shade(c, .04)); gr.addColorStop(.7, shade(c, -.14)); gr.addColorStop(1, shade(c, -.5)); return gr;
}
function lightFall(g, h) { // sun from the upper-left: soft highlight band + darker lower edge
  const gl = g.createLinearGradient(0, -h, 0, h); gl.addColorStop(0, 'rgba(255,255,255,.22)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); gl.addColorStop(.75, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.32)');
  g.fillStyle = gl; g.fill();
}
function glassFill(g) { const k = g.createLinearGradient(-20, -12, 20, 12); k.addColorStop(0, '#0b1822'); k.addColorStop(.45, '#2b4c63'); k.addColorStop(1, '#0a131b'); return k; }
function glint(g, pts) { g.fillStyle = 'rgba(255,255,255,.16)'; poly(g, pts); g.fill(); }
function mirror(g, x, y, c) { g.fillStyle = shade(c, -.3); g.beginPath(); g.ellipse(x, y, 3.2, 1.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 2, y - .9, 3, .7); }
function cutLine(g, c, pts, w = .9) { g.strokeStyle = shade(c, -.62); g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
function exhaust(g, x, y, r) { g.fillStyle = '#9aa1a9'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#050505'; g.beginPath(); g.arc(x, y, r * .62, 0, TAU); g.fill(); }
const darkSolid = '#07090c';

// ======================================================================== LAMBORGHINI (Aventador)
const LAMBO = [[44, 7.2], [42.6, 10.4], [38, 13.6], [31.5, 16.2], [27, 18], [19, 17.4], [9, 16.6], [-1, 16.2], [-11, 17.8], [-22, 19], [-32, 18.6], [-39.5, 15.6], [-43.4, 11.6], [-44, 7.6]];
export function drawLambo(g, x, y, a, color, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  shadow(g, 46, 23);
  for (const sx of [1, -1]) { tyre(g, 26.5, sx * 16.4, 13.6, 7); tyre(g, -26.5, sx * 17.4, 15, 8.4); }
  mirror(g, 10.5, -18.3, color); mirror(g, 10.5, 18.3, color);
  // body
  outline(g, LAMBO, 'poly', 2.2); g.fillStyle = paint(g, color, 19); g.fill(); lightFall(g, 19); g.lineWidth = 1.1; g.strokeStyle = shade(color, -.72); g.stroke();
  // hood: raised wedge with sharp creases running back from the headlights
  poly(g, [[42.5, -5.2], [30, -9.4], [18, -11.3], [18, 11.3], [30, 9.4], [42.5, 5.2]]); g.fillStyle = 'rgba(255,255,255,.13)'; g.fill();
  both(g, () => { cutLine(g, color, [[41.4, 5.6], [30, 9.8], [18, 11.8]]); cutLine(g, color, [[36, 3.2], [24, 4.4], [18, 4.8]], .6); });
  g.fillStyle = darkSolid; poly(g, [[44, -6.4], [44, 6.4], [41.2, 7.4], [41.2, -7.4]]); g.fill(); // splitter
  both(g, () => { poly(g, [[40.4, 9.4], [43.2, 8.2], [43.2, 11.6], [40.2, 12.6]]); g.fillStyle = darkSolid; g.fill(); });
  // Y-shaped LED headlights
  both(g, () => {
    g.fillStyle = darkSolid; poly(g, [[39.4, 13], [33, 15.6], [29.6, 15.8], [30.6, 13.6], [37, 10.8]]); g.fill();
    g.strokeStyle = '#f2f6ff'; g.lineCap = 'round'; g.lineWidth = 1.25; g.beginPath(); g.moveTo(38, 12.4); g.lineTo(31.6, 14.8); g.moveTo(35, 13.6); g.lineTo(34.2, 15.7); g.moveTo(35, 13.6); g.lineTo(33.4, 11.6); g.stroke(); g.lineCap = 'butt';
  });
  // cabin: windshield, side glass, roof
  poly(g, [[17.5, -8.6], [5.5, -11.4], [5.5, 11.4], [17.5, 8.6]]); g.fillStyle = glassFill(g); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .7; g.stroke();
  glint(g, [[15.5, -7.6], [11.5, -8.4], [13.5, 5.2], [16.3, 6.8]]);
  both(g, () => { poly(g, [[5.5, 11.4], [-9.6, 10.6], [-10.6, 8.6], [4.2, 9.4]]); g.fillStyle = '#0c1a24'; g.fill(); });
  poly(g, [[5, -9.4], [-9.6, -8.6], [-9.6, 8.6], [5, 9.4]]); g.fillStyle = shade(color, -.08); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(-9, -8.4, 13.4, 2.6);
  // side air intakes (big angular scoops behind the doors)
  both(g, () => { poly(g, [[-1.5, 16.4], [-9, 17.6], [-18, 15.6], [-10.8, 11.8]]); g.fillStyle = darkSolid; g.fill(); g.strokeStyle = '#2a3038'; g.lineWidth = .7; g.beginPath(); g.moveTo(-6, 16.4); g.lineTo(-11.5, 13.2); g.moveTo(-10, 17); g.lineTo(-14.5, 14.2); g.stroke(); });
  // engine cover: dark glass with louvres, flanked by body-colour shoulders
  poly(g, [[-10.8, -8.4], [-33.5, -10], [-37, -5.6], [-37, 5.6], [-33.5, 10], [-10.8, 8.4]]); g.fillStyle = '#0b1117'; g.fill();
  g.strokeStyle = '#3a4550'; g.lineWidth = .9; for (let i = 0; i < 6; i++) { const xx = -14 - i * 3.7, hh = 8.3 + i * .3 - (i > 4 ? 1.4 : 0); g.beginPath(); g.moveTo(xx, -hh); g.lineTo(xx, hh); g.stroke(); }
  g.fillStyle = 'rgba(190,20,30,.55)'; g.fillRect(-26, -2.4, 7, 4.8);
  g.strokeStyle = shade(color, -.6); g.lineWidth = .9; both(g, () => { g.beginPath(); g.moveTo(-10.8, 8.8); g.lineTo(-33.5, 10.6); g.lineTo(-37.4, 6); g.stroke(); });
  // rear: hex tail lights, black diffuser, hex exhaust cluster
  both(g, () => { poly(g, [[-44, 6.4], [-43.2, 10.6], [-39.6, 14.2], [-37.6, 13.6], [-39.4, 9.4], [-40.4, 6.4]]); g.fillStyle = '#e8222e'; g.fill(); g.strokeStyle = '#ffb0b4'; g.lineWidth = .6; g.stroke(); });
  poly(g, [[-44.4, -5.6], [-44.4, 5.6], [-41, 6.2], [-41, -6.2]]); g.fillStyle = darkSolid; g.fill();
  exhaust(g, -43.4, 0, 1.9); exhaust(g, -43, -3.7, 1.6); exhaust(g, -43, 3.7, 1.6);
  g.restore();
}

// ======================================================================== FERRARI (F8 Tributo)
const FERR = [[44, 5.6], [43, 8.8], [39.6, 12.4], [33, 15.4], [26, 17.2], [18, 17.4], [9, 16.8], [0, 16.6], [-10, 17.6], [-21, 18.6], [-31, 18.2], [-38.5, 15.4], [-42.6, 11], [-44, 6.6]];
export function drawFerrari(g, x, y, a, color, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  shadow(g, 46, 22);
  for (const sx of [1, -1]) { tyre(g, 26.5, sx * 15.8, 13.4, 7); tyre(g, -26.5, sx * 17, 14.6, 8.2); }
  mirror(g, 9.5, -18.1, color); mirror(g, 9.5, 18.1, color);
  outline(g, FERR, 'smooth'); g.fillStyle = paint(g, color, 18.5); g.fill(); lightFall(g, 18.5); g.lineWidth = 1.1; g.strokeStyle = shade(color, -.7); g.stroke();
  // nose: small black mouth + corner intakes + prancing horse shield
  g.fillStyle = darkSolid; rr(g, 41.2, -5.2, 3.2, 10.4, 1.4); g.fill();
  both(g, () => { g.beginPath(); g.moveTo(41.2, 7.2); g.quadraticCurveTo(41.6, 10.6, 37.6, 12.2); g.lineTo(37.2, 10); g.quadraticCurveTo(39.8, 9.2, 40, 7.2); g.closePath(); g.fillStyle = darkSolid; g.fill(); });
  // swept headlights
  both(g, () => {
    g.beginPath(); g.moveTo(37, 10.6); g.quadraticCurveTo(33, 14.6, 25.5, 15.6); g.quadraticCurveTo(29.6, 12.2, 33.6, 9); g.closePath(); g.fillStyle = '#0d1014'; g.fill();
    g.strokeStyle = '#fff6dc'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(35.6, 11.2); g.quadraticCurveTo(31.6, 13.8, 27, 14.8); g.stroke(); g.lineCap = 'butt';
  });
  // hood: central channel, S-duct vents and a raised crease line each side
  both(g, () => { cutLine(g, color, [[40, 5.2], [30, 7.6], [19, 8.8]]); g.fillStyle = darkSolid; g.beginPath(); g.moveTo(31, 3.6); g.quadraticCurveTo(24.6, 3.6, 21, 4.6); g.lineTo(21, 7.2); g.quadraticCurveTo(25.6, 6.4, 31, 5.8); g.closePath(); g.fill();
    g.strokeStyle = '#3a4550'; g.lineWidth = .7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(28.6 - i * 3, 3.8 + i * .5); g.lineTo(28.6 - i * 3, 6.2 + i * .15); g.stroke(); } });
  g.fillStyle = '#f7d23a'; g.beginPath(); g.moveTo(38.6, -2); g.lineTo(38.6, 1.2); g.lineTo(36.8, 2.9); g.lineTo(35, 1.2); g.lineTo(35, -2); g.closePath(); g.fill(); g.fillStyle = '#111'; g.fillRect(36, -.8, 1.4, 1.8);
  // wrap-around windshield, body-colour roof, glass side windows
  g.beginPath(); g.moveTo(17, -8.2); g.quadraticCurveTo(10, -11.6, 5.6, -11.4); g.lineTo(5.6, 11.4); g.quadraticCurveTo(10, 11.6, 17, 8.2); g.quadraticCurveTo(19, 0, 17, -8.2); g.closePath(); g.fillStyle = glassFill(g); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .7; g.stroke();
  glint(g, [[15.4, -7.2], [11.6, -8.4], [13.4, 5.4], [16.4, 6.4]]);
  both(g, () => { g.beginPath(); g.moveTo(5.6, 11.4); g.lineTo(-8, 10.8); g.lineTo(-9.4, 8.8); g.lineTo(4.6, 9.4); g.closePath(); g.fillStyle = '#0c1a24'; g.fill(); });
  g.beginPath(); g.moveTo(5, -9.4); g.lineTo(-8.6, -8.8); g.lineTo(-8.6, 8.8); g.lineTo(5, 9.4); g.closePath(); g.fillStyle = shade(color, -.06); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-8, -9, 13, 2.4);
  // flank scallop intakes
  both(g, () => { g.beginPath(); g.moveTo(-0.5, 16.4); g.quadraticCurveTo(-9, 17.2, -15, 14); g.quadraticCurveTo(-8, 12.4, -1, 12.8); g.closePath(); g.fillStyle = darkSolid; g.fill(); });
  // rear deck: flying buttresses + slatted engine glass
  both(g, () => { g.beginPath(); g.moveTo(-9, 9.2); g.lineTo(-33, 11.4); g.lineTo(-33, 8.6); g.lineTo(-9, 6.8); g.closePath(); g.fillStyle = shade(color, -.18); g.fill(); g.strokeStyle = shade(color, -.6); g.lineWidth = .7; g.stroke(); });
  g.beginPath(); g.moveTo(-9, -6.4); g.lineTo(-33, -8.2); g.quadraticCurveTo(-36.4, -4, -36.4, 0); g.quadraticCurveTo(-36.4, 4, -33, 8.2); g.lineTo(-9, 6.4); g.closePath(); g.fillStyle = '#0c1218'; g.fill();
  g.strokeStyle = '#3d4854'; g.lineWidth = .9; for (let i = 0; i < 7; i++) { const xx = -11.5 - i * 3.4, hh = 6.4 + i * .27 - (i > 5 ? 1.6 : 0); g.beginPath(); g.moveTo(xx, -hh); g.lineTo(xx, hh); g.stroke(); }
  // rear: round twin tail lights, blade spoiler lip, four exhausts
  both(g, () => { g.fillStyle = '#17191c'; g.beginPath(); g.arc(-40.6, 8, 3.9, 0, TAU); g.fill(); g.fillStyle = '#ee2a36'; g.beginPath(); g.arc(-40.6, 8, 2.7, 0, TAU); g.fill(); g.fillStyle = '#ffd0d3'; g.beginPath(); g.arc(-41.3, 7.3, .85, 0, TAU); g.fill(); });
  g.fillStyle = darkSolid; rr(g, -44.2, -3.2, 2.2, 6.4, 1); g.fill(); exhaust(g, -43.6, -4.4, 1.15); exhaust(g, -43.6, -1.5, 1.15); exhaust(g, -43.6, 1.5, 1.15); exhaust(g, -43.6, 4.4, 1.15);
  g.restore();
}

// ======================================================================== BUGATTI CHIRON
const CHIR = [[44.4, 8.6], [43.4, 11.6], [39.6, 15.2], [33, 18.2], [25, 19.8], [14, 19.8], [4, 19.2], [-6, 19.6], [-17, 20.4], [-29, 20.2], [-38, 17.6], [-43, 13.2], [-45, 8.4]];
export function drawChiron(g, x, y, a, color, s = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  shadow(g, 48, 24);
  for (const sx of [1, -1]) { tyre(g, 27, sx * 17.6, 14.2, 7.6); tyre(g, -28, sx * 18.2, 15.6, 9); }
  mirror(g, 8, -20.8, color); mirror(g, 8, 20.8, color);
  outline(g, CHIR, 'smooth'); g.fillStyle = paint(g, color, 20); g.fill(); lightFall(g, 20); g.lineWidth = 1.1; g.strokeStyle = '#04070c'; g.stroke();
  // carbon spine (centre ridge) running from the grille to the wing
  g.save(); outline(g, CHIR, 'smooth'); g.clip();
  g.fillStyle = '#080b11'; poly(g, [[46, -2.4], [30, -3.6], [6, -4.4], [-20, -5.2], [-46, -6], [-46, 6], [-20, 5.2], [6, 4.4], [30, 3.6], [46, 2.4]]); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = .7; for (let i = -46; i < 44; i += 3) { g.beginPath(); g.moveTo(i, -6); g.lineTo(i + 5, 6); g.stroke(); }
  g.strokeStyle = shade(color, .15); g.lineWidth = .8; g.beginPath(); g.moveTo(44, 0); g.lineTo(-44, 0); g.stroke();
  g.restore();
  // C-line: contrasting arcs along each flank
  both(g, () => { g.strokeStyle = '#05080d'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(13, 19.2); g.quadraticCurveTo(-1, 12.2, -20, 19.6); g.stroke(); g.strokeStyle = shade(color, .35); g.lineWidth = .8; g.beginPath(); g.moveTo(12, 17.6); g.quadraticCurveTo(-1, 10.6, -19, 17.9); g.stroke(); g.lineCap = 'butt'; });
  // horseshoe grille (chrome rim) flanked by the big front intakes
  g.fillStyle = darkSolid; g.strokeStyle = '#e8ebf0'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(44.8, -6.4); g.quadraticCurveTo(38.8, -6.4, 38.8, 0); g.quadraticCurveTo(38.8, 6.4, 44.8, 6.4); g.lineTo(44.8, 3.8); g.quadraticCurveTo(41.8, 3.6, 41.8, 0); g.quadraticCurveTo(41.8, -3.6, 44.8, -3.8); g.closePath(); g.fill(); g.stroke();
  both(g, () => { g.beginPath(); g.moveTo(43.6, 8.6); g.lineTo(40.6, 9.8); g.lineTo(40.4, 13); g.lineTo(43, 11.6); g.closePath(); g.fillStyle = darkSolid; g.fill(); });
  // four-LED headlight slits
  both(g, () => { g.fillStyle = darkSolid; poly(g, [[37.6, 13], [30, 17.4], [27.2, 17], [34.8, 12]]); g.fill(); g.strokeStyle = '#eef6ff'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, 13.2); g.lineTo(29.8, 16.6); g.moveTo(34.4, 12.2); g.lineTo(29, 15.2); g.stroke(); g.lineCap = 'butt'; });
  // raked windshield, side glass, roof with twin scoops
  poly(g, [[18.6, -8.6], [5, -11.8], [5, 11.8], [18.6, 8.6]]); g.fillStyle = glassFill(g); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .7; g.stroke();
  glint(g, [[16.4, -7.4], [11.6, -8.4], [13.6, 5.4], [17, 6.4]]);
  both(g, () => { poly(g, [[5, 11.8], [-9, 11], [-10.4, 8.6], [4, 9.6]]); g.fillStyle = '#0b1822'; g.fill(); });
  poly(g, [[4.6, -9.6], [-9.4, -8.6], [-9.4, 8.6], [4.6, 9.6]]); g.fillStyle = '#090c12'; g.fill();
  both(g, () => { poly(g, [[3, 7.6], [-7, 6.6], [-7, 3.8], [3, 4.4]]); g.fillStyle = shade(color, -.1); g.fill(); g.strokeStyle = '#000'; g.lineWidth = .6; g.stroke(); });
  // engine cover: carbon lid with the W16 vents
  poly(g, [[-10.6, -9.4], [-34, -11.4], [-38.4, -6.6], [-38.4, 6.6], [-34, 11.4], [-10.6, 9.4]]); g.fillStyle = '#0c1118'; g.fill();
  g.fillStyle = '#5e6b79'; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-15 - i * 4.2, -4 + r * 8, 1.35, 0, TAU); g.fill(); }
  g.strokeStyle = '#1a222c'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10.6, -9.4); g.lineTo(-34, -11.4); g.moveTo(-10.6, 9.4); g.lineTo(-34, 11.4); g.stroke();
  // active rear wing + full-width LED tail light + diffuser + quad exhaust
  rr(g, -40, -18.6, 5.4, 37.2, 1.4); g.fillStyle = '#05070b'; g.fill(); g.fillStyle = shade(color, -.05); g.fillRect(-38.4, -18.4, 1.7, 36.8);
  g.fillStyle = '#ee1f2c'; g.fillRect(-44.4, -14.4, 1.9, 28.8); g.fillStyle = '#ffd6d9'; g.fillRect(-44.4, -.9, 1.9, 1.8);
  poly(g, [[-45.4, -9], [-45.4, 9], [-42.6, 9.8], [-42.6, -9.8]]); g.fillStyle = darkSolid; g.fill();
  for (const yy of [-6.4, -2.2, 2.2, 6.4]) exhaust(g, -46, yy, 1.35);
  g.restore();
}

export function carTitle(c) { return c.chiron ? 'Bugatti Chiron' : c.ferrari ? 'Ferrari' : c.lam ? 'Supercar' : 'Car'; }
export { lum };
