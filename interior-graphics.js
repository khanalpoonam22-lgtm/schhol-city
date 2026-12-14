// Interior graphics (stores, bank, home, mini maps) + shelf stock catalogue for Ragdoll City.
import { rng, rr, glow, TAU } from './gta-graphics.js';
const RW = 560, RH = 380;
const FONT = '"Rajdhani","Segoe UI",system-ui,sans-serif', HEAD = '"Bebas Neue","Impact","Arial Narrow",sans-serif';
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ------------------------------------------------------------ shelf stock */
// every store sells 8 things. hu=hunger restored, hp=health restored, ar=armor, hat/sh/shirt = look changes
const S = (nm, p, ic, col, o = {}) => ({ nm, p, ic, col, ...o });
const FOOD = {
  mex: [S('Taco', 6, 'taco', '#f2c14e', { hu: 18, hp: 12 }), S('Burrito', 9, 'taco', '#e9b44c', { hu: 28, hp: 18 }), S('Nachos', 7, 'bag', '#f2a33a', { hu: 20, hp: 14 }), S('Horchata', 4, 'cup', '#f4ead2', { hu: 8, hp: 6 }), S('Quesadilla', 8, 'pizza', '#f6c453', { hu: 25, hp: 16 }), S('Churros', 5, 'bag', '#d99a52', { hu: 12, hp: 8 }), S('Lime soda', 3, 'can', '#7fd35f', { hu: 8, hp: 6 }), S('Family combo', 30, 'box', '#e0572f', { hu: 100, hp: 60 })],
  pizza: [S('Cheese slice', 6, 'pizza', '#f6c453', { hu: 22, hp: 14 }), S('Pepperoni slice', 8, 'pizza', '#e5533d', { hu: 25, hp: 18 }), S('Garlic knots', 5, 'bag', '#e8b865', { hu: 14, hp: 8 }), S('Soda', 3, 'can', '#e0453b', { hu: 8, hp: 6 }), S('Calzone', 10, 'taco', '#d9a352', { hu: 30, hp: 20 }), S('Wings', 9, 'box', '#d9692f', { hu: 24, hp: 16 }), S('Lemonade', 3, 'cup', '#f7e45a', { hu: 8, hp: 6 }), S('Whole pie', 30, 'box', '#d94a3a', { hu: 100, hp: 60 })],
  burger: [S('Burger', 12, 'burger', '#c8793a', { hu: 35, hp: 25 }), S('Cheeseburger', 14, 'burger', '#e3a02f', { hu: 38, hp: 28 }), S('Fries', 5, 'bag', '#f2c14e', { hu: 14, hp: 8 }), S('Milkshake', 6, 'cup', '#f2b8cf', { hu: 12, hp: 10 }), S('Hot dog', 7, 'taco', '#c9593b', { hu: 20, hp: 14 }), S('Club sandwich', 11, 'box', '#d9b36a', { hu: 32, hp: 22 }), S('Soda', 3, 'can', '#2b6fd6', { hu: 8, hp: 6 }), S('Family combo', 30, 'box', '#e0572f', { hu: 100, hp: 60 })],
  sushi: [S('Salmon roll', 11, 'taco', '#f08a6b', { hu: 24, hp: 18 }), S('Tuna roll', 12, 'taco', '#d9475a', { hu: 24, hp: 18 }), S('Miso soup', 4, 'cup', '#d9b24a', { hu: 10, hp: 10 }), S('Edamame', 5, 'bag', '#7fc45a', { hu: 12, hp: 10 }), S('Ramen', 10, 'cup', '#f1d27a', { hu: 30, hp: 20 }), S('Green tea', 3, 'cup', '#9ad27a', { hu: 6, hp: 8 }), S('Sashimi', 14, 'box', '#f27a7a', { hu: 28, hp: 22 }), S('Chef platter', 34, 'box', '#e0572f', { hu: 100, hp: 60 })],
  cafe: [S('Coffee', 4, 'cup', '#7a4b2a', { hu: 6, hp: 10 }), S('Latte', 5, 'cup', '#c99a6a', { hu: 8, hp: 10 }), S('Croissant', 4, 'taco', '#e3b35c', { hu: 14, hp: 8 }), S('Muffin', 4, 'bag', '#c58b4b', { hu: 14, hp: 8 }), S('Bagel', 5, 'burger', '#d9a85a', { hu: 18, hp: 10 }), S('Iced tea', 3, 'cup', '#d98a3a', { hu: 6, hp: 6 }), S('Cake slice', 6, 'pizza', '#f2a8c4', { hu: 16, hp: 10 }), S('Brunch box', 22, 'box', '#e0572f', { hu: 70, hp: 40 })],
};
const STOCK = {
  clothes: [S('Baseball cap', 18, 'cap', '#2b4cff', { hat: 1, hatc: '#2b4cff' }), S('Beanie', 15, 'cap', '#ff3d57', { hat: 2, hatc: '#ff3d57' }), S('Shades', 22, 'shades', '#111', { sh: 1 }), S('Red tee', 25, 'shirt', '#ff3d57', { shirt: '#ff3d57' }), S('Blue hoodie', 40, 'shirt', '#2b4cff', { shirt: '#2b4cff' }), S('Black jacket', 60, 'shirt', '#16171b', { shirt: '#111111' }), S('White tee', 22, 'shirt', '#f4f4f4', { shirt: '#ffffff' }), S('Gold jersey', 35, 'shirt', '#ffd23f', { shirt: '#ffd23f' })],
  liquor: [S('Beer', 6, 'bottle', '#c98a2a', { hu: 4, hp: 4 }), S('Red wine', 18, 'bottle', '#7a1f3a', { hp: 8 }), S('Whiskey', 25, 'bottle', '#b9722a', { hp: 12 }), S('Vodka', 22, 'bottle', '#bfe3ee', { hp: 10 }), S('Water', 2, 'bottle', '#7fc4ee', { hu: 6, hp: 4 }), S('Chips', 4, 'bag', '#f2a33a', { hu: 12, hp: 6 }), S('Jerky', 6, 'bag', '#8a4a2a', { hu: 15, hp: 8 }), S('Mixer pack', 9, 'can', '#4ac28a', { hu: 6, hp: 6 })],
  gas: [S('Energy drink', 5, 'can', '#32d36b', { hu: 8, hp: 10 }), S('Chips', 3, 'bag', '#f2a33a', { hu: 12, hp: 6 }), S('Candy bar', 2, 'box', '#8a4a2a', { hu: 6, hp: 4 }), S('Sandwich', 7, 'burger', '#d9b36a', { hu: 25, hp: 10 }), S('Water', 2, 'bottle', '#7fc4ee', { hu: 6, hp: 4 }), S('Medkit', 40, 'med', '#f4f4f4', { hp: 60 }), S('Coffee', 3, 'cup', '#7a4b2a', { hu: 4, hp: 8 }), S('Hot dog', 5, 'taco', '#c9593b', { hu: 20, hp: 10 }), S('Fishing Rod', 45, 'rod', '#8a5a2a', { rod: 1 })],
  pawn: [S('Medkit', 45, 'med', '#f4f4f4', { hp: 60 }), S('Bandages', 15, 'med', '#f2d4b0', { hp: 25 }), S('Armor plate', 400, 'box', '#59636e', { ar: 1 }), S('Old watch', 80, 'watch', '#d9b95b'), S('Radio', 60, 'box', '#3d4652'), S('Camera', 120, 'box', '#2a2f38'), S('Gold ring', 150, 'ring', '#ffd23f'), S('Lamp', 35, 'bottle', '#e0b24a')],
  jewel: [S('Gold chain', 400, 'chain', '#ffd23f'), S('Diamond ring', 900, 'ring', '#7fe8ff'), S('Silver watch', 300, 'watch', '#d3dbe2'), S('Pearl necklace', 520, 'chain', '#f4efe6'), S('Ruby pendant', 650, 'ring', '#ff3d57'), S('Emerald ring', 700, 'ring', '#32d36b'), S('Cufflinks', 120, 'ring', '#d9b95b'), S('Tiara', 1500, 'cap', '#ffe27a')],
  cigar: [S('Cigar', 15, 'cig', '#8a4a2a'), S('Cigar box', 70, 'box', '#6b3a1f'), S('Lighter', 5, 'can', '#e8453a'), S('Cigarettes', 8, 'box', '#f4f4f4'), S('Mints', 2, 'box', '#7fd4ff', { hu: 3 }), S('Gum', 2, 'box', '#ff8ac0', { hu: 3 }), S('Coffee', 3, 'cup', '#7a4b2a', { hp: 8 }), S('Energy shot', 5, 'can', '#32d36b', { hp: 10 })],
  gen: [S('Water', 2, 'bottle', '#7fc4ee', { hu: 6, hp: 4 }), S('Snack pack', 5, 'bag', '#f2a33a', { hu: 14, hp: 8 }), S('Soda', 3, 'can', '#e0453b', { hu: 8, hp: 6 }), S('Sandwich', 7, 'burger', '#d9b36a', { hu: 25, hp: 10 }), S('Medkit', 40, 'med', '#f4f4f4', { hp: 60 }), S('Candy', 2, 'box', '#ff8ac0', { hu: 6, hp: 4 }), S('Coffee', 3, 'cup', '#7a4b2a', { hp: 8 }), S('Energy drink', 5, 'can', '#32d36b', { hu: 8, hp: 10 })],
};
export function storeKind(name, sp) {
  if (/LIQUOR/.test(name)) return 'liquor';
  if (/GAS/.test(name)) return 'gas';
  if (/PAWN/.test(name)) return 'pawn';
  if (/JEWEL/.test(name)) return 'jewel';
  if (/CIGAR/.test(name)) return 'cigar';
  if (sp === 'clothes') return 'clothes';
  if (/TACO|TAQUERIA/.test(name)) return 'food:mex';
  if (/PIZZA/.test(name)) return 'food:pizza';
  if (/SUSHI/.test(name)) return 'food:sushi';
  if (/CAFE/.test(name)) return 'food:cafe';
  if (sp === 'food') return 'food:burger';
  return 'gen';
}
export function shelfStock(name, sp) { const k = storeKind(name || '', sp); return (k.startsWith('food:') ? FOOD[k.slice(5)] : STOCK[k]).map(x => ({ ...x })); }

