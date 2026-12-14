// Building exterior art: every shop type gets a rooftop sign panel + shopfront awning that matches what it sells.
// Houses become apartment blocks (Old Ragdoll) or penthouses / villas (Beach Ville).
const TAU = Math.PI * 2;
const FONT = "'Rajdhani','Segoe UI',Arial,sans-serif";
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// name -> theme. icon is the picture, word/sub are the sign text, a1/a2 the awning stripes, pl the sign panel colour.
const T = {
  MALL: { icon: 'gem', word: 'MALL', sub: 'WEEKEND ONLY · 2 FLOORS', a1: '#7a2fd0', a2: '#fff4e0', pl: '#2a1450' },
  'AIRSOFT ARENA': { icon: 'club', word: 'AIRSOFT', sub: 'TEAM BATTLES TONIGHT', a1: '#2f6b2f', a2: '#ffe45e', pl: '#14260f' },
  STADIUM: { icon: 'car', word: 'STADIUM', sub: 'GAME DAY', a1: '#1f5fd0', a2: '#ffffff', pl: '#0b1f4a' },
  PIZZA: { icon: 'pizza', word: 'PIZZA', sub: 'HOT · FRESH · SLICES', a1: '#d62828', a2: '#fff4e0', pl: '#7a1b13' },
  TACOS: { icon: 'taco', word: 'TACOS', sub: 'TACOS Y MAS', a1: '#2f9e44', a2: '#fff4e0', pl: '#8a3b12' },
  TAQUERIA: { icon: 'taco', word: 'TAQUERIA', sub: 'AUTENTICO', a1: '#e8590c', a2: '#fff4e0', pl: '#165c3a' },
  BURGERS: { icon: 'burger', word: 'BURGERS', sub: 'FLAME GRILLED', a1: '#f2b705', a2: '#c1121f', pl: '#5b2a0f' },
  DELI: { icon: 'deli', word: 'DELI', sub: 'SUBS · SALADS', a1: '#2b8a3e', a2: '#fff4e0', pl: '#4a2f1c' },
  SUSHI: { icon: 'sushi', word: 'SUSHI', sub: 'FRESH ROLLS', a1: '#1b2a49', a2: '#e5e8ef', pl: '#101a33' },
  CAFE: { icon: 'cafe', word: 'CAFE', sub: 'COFFEE · PASTRY', a1: '#6f4e37', a2: '#f5e6d0', pl: '#3b2a1e' },
  THREADS: { icon: 'dress', word: 'THREADS', sub: 'CLOTHING', a1: '#d6336c', a2: '#fff', pl: '#3a1a2c' },
  'LUXE THREADS': { icon: 'dress', word: 'LUXE', sub: 'COUTURE', a1: '#111', a2: '#d8b24a', pl: '#1b1b1f' },
  BOUTIQUE: { icon: 'dress', word: 'BOUTIQUE', sub: 'BEACH FASHION', a1: '#f783ac', a2: '#fff', pl: '#5a2340' },
  KICKS: { icon: 'shoe', word: 'KICKS', sub: 'SNEAKERS', a1: '#1971c2', a2: '#fff', pl: '#10294a' },
  PAWN: { icon: 'pawn', word: 'PAWN', sub: 'CASH FOR GOLD', a1: '#e0b030', a2: '#161616', pl: '#2c2412' },
  'PAWN+': { icon: 'pawn', word: 'PAWN+', sub: 'CASH FOR GOLD', a1: '#e0b030', a2: '#161616', pl: '#2c2412' },
  LIQUOR: { icon: 'liquor', word: 'LIQUOR', sub: 'BEER · WINE · SPIRITS', a1: '#7048e8', a2: '#111', pl: '#1d1038' },
  JEWELS: { icon: 'gem', word: 'JEWELS', sub: 'DIAMONDS · GOLD', a1: '#111', a2: '#d8b24a', pl: '#10242e' },
  CIGARS: { icon: 'cigar', word: 'CIGARS', sub: 'LOUNGE & HUMIDOR', a1: '#5c3b1e', a2: '#d8b24a', pl: '#2b1a0c' },
  'CLUB NOVA': { icon: 'club', word: 'NOVA', sub: 'NIGHT CLUB', a1: '#111', a2: '#ff3d7f', pl: '#150a22' },
  'CLUB MIA': { icon: 'club', word: 'MIA', sub: 'NIGHT CLUB', a1: '#111', a2: '#ff54c8', pl: '#150a22' },
  'CLUB VICE': { icon: 'club', word: 'VICE', sub: 'NIGHT CLUB', a1: '#111', a2: '#37e7ff', pl: '#150a22' },
  'GAS-N-GO': { icon: 'gas', word: 'GAS-N-GO', sub: 'FUEL · SNACKS', a1: '#e03131', a2: '#fff', pl: '#2a2f36' },
  'GAS 305': { icon: 'gas', word: 'GAS 305', sub: 'FUEL · SNACKS', a1: '#0ca678', a2: '#fff', pl: '#1e2a2e' },
  "HENRY'S MOD SHOP": { icon: 'mod', word: "HENRY'S", sub: 'MOD SHOP · CUSTOMS', a1: '#ffd43b', a2: '#1a1a1a', pl: '#23272e' },
  'CAR DEALERSHIP': { icon: 'car', word: 'MOTORS', sub: 'NEW & USED', a1: '#1c7ed6', a2: '#fff', pl: '#14202e' },
  'FIRST CITY BANK': { icon: 'bank', word: 'BANK', sub: 'FIRST CITY', a1: '#c9b36b', a2: '#3a3a3a', pl: '#2a2a22' },
  'BEACH VILLE TRUST': { icon: 'bank', word: 'TRUST', sub: 'BEACH VILLE', a1: '#e0c870', a2: '#3a3a3a', pl: '#1e3a3f' },
  'VICE TOOL & ARMS': { icon: 'tools', word: 'TOOLS', sub: 'TOOL & ARMS', a1: '#ff658d', a2: '#1a1a1a', pl: '#2a1020' }
};
export function themeOf(b) { return b.k === 'house' ? null : T[b.name] || null; }
export function themed(b) { return b.k === 'house' || !!T[b.name]; }

