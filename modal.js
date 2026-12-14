// Shared full-screen canvas modal for casino / airsoft / stadium minigames (same capture-key pattern as arcade-games.js).
export const MW = 800, MH = 520;
let open = null;
export const modalOpen = () => !!open;
export function runModal(title, game, host) {
  if (open) return; window.__arc = true;
  const st = document.createElement('style'); st.textContent = '#mdl{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(4,2,12,.9);color:#fff;font-family:Rajdhani,Arial,sans-serif}#mdl canvas{width:min(96vw,calc((100vh - 70px)*1.5385));background:#000;border-radius:10px;box-shadow:0 0 0 3px #ff4fd8,0 0 40px #ff4fd877;cursor:crosshair}#mdl .t{font:900 22px "Bebas Neue",Impact,sans-serif;letter-spacing:3px;color:#ffe45e;margin-bottom:6px}#mdl small{opacity:.7;margin-top:5px}';
  const root = document.createElement('div'); root.id = 'mdl'; root.appendChild(st);
  root.insertAdjacentHTML('beforeend', `<div class='t'>${title}</div><canvas width='${MW}' height='${MH}'></canvas><small>ESC to leave</small>`);
  document.body.appendChild(root);
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), inp = { keys: {}, mx: 0, my: 0, down: false };
  let last = performance.now(), raf = 0, closed = false;
  const close = () => { if (closed) return; closed = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('mouseup', mu); root.remove(); window.__arc = false; open = null; game.close && game.close(); host.onClose && host.onClose(); };
  const kd = e => { const k = e.key.toLowerCase(); e.preventDefault(); e.stopImmediatePropagation(); if (k === 'escape') { if (game.canLeave && !game.canLeave()) return; close(); return; } inp.keys[k] = 1; game.key && game.key(k); };
  const ku = e => { inp.keys[e.key.toLowerCase()] = 0; e.preventDefault(); e.stopImmediatePropagation(); };
  const pos = e => { const r = cv.getBoundingClientRect(); inp.mx = (e.clientX - r.left) * MW / r.width; inp.my = (e.clientY - r.top) * MH / r.height; };
  const mu = e => { if (inp.down) { inp.down = false; game.up && game.up(inp.mx, inp.my); } };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('mouseup', mu);
  cv.addEventListener('mousemove', pos); cv.addEventListener('mousedown', e => { pos(e); inp.down = true; game.click && game.click(inp.mx, inp.my); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  game.host = host; game.init && game.init();
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; game.update && game.update(dt, inp); g.textAlign = 'left'; game.draw(g, now / 1000, inp); if (game.done && game.done()) { close(); return; } raf = requestAnimationFrame(loop); };
  open = { close }; raf = requestAnimationFrame(loop);
}
export const hit = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
export function btn(g, b, label, on, col = '#2f8f4f') {
  g.fillStyle = b.off ? '#333' : on ? '#ffd23f' : col; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 8); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = on ? '#000' : '#fff'; g.font = '700 ' + (b.fs || 18) + 'px Rajdhani,Arial'; g.textAlign = 'center'; g.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 6);
}
export function beep(f, d, type = 'sine', v = .04) { try { const c = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)()), o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = v; o.connect(a); a.connect(c.destination); o.start(); o.stop(c.currentTime + d); } catch (e) { } }