/* ------------------------------------------------------------ product icons */
export function icon(g, ic, x, y, col, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  const ol = 'rgba(0,0,0,.55)';
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(1.5, 6.5, 7, 3, 0, 0, TAU); g.fill();
  const stroke = () => { g.strokeStyle = ol; g.lineWidth = 1; g.stroke(); };
  switch (ic) {
    case 'fish': g.fillStyle = col; g.strokeStyle = ol; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-13, -5); g.lineTo(-13, 5); g.closePath(); g.fill(); stroke(); g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, TAU); g.fill(); stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5, -1.5, 1.6, 0, TAU); g.fill(); g.fillStyle = '#000'; g.fillRect(5, -2, 1, 1); break;
    case 'rod': g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, 7); g.lineTo(7, -7); g.stroke(); g.strokeStyle = '#ddd'; g.lineWidth = .8; g.beginPath(); g.moveTo(7, -7); g.lineTo(8, 4); g.stroke(); g.fillStyle = '#c33'; g.beginPath(); g.arc(8, 5, 1.8, 0, TAU); g.fill(); break;
    case 'bottle': rr(g, -3.4, -2, 6.8, 11, 2); g.fillStyle = col; g.fill(); stroke(); rr(g, -1.6, -8, 3.2, 6.5, 1); g.fill(); stroke(); g.fillStyle = '#f4f1e6'; g.fillRect(-3, 2, 6, 4); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-2.5, -1, 1.2, 8); break;
    case 'can': rr(g, -4, -6, 8, 12, 2); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-4, -1.5, 8, 3.5); g.fillStyle = '#c7ccd1'; g.fillRect(-4, -6, 8, 1.8); break;
    case 'box': rr(g, -6, -5, 12, 11, 1.5); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6, -5, 12, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-1, -2, 2, 8); break;
    case 'bag': g.beginPath(); g.moveTo(-5, -6); g.lineTo(5, -6); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-5, -6, 10, 2); break;
    case 'burger': g.fillStyle = '#d98f3a'; g.beginPath(); g.arc(0, -1, 7, Math.PI, 0); g.closePath(); g.fill(); stroke(); g.fillStyle = '#5a2e1a'; g.fillRect(-7, -1, 14, 3); g.fillStyle = '#6dbb4a'; g.fillRect(-7, 2, 14, 1.8); g.fillStyle = '#d98f3a'; rr(g, -7, 3.8, 14, 3, 1.5); g.fill(); break;
    case 'taco': g.fillStyle = col; g.beginPath(); g.arc(0, 2, 7.5, Math.PI, 0); g.closePath(); g.fill(); stroke(); g.fillStyle = '#6dbb4a'; g.beginPath(); g.arc(-2, -1.5, 2, 0, TAU); g.fill(); g.fillStyle = '#e0453b'; g.beginPath(); g.arc(2.5, -1, 1.8, 0, TAU); g.fill(); break;
    case 'pizza': g.beginPath(); g.moveTo(0, 7); g.lineTo(-7, -5); g.quadraticCurveTo(0, -8, 7, -5); g.closePath(); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = '#d83b2f'; g.beginPath(); g.arc(-2, -2, 1.7, 0, TAU); g.arc(2.5, -3, 1.7, 0, TAU); g.arc(0, 2, 1.5, 0, TAU); g.fill(); break;
    case 'cup': g.beginPath(); g.moveTo(-4.5, -4); g.lineTo(4.5, -4); g.lineTo(3.4, 7); g.lineTo(-3.4, 7); g.closePath(); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = '#f4f4f4'; g.fillRect(-5.4, -6, 10.8, 2.4); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-3, -3, 1.4, 8); break;
    case 'shirt': g.beginPath(); g.moveTo(-3, -7); g.lineTo(3, -7); g.lineTo(8, -3); g.lineTo(6, 0); g.lineTo(4, -1); g.lineTo(4, 7); g.lineTo(-4, 7); g.lineTo(-4, -1); g.lineTo(-6, 0); g.lineTo(-8, -3); g.closePath(); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(0, -7, 2.6, 0, Math.PI); g.fill(); break;
    case 'cap': g.fillStyle = col; g.beginPath(); g.arc(0, 1, 6.5, Math.PI, 0); g.closePath(); g.fill(); stroke(); rr(g, 1, 0, 9, 3, 1.5); g.fill(); g.strokeStyle = ol; g.stroke(); break;
    case 'shades': g.fillStyle = '#101216'; g.beginPath(); g.ellipse(-4, 0, 4, 3, 0, 0, TAU); g.ellipse(4, 0, 4, 3, 0, 0, TAU); g.fill(); g.fillRect(-1, -1, 2, 1.4); g.fillStyle = 'rgba(160,220,255,.5)'; g.fillRect(-5.5, -1.5, 2, 1.4); g.fillRect(2.5, -1.5, 2, 1.4); break;
    case 'med': rr(g, -6, -5, 12, 11, 2); g.fillStyle = col; g.fill(); stroke(); g.fillStyle = '#e0302f'; g.fillRect(-1.5, -3, 3, 7); g.fillRect(-4, -.8, 8, 3); break;
    case 'watch': g.fillStyle = '#2a2d33'; g.fillRect(-2, -8, 4, 16); g.fillStyle = col; g.beginPath(); g.arc(0, 0, 5.5, 0, TAU); g.fill(); stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -2.6); g.moveTo(0, 0); g.lineTo(2, 1); g.stroke(); break;
    case 'ring': g.strokeStyle = '#ffd23f'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 2, 4.8, 0, TAU); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(0, -7); g.lineTo(3.4, -3.8); g.lineTo(0, -1); g.lineTo(-3.4, -3.8); g.closePath(); g.fill(); stroke(); break;
    case 'chain': g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(0, -1, 6.4, .1, Math.PI - .1); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(0, 6, 2.6, 0, TAU); g.fill(); stroke(); break;
    case 'cig': g.fillStyle = col; rr(g, -7, -2, 14, 4, 2); g.fill(); stroke(); g.fillStyle = '#ff7a30'; g.fillRect(5, -2, 3, 4); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-6, -1.5, 8, 1); break;
    default: rr(g, -5, -5, 10, 10, 2); g.fillStyle = col; g.fill(); stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------ themes */