// ----- icons, drawn around (0,0) in about a 90x90 box
const ICON = {
  pizza(g) {
    g.fillStyle = '#d9a066'; g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fill(); g.fillStyle = '#c8321f'; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill();
    g.fillStyle = '#f7d070'; g.beginPath(); g.arc(0, 0, 35, 0, TAU); g.fill(); g.fillStyle = '#ffe9a0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(Math.cos(i * 2.4) * 22, Math.sin(i * 2.4) * 22, 7, 0, TAU); g.fill(); }
    g.fillStyle = '#b3261e'; for (const [x, y] of [[-14, -16], [14, -12], [-22, 6], [4, 4], [22, 14], [-8, 24], [10, 28], [-4, -30]]) { g.beginPath(); g.arc(x, y, 6.3, 0, TAU); g.fill(); g.fillStyle = '#d4483c'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2.2, 0, TAU); g.fill(); g.fillStyle = '#b3261e'; }
    g.fillStyle = '#2f8f3a'; for (const [x, y, a] of [[-4, -8, .5], [12, 14, 2], [-18, 16, 4]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 5, 2.4, 0, 0, TAU); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(120,30,10,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(Math.cos(i * .785) * -44, Math.sin(i * .785) * -44); g.lineTo(Math.cos(i * .785) * 44, Math.sin(i * .785) * 44); g.stroke(); }
  },
  taco(g) {
    g.fillStyle = '#f2b84b'; g.beginPath(); g.arc(0, 10, 42, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = '#d99a2b'; g.beginPath(); g.arc(0, 10, 42, Math.PI, 0); g.lineTo(34, 10); g.arc(0, 10, 34, 0, Math.PI, true); g.fill();
    g.fillStyle = '#4caf50'; g.beginPath(); g.moveTo(-36, 4); for (let i = 0; i <= 9; i++) g.lineTo(-36 + i * 8, i % 2 ? -10 : -2); g.lineTo(36, 4); g.closePath(); g.fill();
    g.fillStyle = '#e63946'; for (const x of [-22, -4, 14, 28]) { g.beginPath(); g.arc(x, 0, 4.5, 0, TAU); g.fill(); } g.fillStyle = '#ffd23f'; for (const x of [-12, 6, 22]) g.fillRect(x, -6, 7, 4);
    g.fillStyle = '#ff5a1f'; g.beginPath(); g.moveTo(-40, -36); g.quadraticCurveTo(-26, -42, -26, -26); g.quadraticCurveTo(-34, -24, -40, -36); g.fill(); g.fillStyle = '#2f9e44'; g.fillRect(-30, -44, 4, 7);
  },
  burger(g) {
    g.fillStyle = '#c9822b'; g.beginPath(); g.ellipse(0, -18, 40, 22, 0, Math.PI, 0); g.fill(); g.fillStyle = '#f5d89a'; for (const [x, y] of [[-18, -26], [-4, -34], [10, -28], [22, -20], [-26, -14], [0, -20]]) { g.beginPath(); g.ellipse(x, y, 3, 1.7, .5, 0, TAU); g.fill(); }
    g.fillStyle = '#3fae49'; g.beginPath(); g.moveTo(-42, -14); for (let i = 0; i <= 10; i++) g.lineTo(-42 + i * 8.4, i % 2 ? -6 : -14); g.lineTo(42, -14); g.fill();
    g.fillStyle = '#ffc531'; g.beginPath(); g.moveTo(-40, -8); g.lineTo(40, -8); g.lineTo(26, 6); g.lineTo(14, -4); g.lineTo(0, 6); g.lineTo(-14, -4); g.lineTo(-26, 6); g.closePath(); g.fill();
    g.fillStyle = '#5a2a14'; rr(g, -42, 2, 84, 14, 7); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-36, 16, 72, 4); g.fillStyle = '#d9962f'; g.beginPath(); g.ellipse(0, 28, 40, 12, 0, 0, Math.PI); g.fill(); g.fillRect(-40, 20, 80, 8);
  },
  deli(g) {
    g.fillStyle = '#d6a15c'; rr(g, -42, -22, 84, 16, 8); g.fill(); g.fillStyle = '#4caf50'; g.beginPath(); g.moveTo(-44, -6); for (let i = 0; i <= 11; i++) g.lineTo(-44 + i * 8, i % 2 ? 2 : -6); g.lineTo(44, -6); g.fill();
    g.fillStyle = '#f08a8a'; rr(g, -40, -2, 80, 8, 4); g.fill(); g.fillStyle = '#e63946'; for (const x of [-26, -6, 14, 30]) { g.beginPath(); g.ellipse(x, 10, 7, 4, 0, 0, TAU); g.fill(); } g.fillStyle = '#ffd23f'; g.fillRect(-38, 6, 76, 3);
    g.fillStyle = '#d6a15c'; rr(g, -42, 16, 84, 16, 8); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, -34); g.lineTo(30, 40); g.stroke();
  },
  sushi(g) {
    g.fillStyle = '#f4f6fa'; g.beginPath(); g.ellipse(0, 4, 46, 34, 0, 0, TAU); g.fill(); g.strokeStyle = '#c4cbd9'; g.lineWidth = 2; g.stroke();
    for (const x of [-22, 0, 22]) { g.fillStyle = '#10151c'; g.beginPath(); g.arc(x, -4, 11, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, -4, 8.2, 0, TAU); g.fill(); g.fillStyle = x ? '#ff8a5c' : '#4caf50'; g.beginPath(); g.arc(x, -4, 3.6, 0, TAU); g.fill(); }
    g.fillStyle = '#fff'; rr(g, -26, 12, 22, 10, 5); g.fill(); g.fillStyle = '#ff7a59'; rr(g, -28, 8, 26, 8, 4); g.fill(); g.fillStyle = '#fff'; rr(g, 4, 12, 22, 10, 5); g.fill(); g.fillStyle = '#ffb199'; rr(g, 2, 8, 26, 8, 4); g.fill();
    g.strokeStyle = '#7a4a24'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-34, -26); g.lineTo(34, -34); g.moveTo(-34, -20); g.lineTo(34, -28); g.stroke();
  },
  cafe(g) {
    g.fillStyle = '#e8e0d4'; g.beginPath(); g.arc(0, 8, 40, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 6, 33, 0, TAU); g.fill(); g.fillStyle = '#5a3a24'; g.beginPath(); g.arc(0, 6, 26, 0, TAU); g.fill();
    g.fillStyle = '#e7d3b4'; g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-18, 6, -10, -8, 0, 0); g.bezierCurveTo(10, -8, 18, 6, 0, 18); g.fill(); g.fillStyle = '#fff'; rr(g, 30, -2, 14, 16, 6); g.fill(); g.fillStyle = '#e8e0d4'; rr(g, 34, 2, 6, 8, 3); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.lineCap = 'round'; for (const x of [-12, 0, 12]) { g.beginPath(); g.moveTo(x, -34); g.quadraticCurveTo(x + 6, -42, x, -50); g.stroke(); } g.lineCap = 'butt';
  },
  dress(g) {
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(10, -46, 8, -36); g.moveTo(0, -40); g.lineTo(0, -32); g.moveTo(0, -32); g.lineTo(-30, -18); g.lineTo(30, -18); g.closePath(); g.stroke();
    g.fillStyle = '#f06292'; g.beginPath(); g.moveTo(-14, -20); g.lineTo(-8, -10); g.lineTo(-12, 8); g.lineTo(-38, 40); g.lineTo(38, 40); g.lineTo(12, 8); g.lineTo(8, -10); g.lineTo(14, -20); g.lineTo(6, -22); g.lineTo(0, -14); g.lineTo(-6, -22); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-24, 40); g.lineTo(-14, 40); g.lineTo(-2, -10); g.fill(); g.fillStyle = '#ffe3ef'; g.fillRect(-10, 6, 20, 3);
  },
  shoe(g) {
    g.fillStyle = '#e8ecf2'; rr(g, -44, 14, 88, 10, 5); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(-40, 14); g.lineTo(-40, -16); g.quadraticCurveTo(-30, -26, -18, -22); g.lineTo(-6, -12); g.quadraticCurveTo(14, -10, 30, 2); g.quadraticCurveTo(44, 6, 42, 14); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-6, -12); g.quadraticCurveTo(14, -10, 30, 2); g.lineTo(18, 6); g.lineTo(-10, -4); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-16 + i * 7, -14 + i * 2.5); g.lineTo(-10 + i * 7, -6 + i * 2.5); g.stroke(); }
    g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-34, 4); g.lineTo(-18, 4); g.lineTo(-26, 12); g.closePath(); g.fill();
  },
  pawn(g) {
    for (const [x, y] of [[0, -22], [-22, 14], [22, 14]]) { const k = g.createRadialGradient(x - 6, y - 6, 2, x, y, 20); k.addColorStop(0, '#fff3a8'); k.addColorStop(.6, '#e0b030'); k.addColorStop(1, '#8a6410'); g.fillStyle = k; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.strokeStyle = '#7a560c'; g.lineWidth = 1.5; g.stroke(); }
    g.strokeStyle = '#e0b030'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -2); g.lineTo(-12, 0); g.moveTo(0, -2); g.lineTo(12, 0); g.stroke();
  },
  liquor(g) {
    const bottle = (x, h, c, neck) => { g.fillStyle = c; rr(g, x - 11, 36 - h, 22, h, 6); g.fill(); g.fillRect(x - 4, 36 - h - neck, 8, neck + 2); g.fillStyle = '#e8d29a'; g.fillRect(x - 11, 36 - h * .6, 22, h * .28); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 8, 40 - h, 3, h - 8); g.fillStyle = '#222'; g.fillRect(x - 4, 36 - h - neck - 3, 8, 4); };
    bottle(-28, 52, '#2e7d32', 22); bottle(0, 44, '#b3541e', 18); bottle(28, 56, '#cfe8f5', 20);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-8, 40); g.lineTo(8, 40); g.lineTo(4, 50); g.lineTo(-4, 50); g.closePath(); g.fill();
  },
  gem(g) {
    g.fillStyle = '#67e8f9'; g.beginPath(); g.moveTo(-40, -14); g.lineTo(-24, -34); g.lineTo(24, -34); g.lineTo(40, -14); g.lineTo(0, 38); g.closePath(); g.fill();
    g.fillStyle = '#c8f7ff'; g.beginPath(); g.moveTo(-24, -34); g.lineTo(-10, -14); g.lineTo(0, -34); g.closePath(); g.fill(); g.beginPath(); g.moveTo(24, -34); g.lineTo(10, -14); g.lineTo(0, -34); g.closePath(); g.fill();
    g.fillStyle = '#22b8cf'; g.beginPath(); g.moveTo(-10, -14); g.lineTo(0, 38); g.lineTo(10, -14); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-40, -14); g.lineTo(40, -14); g.moveTo(-24, -34); g.lineTo(-10, -14); g.lineTo(0, 38); g.moveTo(24, -34); g.lineTo(10, -14); g.lineTo(0, 38); g.stroke();
    g.fillStyle = '#fff'; for (const [x, y] of [[-34, -36], [38, 22]]) { g.fillRect(x - 1, y - 7, 2, 14); g.fillRect(x - 7, y - 1, 14, 2); }
  },
  cigar(g) {
    g.save(); g.rotate(-.35); g.fillStyle = '#7a4a22'; rr(g, -44, -8, 80, 16, 8); g.fill(); g.fillStyle = '#9a6a38'; rr(g, -44, -8, 80, 5, 3); g.fill(); g.fillStyle = '#d8b24a'; g.fillRect(-16, -8, 14, 16); g.fillStyle = '#9b1c1c'; g.fillRect(-12, -8, 6, 16);
    g.fillStyle = '#ff7b1a'; g.beginPath(); g.arc(36, 0, 6, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(37, 0, 3, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.lineCap = 'round'; for (const x of [22, 34]) { g.beginPath(); g.moveTo(x, -22); g.bezierCurveTo(x + 10, -28, x - 8, -36, x + 4, -46); g.stroke(); } g.lineCap = 'butt';
  },
  club(g) {
    const k = g.createRadialGradient(-8, -8, 3, 0, 0, 34); k.addColorStop(0, '#fff'); k.addColorStop(.5, '#aab3c8'); k.addColorStop(1, '#4b5368'); g.fillStyle = k; g.beginPath(); g.arc(0, 4, 32, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(0, 4, 32, Math.abs(i) * 10 + 2, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(i * 10, 4 - Math.sqrt(Math.max(0, 1024 - i * i * 100))); g.lineTo(i * 10, 4 + Math.sqrt(Math.max(0, 1024 - i * i * 100))); g.stroke(); }
    g.strokeStyle = '#8a92a6'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -28); g.lineTo(0, -44); g.stroke();
    const cs = ['#ff4fd8', '#37e7ff', '#ffd23f', '#7CFF8A']; for (let i = 0; i < 8; i++) { const a = i * .785 + .2; g.strokeStyle = cs[i % 4]; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * 38, 4 + Math.sin(a) * 38); g.lineTo(Math.cos(a) * 48, 4 + Math.sin(a) * 48); g.stroke(); }
  },
  gas(g) {
    g.fillStyle = '#e03131'; rr(g, -26, -38, 52, 78, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-26, -4, 52, 5); g.fillStyle = '#10161c'; rr(g, -18, -30, 36, 22, 3); g.fill(); g.fillStyle = '#7CFF8A'; g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillText('3.89', 0, -14);
    g.fillStyle = '#10161c'; rr(g, -14, 8, 28, 22, 3); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, -10); g.quadraticCurveTo(46, -8, 42, 22); g.stroke(); g.fillStyle = '#10161c'; g.fillRect(36, 20, 12, 8);
    g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-6, 34); g.lineTo(6, 34); g.lineTo(0, 24); g.fill();
  },
  mod(g) {
    g.fillStyle = '#9aa3ad'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? 34 : 42; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#23272e'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.fillStyle = '#ffd43b'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
    g.save(); g.rotate(.7); g.fillStyle = '#e03131'; rr(g, -6, -52, 12, 104, 5); g.fill(); g.fillStyle = '#23272e'; g.beginPath(); g.arc(0, -50, 12, 0, TAU); g.fill(); g.fillStyle = '#9aa3ad'; g.fillRect(-4, -64, 8, 16); g.restore();
  },
  car(g) {
    g.fillStyle = '#1c7ed6'; g.beginPath(); g.moveTo(-46, 12); g.lineTo(-46, 2); g.quadraticCurveTo(-40, -2, -26, -4); g.lineTo(-16, -18); g.lineTo(14, -18); g.lineTo(26, -4); g.quadraticCurveTo(44, -2, 46, 4); g.lineTo(46, 12); g.closePath(); g.fill();
    g.fillStyle = '#bfe3ff'; g.beginPath(); g.moveTo(-14, -14); g.lineTo(12, -14); g.lineTo(20, -4); g.lineTo(-22, -4); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(-1, -14, 2, 10);
    g.fillStyle = '#111'; for (const x of [-26, 28]) { g.beginPath(); g.arc(x, 14, 9, 0, TAU); g.fill(); g.fillStyle = '#ccc'; g.beginPath(); g.arc(x, 14, 4, 0, TAU); g.fill(); g.fillStyle = '#111'; }
    g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, -34); g.lineTo(40, -34); g.stroke(); g.fillStyle = '#e63946'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-40 + i * 10, -34); g.lineTo(-30 + i * 10, -34); g.lineTo(-35 + i * 10, -26); g.fill(); g.fillStyle = i % 2 ? '#e63946' : '#fff'; }
  },
  bank(g) {
    g.fillStyle = '#e6d9a8'; g.beginPath(); g.moveTo(-44, -14); g.lineTo(0, -40); g.lineTo(44, -14); g.closePath(); g.fill(); g.fillStyle = '#c9b36b'; g.fillRect(-44, -14, 88, 6);
    for (let i = 0; i < 5; i++) { g.fillStyle = '#f4ecd0'; g.fillRect(-38 + i * 18, -8, 10, 38); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-32 + i * 18, -8, 4, 38); }
    g.fillStyle = '#c9b36b'; g.fillRect(-46, 30, 92, 8); g.fillStyle = '#3a3a3a'; g.font = `900 12px ${FONT}`; g.textAlign = 'center'; g.fillText('$', 0, -20);
  },
  tools(g) {
    g.save(); g.rotate(.7); g.fillStyle = '#6b4a2b'; rr(g, -5, -30, 10, 76, 4); g.fill(); g.fillStyle = '#9aa3ad'; rr(g, -24, -44, 48, 20, 4); g.fill(); g.fillStyle = '#d9dee3'; g.fillRect(-24, -44, 48, 5); g.restore();
    g.save(); g.rotate(-.7); g.fillStyle = '#ff658d'; rr(g, -6, -46, 12, 94, 5); g.fill(); g.fillStyle = '#9aa3ad'; g.beginPath(); g.arc(0, -46, 14, 0, TAU); g.fill(); g.fillStyle = '#2a1020'; g.fillRect(-4, -62, 8, 16); g.restore();
  }
};

function awning(g, x, y, w, c1, c2) {
  const sw = 22, h = 17;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, y + 5, w, h + 4);
  g.save(); g.beginPath(); g.rect(x, y, w, h + 10); g.clip();
  for (let i = 0; i * sw < w + sw; i++) {
    const px = x + i * sw; g.fillStyle = i % 2 ? c2 : c1; g.fillRect(px, y, sw, h); g.beginPath(); g.arc(px + sw / 2, y + h, sw / 2, 0, Math.PI); g.fill();
  }
  const sh = g.createLinearGradient(0, y, 0, y + h + 10); sh.addColorStop(0, 'rgba(255,255,255,.25)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = sh; g.fillRect(x, y, w, h + 10);
  g.restore(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, w, 2);
}
function panel(g, x, y, w, h, col, border) {
  g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, x + 3, y + 5, w, h, 10); g.fill(); g.fillStyle = col; rr(g, x, y, w, h, 10); g.fill();
  g.strokeStyle = border; g.lineWidth = 3; rr(g, x + 3, y + 3, w - 6, h - 6, 8); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, x + 3, y + 3, w - 6, (h - 6) * .45, 8); g.fill();
}

// ----- house exteriors
function apartments(g, b) {
  const { x, y, w, h } = b;
  g.fillStyle = '#4b4f55'; g.fillRect(x + 22, y + 22, w - 44, h - 92);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#575c63' : '#51565c'; g.fillRect(x + 22, y + 22 + i * 28, w - 44, 28); }
  g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.strokeRect(x + 22.5, y + 22.5, w - 45, h - 93);
  // stairwell + elevator boxes
  for (const [bx, by, bw, bh] of [[x + 36, y + 36, 54, 40], [x + w - 100, y + 36, 54, 40]]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(bx + 3, by + 4, bw, bh); g.fillStyle = '#8c9296'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#b7bdc1'; g.fillRect(bx, by, bw, 4); g.fillStyle = '#3b4146'; g.fillRect(bx + bw / 2 - 8, by + bh - 18, 16, 18); }
  // water tank
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + w / 2 + 4, y + 70, 24, 0, TAU); g.fill(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.arc(x + w / 2, y + 66, 24, 0, TAU); g.fill();
  g.strokeStyle = '#3d2c1c'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x + w / 2, y + 66); g.lineTo(x + w / 2 + Math.cos(i * .785) * 24, y + 66 + Math.sin(i * .785) * 24); g.stroke(); } g.beginPath(); g.arc(x + w / 2, y + 66, 24, 0, TAU); g.stroke(); g.fillStyle = '#9a7a52'; g.beginPath(); g.arc(x + w / 2, y + 66, 8, 0, TAU); g.fill();
  // AC condensers
  for (let i = 0; i < 5; i++) { const ax = x + 40 + i * 62, ay = y + 100; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(ax + 2, ay + 3, 34, 22); g.fillStyle = '#c9cfd3'; g.fillRect(ax, ay, 34, 22); g.fillStyle = '#2c3135'; g.beginPath(); g.arc(ax + 17, ay + 11, 8, 0, TAU); g.fill(); g.strokeStyle = '#8a9298'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + 11, ay + 11); g.lineTo(ax + 23, ay + 11); g.moveTo(ax + 17, ay + 5); g.lineTo(ax + 17, ay + 17); g.stroke(); }
  // laundry lines
  g.strokeStyle = '#d8d8d8'; g.lineWidth = 1; for (const ly of [150, 172]) { g.beginPath(); g.moveTo(x + 40, y + ly); g.lineTo(x + w - 40, y + ly + 4); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = ['#e63946', '#fff', '#4dabf7', '#ffd43b', '#69db7c', '#f783ac'][(i + ly) % 6]; g.fillRect(x + 50 + i * 30, y + ly + 1, 12, 14); } }
  // street sign
  panel(g, x + w / 2 - 70, y + h - 112, 140, 30, '#1c2a3a', '#ffd43b'); g.fillStyle = '#ffd43b'; g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.fillText('APARTMENTS', x + w / 2, y + h - 90);
  awning(g, x + 30, y + h - 70, w - 60, b.own ? '#d8b24a' : '#2b6cb0', '#e8eef5');
}
function penthouse(g, b) {
  const { x, y, w, h } = b;
  // glass pavilion deck
  const dk = g.createLinearGradient(x, y, x + w, y + h); dk.addColorStop(0, '#caa87a'); dk.addColorStop(1, '#a98558'); g.fillStyle = dk; g.fillRect(x + 20, y + 20, w - 40, h - 96);
  g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(x + 20, y + 20 + i * 24); g.lineTo(x + w - 20, y + 20 + i * 24); g.stroke(); }
  // glass living pavilion
  const gl = g.createLinearGradient(x, y + 30, x + 200, y + 120); gl.addColorStop(0, '#2b5470'); gl.addColorStop(.5, '#4a8bb0'); gl.addColorStop(1, '#1d3b52');
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 36, y + 36, 186, 92); g.fillStyle = gl; g.fillRect(x + 32, y + 30, 186, 92); g.strokeStyle = '#e9eef2'; g.lineWidth = 3; g.strokeRect(x + 32, y + 30, 186, 92);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + 32 + i * 31, y + 30); g.lineTo(x + 32 + i * 31, y + 122); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x + 32, y + 30); g.lineTo(x + 110, y + 30); g.lineTo(x + 32, y + 100); g.fill();
  g.fillStyle = '#f3ede2'; rr(g, x + 56, y + 58, 60, 24, 6); g.fill(); g.fillStyle = '#c0485f'; rr(g, x + 128, y + 54, 26, 34, 5); g.fill(); g.fillStyle = '#2a2d33'; g.fillRect(x + 168, y + 54, 36, 6);
  // infinity pool
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, x + 34, y + 148, 214, 74, 14); g.fill(); g.fillStyle = '#f2f2ee'; rr(g, x + 28, y + 140, 218, 76, 14); g.fill();
  const pg = g.createLinearGradient(x + 34, y + 146, x + 34, y + 210); pg.addColorStop(0, '#8ff3ff'); pg.addColorStop(1, '#1fb3d6'); g.fillStyle = pg; rr(g, x + 34, y + 146, 206, 64, 10); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + 44, y + 160 + i * 10); g.bezierCurveTo(x + 90, y + 154 + i * 10, x + 150, y + 168 + i * 10, x + 232, y + 160 + i * 10); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 36, y + 148, 202, 3);
  // loungers + umbrellas
  for (let i = 0; i < 3; i++) { const lx = x + 262 + i * 0, ly = y + 40 + i * 40; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(lx + 2, ly + 3, 44, 18); g.fillStyle = '#fff'; g.fillRect(lx, ly, 44, 18); g.fillStyle = ['#ff7a59', '#37c7ff', '#ffd23f'][i]; g.fillRect(lx + 28, ly, 16, 18); }
  g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x + 292, y + 178, 28, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 288, y + 174, 28, 0, TAU); g.fill(); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ff5d8f' : '#fff'; g.beginPath(); g.moveTo(x + 288, y + 174); g.arc(x + 288, y + 174, 28, i * .785, (i + 1) * .785); g.fill(); } g.fillStyle = '#333'; g.beginPath(); g.arc(x + 288, y + 174, 3, 0, TAU); g.fill();
  // hot tub
  g.fillStyle = '#e8dcc8'; g.beginPath(); g.arc(x + 324, y + 100, 24, 0, TAU); g.fill(); g.fillStyle = '#5fd8e8'; g.beginPath(); g.arc(x + 324, y + 100, 19, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; for (const [dx, dy] of [[-6, -4], [5, 3], [-2, 8], [8, -7]]) { g.beginPath(); g.arc(x + 324 + dx, y + 100 + dy, 2.4, 0, TAU); g.fill(); }
  // helipad
  g.fillStyle = '#3a3f46'; g.beginPath(); g.arc(x + 316, y + 50, 28, 0, TAU); g.fill(); g.strokeStyle = '#ffd43b'; g.lineWidth = 3; g.beginPath(); g.arc(x + 316, y + 50, 24, 0, TAU); g.stroke(); g.fillStyle = '#ffd43b'; g.font = `900 26px ${FONT}`; g.textAlign = 'center'; g.fillText('H', x + 316, y + 59);
  // palms in planters + glass railing + gold trim
  for (const [px, py] of [[x + 36, y + 232], [x + w - 40, y + 232], [x + 250, y + 134]]) { g.fillStyle = '#3b2d22'; g.beginPath(); g.arc(px, py, 11, 0, TAU); g.fill(); g.fillStyle = '#2f9e44'; for (let i = 0; i < 7; i++) { g.save(); g.translate(px, py); g.rotate(i * .9); g.beginPath(); g.ellipse(9, 0, 11, 3.2, 0, 0, TAU); g.fill(); g.restore(); } }
  g.strokeStyle = 'rgba(190,240,255,.7)'; g.lineWidth = 2.5; g.strokeRect(x + 14, y + 14, w - 28, h - 84); g.strokeStyle = '#e0c060'; g.lineWidth = 1.5; g.strokeRect(x + 10, y + 10, w - 20, h - 76);
  panel(g, x + w / 2 - 66, y + h - 110, 132, 30, '#101a24', '#e0c060'); g.fillStyle = '#e0c060'; g.font = `900 20px ${FONT}`; g.textAlign = 'center'; g.fillText(b.own ? 'MY PENTHOUSE' : 'PENTHOUSE', x + w / 2, y + h - 88);
  awning(g, x + 30, y + h - 70, w - 60, '#101a24', b.own ? '#e0c060' : '#8fe3f0');
}
function villa(g, b) {
  const { x, y, w, h } = b;
  // lawn + terracotta hip roof
  g.fillStyle = '#6fbf73'; g.fillRect(x + 14, y + 14, w - 28, h - 84); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 16; i++) g.fillRect(x + 14, y + 14 + i * 16, w - 28, 8);
  const rx = x + 32, ry = y + 30, rw = 230, rh = 150;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(rx + 5, ry + 7, rw, rh);
  const tg = g.createLinearGradient(rx, ry, rx + rw, ry + rh); tg.addColorStop(0, '#d9784a'); tg.addColorStop(1, '#a8482a'); g.fillStyle = tg; g.fillRect(rx, ry, rw, rh);
  g.strokeStyle = 'rgba(70,20,10,.4)'; g.lineWidth = 1; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(rx, ry + i * 12.5); g.lineTo(rx + rw, ry + i * 12.5); g.stroke(); } for (let j = 0; j < 12; j++) for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(rx + i * 11.5 + (j % 2) * 5.7, ry + j * 12.5); g.lineTo(rx + i * 11.5 + (j % 2) * 5.7, ry + j * 12.5 + 12.5); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + rw, ry); g.lineTo(rx + rw - 38, ry + 38); g.lineTo(rx + 38, ry + 38); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(rx, ry + rh); g.lineTo(rx + rw, ry + rh); g.lineTo(rx + rw - 38, ry + rh - 38); g.lineTo(rx + 38, ry + rh - 38); g.fill();
  g.strokeStyle = '#6e2a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(rx + 38, ry + 38); g.lineTo(rx + rw - 38, ry + 38); g.moveTo(rx, ry); g.lineTo(rx + 38, ry + 38); g.moveTo(rx + rw, ry); g.lineTo(rx + rw - 38, ry + 38); g.moveTo(rx, ry + rh); g.lineTo(rx + 38, ry + rh - 38); g.moveTo(rx + rw, ry + rh); g.lineTo(rx + rw - 38, ry + rh - 38); g.moveTo(rx + 38, ry + rh - 38); g.lineTo(rx + rw - 38, ry + rh - 38); g.stroke();
  g.fillStyle = '#e8e0d0'; g.fillRect(rx + 170, ry + 52, 22, 22); g.fillStyle = '#3a3a3a'; g.fillRect(rx + 175, ry + 57, 12, 12);
  // pool + garden
  g.fillStyle = '#f2f2ee'; rr(g, x + 275, y + 36, 80, 120, 14); g.fill(); g.fillStyle = '#35c4e0'; rr(g, x + 281, y + 42, 68, 108, 10); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 285, y + 46, 60, 3); g.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + 288, y + 62 + i * 18); g.quadraticCurveTo(x + 315, y + 54 + i * 18, x + 342, y + 62 + i * 18); g.stroke(); }
  for (const [px, py] of [[x + 40, y + 218], [x + 108, y + 224], [x + 250, y + 214], [x + 330, y + 196], [x + 362, y + 40]]) { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(px + 3, py + 4, 15, 0, TAU); g.fill(); g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(px, py, 15, 0, TAU); g.fill(); g.fillStyle = '#51cf66'; g.beginPath(); g.arc(px - 4, py - 4, 8, 0, TAU); g.fill(); }
  g.fillStyle = '#e8dcc8'; g.fillRect(x + 160, y + 190, 60, 8);
  panel(g, x + w / 2 - 54, y + h - 108, 108, 28, '#5a2e1a', '#f4d9a8'); g.fillStyle = '#f4d9a8'; g.font = `900 19px ${FONT}`; g.textAlign = 'center'; g.fillText(b.own ? 'MY VILLA' : 'VILLA', x + w / 2, y + h - 88);
  awning(g, x + 30, y + h - 70, w - 60, '#c75b39', '#f4e6d0');
}