const TH = {
  food: { fa: '#e6dfcd', fb: '#b8473a', wall: '#ecd9b6', trim: '#8a3b2f', acc: '#ff7a45', fl: 'check' },
  clothes: { fa: '#cfae82', fb: '#bf9a6c', wall: '#f0eae0', trim: '#6e5a47', acc: '#e0457b', fl: 'wood' },
  liquor: { fa: '#4d3524', fb: '#3e2b1d', wall: '#40302a', trim: '#c9a24a', acc: '#e3b14a', fl: 'wood' },
  gas: { fa: '#e6eaec', fb: '#c4ccd3', wall: '#dde8f0', trim: '#2a62b0', acc: '#ff4d3d', fl: 'check' },
  pawn: { fa: '#8d7959', fb: '#7a6849', wall: '#6f6250', trim: '#2e2820', acc: '#e5c14a', fl: 'wood' },
  jewel: { fa: '#242838', fb: '#2d3244', wall: '#1d2030', trim: '#d9b95b', acc: '#7fe8ff', fl: 'marble' },
  cigar: { fa: '#5c3c28', fb: '#4a2f1e', wall: '#3d2c24', trim: '#a77b3b', acc: '#d96a3b', fl: 'wood' },
  gen: { fa: '#dcd6c8', fb: '#c4bdac', wall: '#e5ddc8', trim: '#555a60', acc: '#e0457b', fl: 'check' },
  bank: { fa: '#ddd8c8', fb: '#bfb9a3', wall: '#d3ccb4', trim: '#8a7a4a', acc: '#ffd23f', fl: 'marble' },
};
const themeOf = (name, sp, bank) => bank ? TH.bank : TH[storeKind(name || '', sp).split(':')[0]] || TH.gen;

function floor(g, t, seed) {
  const R = rng(seed);
  if (t.fl === 'check') {
    for (let y = 0; y < RH; y += 28) for (let x = 0; x < RW; x += 28) { g.fillStyle = ((x + y) / 28) % 2 ? t.fa : t.fb; g.fillRect(x, y, 28, 28); }
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 400; i++) g.fillRect(R() * RW, R() * RH, 2, 1);
  } else if (t.fl === 'wood') {
    for (let y = 0; y < RH; y += 19) { let x = -R() * 70; while (x < RW) { const w = 60 + R() * 80; g.fillStyle = R() < .5 ? t.fa : t.fb; g.fillRect(x, y, w, 19); g.fillStyle = `rgba(255,255,255,${.03 + R() * .05})`; g.fillRect(x, y, w, 5); g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x + w - 1, y, 1, 19); x += w; } g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + 18, RW, 1.2); }
  } else {
    for (let y = 0; y < RH; y += 40) for (let x = 0; x < RW; x += 40) { g.fillStyle = R() < .5 ? t.fa : t.fb; g.fillRect(x, y, 40, 40); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + R() * 40, y); g.quadraticCurveTo(x + 20, y + 20, x + R() * 40, y + 40); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= RW; i += 40) { g.moveTo(i, 0); g.lineTo(i, RH); } for (let j = 0; j <= RH; j += 40) { g.moveTo(0, j); g.lineTo(RW, j); } g.stroke();
  }
  const gl = g.createLinearGradient(0, 0, RW, RH); gl.addColorStop(0, 'rgba(255,255,255,.1)'); gl.addColorStop(.5, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gl; g.fillRect(0, 0, RW, RH);
}
function walls(g, t, name, bank) {
  // back wall
  const wg = g.createLinearGradient(0, 0, 0, 62); wg.addColorStop(0, t.wall); wg.addColorStop(1, t.wall); g.fillStyle = wg; g.fillRect(0, 0, RW, 62);
  g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 38, RW, 24); g.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 16; x < RW - 16; x += 46) g.fillRect(x, 42, 40, 16);
  g.fillStyle = t.trim; g.fillRect(0, 0, RW, 6); g.fillRect(0, 36, RW, 3); g.fillRect(0, 60, RW, 4);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, RW, 1.5);
  const sh = g.createLinearGradient(0, 64, 0, 96); sh.addColorStop(0, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 64, RW, 32);
  // side walls
  for (const [x, d] of [[0, 1], [RW - 16, -1]]) { const sg = g.createLinearGradient(x, 0, x + 16 * d + (d < 0 ? 16 : 0), 0); g.fillStyle = t.trim; g.fillRect(x, 0, 16, RH); g.fillStyle = t.wall; g.fillRect(d > 0 ? x : x + 6, 0, 10, RH); const ss = g.createLinearGradient(d > 0 ? 16 : RW - 16, 0, d > 0 ? 44 : RW - 44, 0); ss.addColorStop(0, 'rgba(0,0,0,.35)'); ss.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ss; g.fillRect(d > 0 ? 16 : RW - 44, 64, 28, RH); }
  // front glass door frame
  g.fillStyle = t.trim; g.fillRect(0, RH - 5, RW, 5); g.fillStyle = 'rgba(160,220,255,.35)'; g.fillRect(200, RH - 5, 160, 5);
  // exit mat
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, 249, RH - 15, 62, 14, 3); g.fill(); g.fillStyle = '#2f7a46'; rr(g, 250, RH - 16, 60, 13, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `700 9px ${FONT}`; g.textAlign = 'center'; g.fillText('EXIT', 280, RH - 6);
}
function sign(g, t, name, bank, x, y) {
  g.save(); g.shadowColor = t.acc; g.shadowBlur = 12; g.fillStyle = 'rgba(0,0,0,.55)'; rr(g, x - 78, y - 14, 156, 26, 5); g.fill(); g.shadowBlur = 0; g.strokeStyle = t.acc; g.lineWidth = 1.6; g.stroke();
  g.shadowBlur = 10; g.fillStyle = bank ? '#ffe9a0' : t.acc; g.font = `400 20px ${HEAD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name || 'STORE', x, y); g.restore();
}
function plant(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(4, 5, 14, 11, 0, 0, TAU); g.fill();
  g.fillStyle = '#a5603a'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9; g.fillStyle = i % 2 ? '#2f8a4a' : '#47b05c'; g.beginPath(); g.ellipse(Math.cos(a) * 7, Math.sin(a) * 7, 9, 4, a, 0, TAU); g.fill(); }
  g.fillStyle = '#6ad37e'; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); g.restore();
}
function shelfUnit(g, t, x, items, left) {
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + (left ? 4 : -4), 104, 30, 262);
  const w = 30; g.fillStyle = '#5b4332'; g.fillRect(x, 100, w, 260); g.fillStyle = '#7d6048'; g.fillRect(x + 2, 102, w - 4, 256);
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 100, w, 2);
  for (let i = 0; i < 4; i++) {
    const cy = 130 + i * 55; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 2, cy - 27, w - 4, 3); g.fillStyle = '#9a7a5a'; g.fillRect(x + 2, cy - 30, w - 4, 3);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 4, cy - 26, w - 8, 52);
    const it = items[i]; if (it) {
      icon(g, it.ic, x + 15 + (left ? -1 : 1), cy - 6, it.col, 1.2);
      g.fillStyle = '#f7f2e4'; rr(g, x + 3, cy + 10, w - 6, 10, 2); g.fill(); g.fillStyle = '#222'; g.font = `700 8px ${FONT}`; g.textAlign = 'center'; g.fillText('$' + it.p, x + w / 2, cy + 18);
    }
  }
}
function wallDeco(g, t, kind, bank) {
  const R = rng(kind.length * 17 + 3);
  const cooler = (x) => { g.fillStyle = '#1b2a36'; g.fillRect(x, 8, 38, 30); g.fillStyle = 'rgba(140,220,255,.28)'; g.fillRect(x + 2, 10, 34, 26); for (let r = 0; r < 2; r++)for (let c = 0; c < 4; c++) { g.fillStyle = ['#e0453b', '#32d36b', '#f2c14e', '#2b6fd6'][(r + c) % 4]; rr(g, x + 4 + c * 8, 13 + r * 12, 5, 9, 1.5); g.fill(); } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 2, 10, 4, 26); };
  if (kind === 'gas' || kind.startsWith('food') || kind === 'gen') { for (let i = 0; i < 3; i++) cooler(60 + i * 42); }
  if (kind === 'clothes') { g.fillStyle = '#6e5a47'; g.fillRect(50, 14, 130, 3); const cs = ['#ff3d57', '#2b4cff', '#ffd23f', '#16171b', '#32d36b', '#f4f4f4']; for (let i = 0; i < 6; i++) { g.save(); g.translate(62 + i * 20, 17); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-7, 4, 14, 20); g.fillStyle = cs[i]; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(9, 5); g.lineTo(6, 9); g.lineTo(4, 7); g.lineTo(4, 24); g.lineTo(-4, 24); g.lineTo(-4, 7); g.lineTo(-6, 9); g.lineTo(-9, 5); g.closePath(); g.fill(); g.restore(); } }
  if (kind === 'liquor' || kind === 'cigar') { g.fillStyle = '#2a1d15'; g.fillRect(56, 8, 130, 30); g.fillStyle = '#6a4a30'; g.fillRect(56, 22, 130, 2); for (let r = 0; r < 2; r++) for (let c = 0; c < 11; c++) icon(g, kind === 'cigar' ? 'box' : 'bottle', 66 + c * 11.5, 16 + r * 14, ['#c98a2a', '#7a1f3a', '#b9722a', '#2b6fd6', '#32a05a'][(c + r) % 5], .6); }
  if (kind === 'jewel') { for (let i = 0; i < 3; i++) { g.fillStyle = '#d9b95b'; g.fillRect(58 + i * 44, 10, 36, 28); g.fillStyle = '#10131c'; g.fillRect(60 + i * 44, 12, 32, 24); icon(g, ['ring', 'chain', 'watch'][i], 76 + i * 44, 24, ['#7fe8ff', '#ffd23f', '#d3dbe2'][i], 1.1); } }
  if (kind === 'pawn') { for (let i = 0; i < 3; i++) { g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(78 + i * 40, 24, 12, 0, TAU); g.fill(); g.fillStyle = '#f4efe6'; g.beginPath(); g.arc(78 + i * 40, 24, 9.5, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(78 + i * 40, 24); g.lineTo(78 + i * 40, 17); g.moveTo(78 + i * 40, 24); g.lineTo(83 + i * 40, 26); g.stroke(); } }
  if (bank) { g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(110, 26, 15, 0, TAU); g.fill(); g.fillStyle = '#8a7a4a'; g.beginPath(); g.arc(110, 26, 11, 0, TAU); g.fill(); g.fillStyle = '#ffe9a0'; g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillText('$', 110, 31); g.fillStyle = '#a79a68'; for (let i = 0; i < 2; i++)g.fillRect(60 + i * 100, 8, 8, 52); }
  // clock + posters
  g.fillStyle = '#222'; g.beginPath(); g.arc(520, 26, 11, 0, TAU); g.fill(); g.fillStyle = '#f4efe6'; g.beginPath(); g.arc(520, 26, 9, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(520, 26); g.lineTo(520, 20); g.moveTo(520, 26); g.lineTo(524, 28); g.stroke();
}
function counter(g, t, bank) {
  g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(194, 76, 184, 34);
  g.fillStyle = bank ? '#3d4a5c' : '#4a3425'; g.fillRect(190, 70, 180, 30); g.fillStyle = bank ? '#59697e' : '#6b4a33'; g.fillRect(190, 70, 180, 12); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(190, 70, 180, 2.5); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(190, 96, 180, 4);
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 196; x < 366; x += 34) g.fillRect(x, 86, 28, 9);
  if (bank) { g.fillStyle = 'rgba(160,220,255,.3)'; g.fillRect(190, 52, 180, 18); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.strokeRect(190, 52, 180, 18); }
}

/* ------------------------------------------------------------ the engine */
export class Interiors {
  constructor() { this.cache = new Map(); this.home0 = null; }
  bakeStore(name, sp, bank, kind, items) {
    const key = name + '|' + bank; let c = this.cache.get(key); if (c) return c;
    c = mkc(RW * 2, RH * 2); const g = c.getContext('2d'), t = themeOf(name, sp, bank), k = bank ? 'bank' : storeKind(name, sp); g.scale(2, 2);
    floor(g, t, name.length * 31 + 7); walls(g, t, name, bank); wallDeco(g, t, k, bank);
    // soft rug
    if (!bank && k !== 'gas') { g.fillStyle = 'rgba(0,0,0,.18)'; rr(g, 188, 200, 188, 112, 10); g.fill(); g.fillStyle = t.acc; g.globalAlpha = .22; rr(g, 190, 198, 184, 108, 10); g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; rr(g, 198, 206, 168, 92, 6); g.stroke(); }
    counter(g, t, bank);
    const gs = items.filter(i => i.t === 'goods');
    if (!bank) { shelfUnit(g, t, 20, gs.filter(i => i.x < 100), true); shelfUnit(g, t, 510, gs.filter(i => i.x > 100), false); }
    else { // bank: marble columns + velvet ropes + teller cage
      for (const x of [70, 440]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 5, 215, 22, 18, 0, 0, TAU); g.fill(); const cg = g.createRadialGradient(x - 5, 205, 3, x, 210, 20); cg.addColorStop(0, '#f4efe0'); cg.addColorStop(1, '#a79e86'); g.fillStyle = cg; g.beginPath(); g.arc(x, 210, 16, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.stroke(); }
      g.strokeStyle = '#8a1f2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(205, 330); g.quadraticCurveTo(240, 345, 275, 330); g.stroke(); g.fillStyle = '#d9b95b'; for (const x of [205, 275]) { g.beginPath(); g.arc(x, 330, 3.5, 0, TAU); g.fill(); }
      g.fillStyle = '#2d3f66'; g.fillRect(40, 285, 70, 3); // cash tray shelf
    }
    if (k === 'clothes') { g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, 262, 233, 36, 62, 4); g.fill(); g.fillStyle = '#c9a24a'; rr(g, 260, 230, 36, 62, 4); g.fill(); const mg = g.createLinearGradient(260, 230, 296, 292); mg.addColorStop(0, '#d9f3ff'); mg.addColorStop(.5, '#8cc2dc'); mg.addColorStop(1, '#d9f3ff'); g.fillStyle = mg; rr(g, 264, 234, 28, 54, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(268, 238); g.lineTo(274, 238); g.lineTo(266, 270); g.lineTo(264, 270); g.fill(); }
    if (k.startsWith('food')) { g.fillStyle = '#1b1a1f'; rr(g, 192, 5, 112, 52, 4); g.fill(); g.strokeStyle = t.acc; g.lineWidth = 2; g.stroke(); g.fillStyle = t.acc; g.font = `400 13px ${HEAD}`; g.textAlign = 'left'; g.fillText('MENU', 199, 19); const fd = shelfStock(name, sp); g.font = `700 8px ${FONT}`; for (let i = 0; i < 4; i++) { g.fillStyle = '#f4efe0'; g.textAlign = 'left'; g.fillText(fd[i].nm.slice(0, 15), 199, 29 + i * 8.5); g.fillStyle = t.acc; g.textAlign = 'right'; g.fillText('$' + fd[i].p, 298, 29 + i * 8.5); } g.textAlign = 'left'; }
    sign(g, t, bank ? name : name, bank, bank ? 280 : 440, 30);
    plant(g, 62, 345, .9); plant(g, 498, 348, .9);
    if (k === 'liquor') { for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(432 + i * 3, 296 + i * 3, 38, 32); g.fillStyle = '#7a5230'; g.fillRect(430, 292, 40, 34); g.strokeStyle = '#3d2814'; g.lineWidth = 1.5; g.strokeRect(430, 292, 40, 34); g.beginPath(); g.moveTo(430, 292); g.lineTo(470, 326); g.moveTo(470, 292); g.lineTo(430, 326); g.stroke(); break; } }
    this.cache.set(key, c); return c;
  }
  // ---- store interior (drawn inside translate(ox,oy))
  store(g, o) {
    const { b, I, bank, now, sp } = o, t = themeOf(b.name, sp, bank), k = bank ? 'bank' : storeKind(b.name, sp);
    g.save(); g.beginPath(); g.rect(0, 0, RW, RH); g.clip(); g.drawImage(this.bakeStore(b.name, sp, bank, k, I.it), 0, 0, RW, RH);
    // bank vault door + cash
    if (bank) {
      const v = I.it.find(i => i.t === 'vault');
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(515, 150, 38, 0, TAU); g.fill();
      const vg = g.createRadialGradient(505, 140, 5, 510, 145, 38); vg.addColorStop(0, v ? '#c7ccd3' : '#252a31'); vg.addColorStop(1, v ? '#6b7480' : '#0d0f12'); g.fillStyle = vg; g.beginPath(); g.arc(510, 145, 36, 0, TAU); g.fill(); g.strokeStyle = '#2b3037'; g.lineWidth = 4; g.stroke();
      if (v) { g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.beginPath(); g.arc(510, 145, 13, 0, TAU); g.stroke(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + now / 4000; g.beginPath(); g.moveTo(510, 145); g.lineTo(510 + Math.cos(a) * 20, 145 + Math.sin(a) * 20); g.stroke(); } g.fillStyle = '#ffd23f'; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.fillText('VAULT', 510, 196); } else { g.fillStyle = '#ffd23f'; g.font = `700 10px ${FONT}`; g.textAlign = 'center'; g.fillText('EMPTY', 510, 196); }
      for (const c of I.it.filter(i => i.t === 'cash')) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(c.x - 9, c.y - 4, 22, 16); for (let s = 0; s < 3; s++) { g.fillStyle = s % 2 ? '#3fae5a' : '#55c870'; g.fillRect(c.x - 10, c.y - 8 + s * 4, 20, 4); } g.fillStyle = '#f4efe0'; g.fillRect(c.x - 2, c.y - 8, 4, 12); glow(g, c.x, c.y, 22, '#5ad36e', .35); }
    } else {
      // register on the counter (closed with glow, or open + empty after robbery)
      const reg = I.it.find(i => i.t === 'reg'), rx = o.regx;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(rx - 13, 76, 30, 24); g.fillStyle = '#3d4249'; rr(g, rx - 15, 70, 30, 24, 3); g.fill(); g.fillStyle = '#10151a'; g.fillRect(rx - 11, 72, 22, 9); g.fillStyle = reg ? '#7CFF8A' : '#555'; g.fillRect(rx - 10, 73, 20, 6);
      if (reg) { glow(g, rx, 78, 26, '#7CFF8A', .3 + .1 * Math.sin(now / 250)); g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 4; i++) g.fillRect(rx - 9 + i * 5, 85, 3, 2); } else { g.fillStyle = '#222'; g.fillRect(rx - 12, 92, 24, 8); g.fillStyle = '#ddd'; g.fillRect(rx - 10, 93, 20, 3); }
      for (const it of I.it) {
        if (it.t === 'mirror') { glow(g, it.x, it.y, 30, '#7fd4ff', .22); }
        if (it.t === 'secretDoor') { g.fillStyle = '#3a2a1e'; g.fillRect(442, 296, 56, 6); g.fillStyle = '#1d140d'; g.fillRect(450, 262, 40, 40); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.strokeRect(450, 262, 40, 40); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(482, 284, 2.4, 0, TAU); g.fill(); g.font = `700 8px ${FONT}`; g.textAlign = 'center'; g.fillText('STORAGE', 470, 258); }
      }
    }
    // ceiling lights
    g.globalCompositeOperation = 'lighter'; for (const [x, y] of [[150, 210], [280, 190], [410, 210]]) glow(g, x, y, 130, bank ? '#fff1c8' : '#ffe9b8', .13);
    g.globalCompositeOperation = 'source-over';
    // markers for interactive items
    for (const it of I.it) {
      if (it.t === 'goods') continue; const d = Math.hypot(it.x - I.x, it.y - I.y), a = d < 60 ? 1 : .55, r = 12 + 2.5 * Math.sin(now / 220);
      g.strokeStyle = (it.t === 'reg' || it.t === 'vault' || it.t === 'cash') ? `rgba(255,214,70,${a})` : `rgba(120,230,255,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(it.x, it.y, r, 0, TAU); g.stroke();
      if (it.t === 'menu' || it.t === 'mirror' || it.t === 'secretDoor') { g.fillStyle = 'rgba(0,0,0,.6)'; rr(g, it.x - 22, it.y - 30, 44, 13, 4); g.fill(); g.fillStyle = '#fff'; g.font = `700 9px ${FONT}`; g.textAlign = 'center'; g.fillText(it.t === 'menu' ? 'ORDER' : it.t === 'mirror' ? 'TRY ON' : 'BACK ROOM', it.x, it.y - 20); }
    }
    // purchase flash
    if (I.flash && now - I.flash.t < 700) { const q = (now - I.flash.t) / 700; g.globalCompositeOperation = 'lighter'; glow(g, I.flash.x, I.flash.y, 22 + q * 40, I.flash.c || '#fff', 1 - q); g.globalCompositeOperation = 'source-over'; g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillStyle = `rgba(120,255,150,${1 - q})`; g.fillText('PURCHASED', I.flash.x + (I.flash.x < 100 ? 30 : -30), I.flash.y - q * 22); }
    g.restore();
  }
  storeTip(g, o) { // shelf tooltip over the player layer
    const { I, cash } = o; let tg = null, bd = 48;
    for (const t of I.it) { const d = Math.hypot(t.x - I.x, t.y - I.y); if (d < bd) { bd = d; tg = t; } }
    if (!tg || tg.t !== 'goods') return;
    const can = cash >= tg.p, w = 132, x = Math.max(8, Math.min(RW - w - 8, tg.x - w / 2 + (tg.x < 100 ? 56 : -56))), y = tg.y - 52;
    g.fillStyle = 'rgba(8,10,14,.9)'; rr(g, x, y, w, 44, 7); g.fill(); g.strokeStyle = can ? '#7CFF8A' : '#ff6b6b'; g.lineWidth = 1.5; g.stroke();
    icon(g, tg.ic, x + 18, y + 22, tg.col, 1.4);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 13px ${FONT}`; g.fillText(tg.nm, x + 36, y + 17);
    g.fillStyle = can ? '#7CFF8A' : '#ff8080'; g.font = `700 12px ${FONT}`; g.fillText('$' + tg.p + (can ? '  ·  E to buy' : '  ·  need cash'), x + 36, y + 34);
    const stats = [tg.hu ? '+' + tg.hu + ' food' : '', tg.hp ? '+' + tg.hp + ' hp' : '', tg.ar ? '+armor' : '', tg.hat != null ? 'new hat' : '', tg.sh != null ? 'new shades' : '', tg.shirt ? 'new shirt' : ''].filter(Boolean).join(' · ');
    if (stats) { g.fillStyle = 'rgba(8,10,14,.9)'; rr(g, x, y + 46, w, 15, 5); g.fill(); g.fillStyle = '#ffd28a'; g.font = `600 10px ${FONT}`; g.fillText(stats, x + 7, y + 57); }
  }
  // ---- small schematic map for store / bank interiors
  storeMap(g, o) {
    const { W, H, I, bank } = o, mw = Math.min(150, W * .36), mh = mw * .68, x = W - mw - 12, y = H - mh - 12; if (mw < 80) return;
    const t = themeOf(I.b.name, o.sp, bank), rx = x + 6, ry = y + 17, rw = mw - 12, rh = mh - 23, X = v => rx + rw * v / RW, Y = v => ry + rh * v / RH;
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; g.fillStyle = 'rgba(10,12,16,.88)'; rr(g, x, y, mw, mh, 9); g.fill(); g.restore();
    g.strokeStyle = t.acc; g.lineWidth = 1.5; rr(g, x, y, mw, mh, 9); g.stroke();
    g.fillStyle = '#fff'; g.font = `700 10px ${FONT}`; g.textAlign = 'left'; g.fillText((bank ? 'BANK' : (I.b.name || 'STORE')) + ' · MAP', x + 8, y + 12);
    g.fillStyle = t.fa; g.fillRect(rx, ry, rw, rh); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 5; i++) g.fillRect(rx + i * rw / 5, ry, rw / 10, rh);
    g.strokeStyle = t.trim; g.lineWidth = 2; g.strokeRect(rx, ry, rw, rh);
    g.fillStyle = '#6b4a33'; g.fillRect(X(190), Y(70), rw * 180 / RW, rh * 30 / RH);
    if (!bank) { g.fillStyle = '#8a6a4c'; g.fillRect(X(20), Y(100), rw * 30 / RW, rh * 260 / RH); g.fillRect(X(510), Y(100), rw * 30 / RW, rh * 260 / RH); }
    const dot = (px, py, c, r) => { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); g.stroke(); };
    for (const it of I.it) { if (it.t === 'goods') dot(X(it.x), Y(it.y), it.col, 2.2); else dot(X(it.x), Y(it.y), it.t === 'reg' ? '#7CFF8A' : it.t === 'vault' ? '#ffd23f' : it.t === 'cash' ? '#5ad36e' : '#7fd4ff', it.t === 'reg' || it.t === 'vault' ? 3.2 : 2.6); }
    g.fillStyle = '#2f7a46'; g.fillRect(X(250), Y(RH - 14), rw * 60 / RW, 4);
    dot(X(280), Y(60), '#3a7bd5', 2.6); dot(X(I.x), Y(I.y), '#3ddcff', 3.4);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `600 8px ${FONT}`; g.textAlign = 'center'; g.fillText('EXIT', X(280), ry + rh - 5);
  }

  /* ---------------------------------------------------------------- HOME */
  bakeHome() {
    if (this.home0) return this.home0;
    const c = mkc(RW * 2, RH * 2), g = c.getContext('2d'), R = rng(99); g.scale(2, 2);
    // hardwood
    for (let y = 0; y < RH; y += 20) { let x = -R() * 80; while (x < RW) { const w = 70 + R() * 90; g.fillStyle = ['#b98a5b', '#c4966a', '#ad7f52', '#bf9163'][R() * 4 | 0]; g.fillRect(x, y, w, 20); g.fillStyle = `rgba(255,255,255,${.04 + R() * .06})`; g.fillRect(x, y, w, 6); g.fillStyle = 'rgba(60,30,10,.4)'; g.fillRect(x + w - 1, y, 1, 20); g.strokeStyle = 'rgba(70,40,15,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 6, y + 10); g.bezierCurveTo(x + 20, y + 6, x + 40, y + 14, x + w - 6, y + 9); g.stroke(); x += w; } g.fillStyle = 'rgba(60,30,10,.35)'; g.fillRect(0, y + 19, RW, 1.2); }
    // walls
    g.fillStyle = '#efe0c6'; g.fillRect(0, 0, RW, 64); g.fillStyle = '#d9c5a3'; g.fillRect(0, 40, RW, 24); g.fillStyle = 'rgba(255,255,255,.3)'; for (let x = 18; x < RW - 18; x += 52) g.fillRect(x, 44, 44, 16);
    g.fillStyle = '#6f4e37'; g.fillRect(0, 0, RW, 6); g.fillRect(0, 38, RW, 3); g.fillRect(0, 62, RW, 4); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 0, RW, 1.5);
    const sh = g.createLinearGradient(0, 66, 0, 100); sh.addColorStop(0, 'rgba(0,0,0,.38)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 66, RW, 34);
    for (const [x, d] of [[0, 1], [RW - 16, -1]]) { g.fillStyle = '#6f4e37'; g.fillRect(x, 0, 16, RH); g.fillStyle = '#e8d6b8'; g.fillRect(d > 0 ? 0 : RW - 10, 0, 10, RH); const ss = g.createLinearGradient(d > 0 ? 16 : RW - 16, 0, d > 0 ? 46 : RW - 46, 0); ss.addColorStop(0, 'rgba(0,0,0,.35)'); ss.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ss; g.fillRect(d > 0 ? 16 : RW - 46, 66, 30, RH); }
    // window frame + curtains (glass is dynamic)
    g.fillStyle = '#6f4e37'; g.fillRect(52, 10, 124, 50); g.fillStyle = '#f4efe6'; g.fillRect(52, 58, 124, 5);
    for (const [x, w] of [[44, 18], [160, 18]]) { const cg = g.createLinearGradient(x, 0, x + w, 0); cg.addColorStop(0, '#c0485f'); cg.addColorStop(.5, '#e0698a'); cg.addColorStop(1, '#a93a52'); g.fillStyle = cg; g.fillRect(x, 8, w, 54); }
    g.fillStyle = '#b8a07a'; g.fillRect(40, 6, 140, 3);
    // framed pictures
    for (const [x, col] of [[215, '#4a8ad6'], [390, '#e0698a']]) { g.fillStyle = '#4a3322'; g.fillRect(x, 14, 50, 34); g.fillStyle = col; g.fillRect(x + 3, 17, 44, 28); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 3, 45); g.lineTo(x + 18, 28); g.lineTo(x + 30, 40); g.lineTo(x + 38, 33); g.lineTo(x + 47, 45); g.fill(); }
    // rugs
    const rug = (x, y, w, h, c1, c2) => { g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, x + 3, y + 4, w, h, 12); g.fill(); g.fillStyle = c1; rr(g, x, y, w, h, 12); g.fill(); g.strokeStyle = c2; g.lineWidth = 3; rr(g, x + 7, y + 7, w - 14, h - 14, 8); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x + 14, y + 14 + i * (h - 28) / 7); g.lineTo(x + w - 14, y + 14 + i * (h - 28) / 7); g.stroke(); } };
    rug(256, 226, 190, 108, '#3b6b78', '#e8d29a'); rug(335, 212, 170, 20, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)');
    // desk + pc
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(44, 80, 170, 54); g.fillStyle = '#6d4a31'; g.fillRect(38, 72, 170, 52); g.fillStyle = '#8a6244'; g.fillRect(38, 72, 170, 14); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(38, 72, 170, 2);
    g.fillStyle = '#16191f'; g.fillRect(90, 74, 52, 7); g.fillStyle = '#242a35'; g.fillRect(92, 82, 48, 4); g.fillStyle = '#2d3340'; g.fillRect(96, 100, 40, 10); g.fillStyle = '#6ad3ff'; g.fillRect(48, 82, 3, 3);
    g.fillStyle = '#f4efe6'; g.beginPath(); g.arc(188, 94, 5, 0, TAU); g.fill(); g.fillStyle = '#7a4b2a'; g.beginPath(); g.arc(188, 94, 3.2, 0, TAU); g.fill();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(116, 142, 14, 0, TAU); g.fill(); g.fillStyle = '#2b3140'; g.beginPath(); g.arc(114, 139, 13, 0, TAU); g.fill(); g.fillStyle = '#3d465c'; g.beginPath(); g.arc(113, 138, 8, 0, TAU); g.fill();
    // bookshelf on left wall
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(24, 190, 64, 112); g.fillStyle = '#5a3f2b'; g.fillRect(18, 184, 62, 112); g.fillStyle = '#2a1d13'; g.fillRect(22, 188, 54, 104);
    for (let r = 0; r < 4; r++) { g.fillStyle = '#7a5a40'; g.fillRect(22, 214 + r * 26 - 2, 54, 3); let x = 25; while (x < 72) { const w = 3 + R() * 5; g.fillStyle = ['#d94a3a', '#3a7bd5', '#e5c14a', '#4aa86a', '#9b59ff', '#e8e0d0'][R() * 6 | 0]; g.fillRect(x, 190 + r * 26 + R() * 3, w, 21); x += w + .5; } }
    // wardrobe (hotspot at 300,165)
    g.fillStyle = 'rgba(0,0,0,.33)'; g.fillRect(266, 72, 82, 66); g.fillStyle = '#5a3f2b'; g.fillRect(258, 62, 82, 70); const wg = g.createLinearGradient(258, 0, 340, 0); wg.addColorStop(0, '#9a7050'); wg.addColorStop(.5, '#b58a63'); wg.addColorStop(1, '#8a6445'); g.fillStyle = wg; g.fillRect(262, 70, 74, 58);
    g.strokeStyle = '#5a3f2b'; g.lineWidth = 2; g.beginPath(); g.moveTo(299, 70); g.lineTo(299, 128); g.stroke(); g.fillStyle = '#e7c26b'; g.beginPath(); g.arc(294, 100, 2.4, 0, TAU); g.arc(304, 100, 2.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(262, 70, 74, 3);
    // bed (collision rect 345..490, 105..210)
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(352, 114, 148, 106); g.fillStyle = '#5a3f2b'; rr(g, 345, 105, 145, 105, 6); g.fill(); g.fillStyle = '#7a5538'; g.fillRect(345, 105, 145, 12);
    const mg = g.createLinearGradient(0, 118, 0, 208); mg.addColorStop(0, '#fbf6ec'); mg.addColorStop(1, '#e3dac8'); g.fillStyle = mg; rr(g, 351, 118, 133, 86, 5); g.fill();
    g.fillStyle = '#d95a7e'; rr(g, 351, 152, 133, 52, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(351, 152, 133, 6); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(351, 198, 133, 6);
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(360 + i * 22, 156); g.lineTo(360 + i * 22, 200); g.stroke(); }
    for (const x of [358, 424]) { g.fillStyle = 'rgba(0,0,0,.2)'; rr(g, x + 2, 124, 56, 28, 8); g.fill(); g.fillStyle = '#fff'; rr(g, x, 121, 56, 28, 8); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; rr(g, x + 4, 140, 48, 8, 4); g.fill(); }
    for (const x of [322, 494]) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 2, 112, 24, 24); g.fillStyle = '#6d4a31'; g.fillRect(x, 108, 24, 24); g.fillStyle = '#8a6244'; g.fillRect(x, 108, 24, 5); }
    // sofa (faces east) + sleep spot at 335,305
    g.fillStyle = 'rgba(0,0,0,.33)'; rr(g, 304, 245, 72, 52, 8); g.fill(); g.fillStyle = '#3d4a63'; rr(g, 298, 238, 72, 52, 8); g.fill(); g.fillStyle = '#2d3850'; rr(g, 298, 238, 16, 52, 6); g.fill();
    g.fillStyle = '#5a6b8c'; rr(g, 316, 243, 50, 20, 6); g.fill(); rr(g, 316, 266, 50, 20, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(318, 245, 46, 2); g.fillRect(318, 268, 46, 2);
    g.fillStyle = '#e0698a'; rr(g, 320, 241, 14, 14, 4); g.fill(); g.fillStyle = '#f2c14e'; rr(g, 320, 270, 14, 14, 4); g.fill();
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, 392, 262, 40, 44, 6); g.fill(); g.fillStyle = '#6d4a31'; rr(g, 388, 258, 40, 44, 6); g.fill(); g.fillStyle = '#8a6244'; rr(g, 391, 261, 34, 38, 4); g.fill(); g.fillStyle = '#e8d29a'; g.beginPath(); g.arc(407, 280, 6, 0, TAU); g.fill();
    // tv console on right wall
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(520, 240, 30, 70); g.fillStyle = '#2a2d33'; g.fillRect(514, 236, 28, 70); g.fillStyle = '#16181c'; g.fillRect(516, 242, 5, 58);
    // plants, lamp, shoes
    plant(g, 40, 352, 1); plant(g, 522, 348, 1.05);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(34, 178, 9, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#2b2d33'; g.beginPath(); g.arc(30, 170, 5, 0, TAU); g.fill(); g.fillStyle = '#ffe6a0'; g.beginPath(); g.arc(30, 170, 11, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#45341f'; g.fillRect(200, 346, 34, 12); g.fillStyle = '#d94a3a'; g.beginPath(); g.ellipse(210, 352, 7, 3.4, 0, 0, TAU); g.ellipse(226, 352, 7, 3.4, 0, 0, TAU); g.fill();
    // front door + welcome mat
    g.fillStyle = '#6f4e37'; g.fillRect(0, RH - 6, RW, 6); g.fillStyle = '#b07a4a'; g.fillRect(215, RH - 6, 130, 6); g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, 249, RH - 17, 62, 15, 4); g.fill(); g.fillStyle = '#7a3b2f'; rr(g, 250, RH - 18, 60, 14, 4); g.fill(); g.fillStyle = '#f0dfc0'; g.font = `700 9px ${FONT}`; g.textAlign = 'center'; g.fillText('HOME', 280, RH - 8);
    return (this.home0 = c);
  }
  homeArcade(g, now) {
    const x = 455, y = 250, w = 42, h = 70, col = '#7CFF8A';
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x + 4, y + 6, w, h, 6); g.fill();
    g.fillStyle = '#161228'; rr(g, x, y, w, h, 6); g.fill(); g.strokeStyle = '#ff4fd8'; g.lineWidth = 2; rr(g, x, y, w, h, 6); g.stroke();
    g.fillStyle = '#ff4fd8'; g.fillRect(x + 3, y + 3, w - 6, 9); g.fillStyle = '#10061c'; g.font = `900 7px ${FONT}`; g.textAlign = 'center'; g.fillText('ARCADE', x + w / 2, y + 10.5);
    g.fillStyle = '#000'; g.fillRect(x + 5, y + 15, w - 10, 26); g.save(); g.beginPath(); g.rect(x + 5, y + 15, w - 10, 26); g.clip();
    g.fillStyle = col; for (let i = 0; i < 5; i++) g.fillRect(x + 7 + ((now / 55 + i * 4) % 28), y + 29 + Math.sin(now / 300 + i) * 4, 4, 4);
    g.fillStyle = '#ff5fb0'; g.fillRect(x + 30, y + 20, 4, 4); g.restore();
    g.fillStyle = '#2a2542'; rr(g, x + 4, y + 46, w - 8, 18, 3); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(x + 14, y + 55, 3.4, 0, TAU); g.fill();
    for (let i = 0; i < 2; i++) { g.fillStyle = ['#ffd23f', '#37c7ff'][i]; g.beginPath(); g.arc(x + 26 + i * 8, y + 55, 2.5, 0, TAU); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + w / 2, y + 28, 60, '#ff4fd8', .16 + .05 * Math.sin(now / 250)); g.restore();
  }
  home(g, o) {
    const { I, fig, AV, GF, n, now } = o; g.save(); g.beginPath(); g.rect(0, 0, RW, RH); g.clip(); g.drawImage(this.bakeHome(), 0, 0, RW, RH); if (o.arcade) this.homeArcade(g, o.now);
    // window glass: sunset sky by day, stars + moon at night
    const sk = g.createLinearGradient(0, 14, 0, 56); if (n > .5) { sk.addColorStop(0, '#0a1230'); sk.addColorStop(1, '#2a3b73'); } else { sk.addColorStop(0, '#ff9a5a'); sk.addColorStop(.5, '#ffc98a'); sk.addColorStop(1, '#8cc8ee'); }
    g.fillStyle = sk; g.fillRect(58, 14, 112, 42);
    if (n > .4) { g.fillStyle = `rgba(255,255,255,${n})`; for (let i = 0; i < 12; i++) g.fillRect(62 + (i * 37) % 106, 16 + (i * 17) % 22, 1.3, 1.3); g.fillStyle = '#f6f0d0'; g.beginPath(); g.arc(148, 28, 6, 0, TAU); g.fill(); g.fillStyle = '#2a3b73'; g.beginPath(); g.arc(151, 26, 5.4, 0, TAU); g.fill(); }
    g.fillStyle = '#1e2a3a'; g.beginPath(); g.moveTo(58, 56); for (let x = 58; x <= 170; x += 8) g.lineTo(x, 46 - ((x * 7) % 9)); g.lineTo(170, 56); g.fill();
    g.fillStyle = '#6f4e37'; g.fillRect(112, 14, 3, 42); g.fillRect(58, 34, 112, 3); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(58, 14); g.lineTo(84, 14); g.lineTo(58, 44); g.fill();
    // monitor + tv screens
    g.fillStyle = '#0c1118'; g.fillRect(96, 78, 40, 16); const ph = now / 600; g.fillStyle = `hsl(${200 + Math.sin(ph) * 20},70%,55%)`; g.fillRect(98, 80, 36, 12); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(100, 82, 14, 2); g.fillRect(100, 86, 22, 2);
    g.fillStyle = `hsl(${(now / 40) % 360},70%,50%)`; g.fillRect(518, 244, 22, 54); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(518, 244, 22, 10);
    g.globalCompositeOperation = 'lighter'; glow(g, 505, 270, 70, `hsl(${(now / 40) % 360},80%,50%)`, .16); glow(g, 116, 90, 60, '#6ad3ff', .12);
    glow(g, 30, 170, 80, '#ffe0a0', .2 + .25 * n); glow(g, 334, 120, 60, '#ffd8a0', .1 + .22 * n); glow(g, 506, 120, 60, '#ffd8a0', .1 + .22 * n);
    glow(g, 114, 60, 100, n > .5 ? '#7a9bff' : '#ffb070', .16); g.globalCompositeOperation = 'source-over';
    // markers: wardrobe, bed, romance, exit
    const mk = (x, y, label, col, near) => { const r = 12 + 2.5 * Math.sin(now / 240), a = near ? 1 : .5; g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = 'rgba(0,0,0,.6)'; rr(g, x - 30, y - 30, 60, 14, 4); g.fill(); g.fillStyle = '#fff'; g.font = `700 9px ${FONT}`; g.textAlign = 'center'; g.fillText(label, x, y - 20); g.globalAlpha = 1; };
    const near = (x, y, d) => Math.hypot(I.x - x, I.y - y) < d;
    mk(300, 165, 'WARDROBE', '#ffd23f', near(300, 165, 48)); if (o.arcade) mk(476, 343, 'FREE ARCADE', '#7CFF8A', near(476, 343, 48)); mk(420, 228, 'SLEEP', '#7fd4ff', near(335, 305, 54)); mk(420, 185, 'TOGETHER', '#ff7ab8', near(420, 185, 75));
    const tint = `rgba(255,150,200,${.06 + .04 * Math.sin(now / 400)})`; g.fillStyle = tint; g.beginPath(); g.arc(420, 185, 40, 0, TAU); g.fill();
    if (GF) { fig(GF.x, GF.y, GF.a || 0, GF.d.col, 0, 0, GF.d.av, GF); g.fillStyle = '#ff7ab8'; g.font = `700 11px ${FONT}`; g.textAlign = 'center'; g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 3; g.strokeText('♥ ' + GF.d.nm, GF.x, GF.y - 14); g.fillText('♥ ' + GF.d.nm, GF.x, GF.y - 14); }
    fig(I.x, I.y, I.a, AV.shirt, 0, 0, AV, I);
    // evening tint + vignette
    if (n > .02) { g.fillStyle = `rgba(10,14,50,${.38 * n})`; g.fillRect(0, 0, RW, RH); g.globalCompositeOperation = 'lighter'; glow(g, 30, 170, 90, '#ffd9a0', .3 * n); glow(g, 334, 122, 70, '#ffd9a0', .3 * n); glow(g, 506, 122, 70, '#ffd9a0', .3 * n); g.globalCompositeOperation = 'source-over'; }
    const vg = g.createRadialGradient(RW / 2, RH / 2, 120, RW / 2, RH / 2, 360); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(0, 0, RW, RH);
    g.restore();
  }
  // geometry must match the click handler in app.js
  homeMap(g, o) {
    const { I, W, H, GF, GAR, ferrariKey } = o, mw = Math.min(180, W * .42), mh = mw * .64, x = W - mw - 12, y = H - mh - 12; if (mw < 86) return;
    const rx = x + 7, ry = y + 18, rw = mw - 14, rh = mh - 25, X = v => rx + rw * v / RW, Y = v => ry + rh * v / RH;
    g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 16; g.fillStyle = 'rgba(10,12,16,.92)'; rr(g, x, y, mw, mh, 10); g.fill(); g.restore();
    const tg = g.createLinearGradient(x, y, x + mw, y); tg.addColorStop(0, '#ff7a45'); tg.addColorStop(1, '#e0246f'); g.fillStyle = tg; rr(g, x, y, mw, 15, 10); g.fill(); g.fillRect(x, y + 8, mw, 7);
    g.fillStyle = '#fff'; g.font = `700 10px ${FONT}`; g.textAlign = 'left'; g.fillText('HOME · GARAGE', x + 8, y + 11);
    // house floor
    g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip();
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#c4966a' : '#b98a5b'; g.fillRect(rx, ry + i * rh / 9, rw, rh / 9); }
    const box = (a, b, c, d, col) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X(a) + 1.5, Y(b) + 1.5, rw * c / RW, rh * d / RH); g.fillStyle = col; g.fillRect(X(a), Y(b), rw * c / RW, rh * d / RH); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(X(a), Y(b), rw * c / RW, 1); };
    box(256, 226, 190, 108, '#3b6b78'); box(38, 72, 170, 52, '#6d4a31'); box(18, 184, 62, 112, '#5a3f2b'); box(258, 62, 82, 70, '#9a7050'); box(345, 105, 145, 105, '#fbf6ec'); box(351, 152, 133, 52, '#d95a7e'); box(298, 238, 72, 52, '#3d4a63'); box(514, 236, 28, 70, '#2a2d33');
    g.fillStyle = '#47b05c'; for (const [a, b] of [[40, 352], [522, 348]]) { g.beginPath(); g.arc(X(a), Y(b), 3, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(160,220,255,.7)'; g.fillRect(X(52), Y(10), rw * 124 / RW, 3);
    g.restore(); g.strokeStyle = '#8a6a4a'; g.lineWidth = 2; g.strokeRect(rx, ry, rw, rh);
    // door
    g.fillStyle = '#3ddc61'; g.fillRect(rx + rw * .44, ry + rh - 2, rw * .12, 3);
    // garage bays (positions identical to click targets)
    const gx = rx + rw * .70, gy = ry + rh * .83, sx = rx + rw * .88;
    g.fillStyle = 'rgba(20,22,28,.8)'; g.fillRect(rx + rw * .6, ry + rh * .68, rw * .4, rh * .32); g.strokeStyle = '#ffe16b'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(rx + rw * .6, ry + rh * .68, rw * .4, rh * .32); g.setLineDash([]);
    const car = (cx, cy, col, ok, label, lc) => { g.save(); g.translate(cx, cy); g.fillStyle = '#202329'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = lc; g.lineWidth = 2; g.stroke(); if (ok) { g.fillStyle = col; rr(g, -6, -3.4, 12, 6.8, 2.5); g.fill(); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-1, -2.4, 4, 4.8); } else { g.fillStyle = lc; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText(label, 0, 3); } g.restore(); };
    car(gx, gy, '#d9272e', ferrariKey, ferrariKey ? 'F' : '·', '#ffe16b'); if (GAR) car(sx, gy, GAR.c || '#76d8ff', true, 'G', '#76d8ff');
    g.font = `700 7px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('GARAGE · TAP CAR', rx + rw * .8, ry + rh * .76);
    const dot = (px, py, c, r) => { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); g.stroke(); };
    dot(X(420), Y(185), '#ff4fd8', 3); dot(X(300), Y(165), '#ffd23f', 2.4); dot(X(335), Y(305), '#7fd4ff', 2.4);
    if (GF) dot(X(GF.x), Y(GF.y), '#ff74ad', 2.8); dot(X(I.x), Y(I.y), '#3ddcff', 3.4);
    g.strokeStyle = 'rgba(61,220,255,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(X(I.x), Y(I.y), 5 + 1.5 * Math.sin(performance.now() / 250), 0, TAU); g.stroke();
  }
}