export function exterior(g, b) {
  const { x, y, w, h } = b;
  if (b.k === 'house') { if (b.mia) (b.sty === 'villa' ? villa : penthouse)(g, b); else apartments(g, b); return; }
  const th = T[b.name]; if (!th) return;
  const px = x + 52, py = y + 112, pw = w - 104, ph = 118;
  panel(g, px, py, pw, ph, th.pl, th.a1 === '#111' ? th.a2 : th.a1);
  g.save(); g.beginPath(); g.rect(px + 6, py + 6, pw - 12, ph - 12); g.clip();
  g.save(); g.translate(px + 62, py + ph / 2 + 2); g.scale(.9, .9); g.textAlign = 'center'; ICON[th.icon](g); g.restore();
  g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.45)'; const wl = th.word.length, fs = Math.min(40, (pw - 140) / (wl * .56)); g.font = `900 ${fs}px ${FONT}`;
  g.fillText(th.word, px + 122 + (pw - 122) / 2 + 3, py + ph / 2 + 8); g.fillStyle = '#fff'; g.fillText(th.word, px + 122 + (pw - 122) / 2, py + ph / 2 + 5);
  g.fillStyle = th.a1 === '#111' ? th.a2 : th.a1; g.font = `700 11px ${FONT}`; g.fillText(th.sub, px + 122 + (pw - 122) / 2, py + ph / 2 + 24);
  g.restore();
  awning(g, x + 28, y + h - 70, w - 56, th.a1, th.a2);
  if (th.icon === 'club') { g.strokeStyle = th.a2; g.lineWidth = 3; g.shadowColor = th.a2; g.shadowBlur = 10; g.strokeRect(x + 8, y + 8, w - 16, h - 16); g.shadowBlur = 0; g.fillStyle = '#c0182b'; for (const dx of [-26, 26]) { g.fillStyle = '#d8b24a'; g.beginPath(); g.arc(b.door.x + 30 + dx, y + h + 6, 3, 0, TAU); g.fill(); } }
  if (th.icon === 'mod') { for (let i = 0; i < 3; i++) { const bx = x + 44 + i * 100; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(bx + 3, y + 26, 88, 66); g.fillStyle = '#7a828c'; g.fillRect(bx, y + 22, 88, 66); g.strokeStyle = '#4d535b'; g.lineWidth = 1.5; for (let r = 1; r < 8; r++) { g.beginPath(); g.moveTo(bx, y + 22 + r * 8.2); g.lineTo(bx + 88, y + 22 + r * 8.2); g.stroke(); } g.fillStyle = '#ffd43b'; g.fillRect(bx, y + 22, 88, 5); g.fillStyle = '#1a1a1a'; for (let s = 0; s < 8; s++) g.fillRect(bx + s * 11 + 3, y + 22, 5, 5); } }
  if (th.icon === 'gas') { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 38, y + 30, w - 70, 56); g.fillStyle = th.a1; g.fillRect(x + 34, y + 24, w - 68, 56); g.fillStyle = th.a2; for (let i = 0; i < 12; i++) if (i % 2) g.fillRect(x + 34 + i * ((w - 68) / 12), y + 24, (w - 68) / 12, 56); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 34, y + 24, w - 68, 5); g.fillStyle = '#10161c'; for (const dx of [70, 150, 230]) g.fillRect(x + dx, y + 80, 22, 6); }
  if (th.icon === 'car') { g.fillStyle = 'rgba(180,230,255,.35)'; g.fillRect(x + 28, y + 26, w - 56, 62); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x + 28, y + 26, w - 56, 62); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + 28 + i * (w - 56) / 6, y + 26); g.lineTo(x + 28 + i * (w - 56) / 6, y + 88); g.stroke(); } for (const [fx, c] of [[x + 38, '#e63946'], [x + w - 48, '#1c7ed6']]) { g.strokeStyle = '#ddd'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, y + 92); g.lineTo(fx, y + 40); g.stroke(); g.fillStyle = c; g.fillRect(fx, y + 40, 22, 14); } }
  if (th.icon === 'pawn' || th.icon === 'club' || th.icon === 'liquor' || th.icon === 'gem') { /* neon-frame touches come from the night lighting pass */ }
}
