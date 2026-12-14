// Weekly gang takeover of an Old Ragdoll street (Manuel calls you in) and Ghost's hitman contracts.
const rnd = (a, b) => a + Math.random() * (b - a);
export function createEvents(h) {
  const E = { takeDay: -1, week: -1, done: false, tk: null, hit: null, pending: false, hits: 0 };
  const P = h.P, TAU = Math.PI * 2;
  const style = document.createElement('style'); style.textContent = '#evcall{position:fixed;left:18px;bottom:90px;z-index:30;width:290px;background:rgba(10,12,18,.94);border:2px solid #ff4d5e;border-radius:16px;padding:10px 12px;color:#fff;font:600 13px Rajdhani,Arial;box-shadow:0 8px 30px #000a;animation:phUp .3s}#evcall b{display:block;color:#ffd23f;font-size:15px;margin-bottom:3px}#evcall i{float:left;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#ff6a4d,#a2237a);display:grid;place-items:center;font-style:normal;font-weight:700;margin-right:10px}#evcall small{opacity:.6}'; document.head.appendChild(style);
  function call(who, text) {
    document.getElementById('evcall')?.remove(); const d = document.createElement('div'); d.id = 'evcall'; d.innerHTML = `<i>${who[0]}</i><b>📞 ${who}</b><span></span>`; document.body.appendChild(d); const sp = d.querySelector('span'); let k = 0;
    const iv = setInterval(() => { sp.textContent = text.slice(0, ++k); if (k >= text.length) { clearInterval(iv); setTimeout(() => d.remove(), 6500); } }, 28); beep(660, .12); setTimeout(() => beep(520, .12), 220);
  }
  function beep(f, d) { try { const c = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = .05; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + d); } catch (e) { } }
  const gangster = (x, y, boss) => ({ ...h.mkId(), x, y, a: rnd(0, TAU), hp: boss ? 70 : 9, t: 0, fear: 0, idle: 0, col: boss ? '#161616' : ['#b3202a', '#8a1c1c', '#c23a2a'][Math.random() * 3 | 0], gang: 'takeover', gangTitle: boss ? 'EL JEFE' : 'Street Gang', gcd: rnd(.2, 1), aggro: 1, rate: boss ? .45 : .8, spd: boss ? 1.1 : 1.25, rng: boss ? 460 : 360, keep: boss ? 170 : 130, armor: boss ? 1 : 0, boss: !!boss, tk: 1 });
  function startTakeover() {
    const vert = Math.random() < .5, k = 1 + (Math.random() * 3 | 0), j = Math.random() * 3 | 0, c = k * 600, a = j * 600 + 130, b = (j + 1) * 600 - 130;
    const tk = vert ? { x0: c, y0: a, x1: c, y1: b } : { x0: a, y0: c, x1: b, y1: c }; tk.cx = (tk.x0 + tk.x1) / 2; tk.cy = (tk.y0 + tk.y1) / 2; tk.vert = vert; tk.name = h.streetName(tk.cx, tk.cy) || 'Old Ragdoll street';
    Object.assign(tk, { killed: 0, total: 24, members: [], day: h.getDay(), bossOut: false, wave2: false, t: 0 }); E.tk = tk; E.pending = true; E.done = false; h.gps({ x: tk.cx, y: tk.cy, name: 'Gang takeover · ' + tk.name });
  }
  const at = (tk, f, off = 0) => tk.vert ? { x: tk.x0 + off, y: tk.y0 + (tk.y1 - tk.y0) * f } : { x: tk.x0 + (tk.x1 - tk.x0) * f, y: tk.y0 + off };
  function spawn(n, boss) { const tk = E.tk; for (let i = 0; i < n; i++) { const p = at(tk, boss ? .5 : Math.random(), rnd(-55, 55)); const m = gangster(p.x, p.y, boss); tk.members.push(m); h.npcs.push(m); } }
  function endTk(msg) { const tk = E.tk; if (!tk) return; for (const m of tk.members) { m.gone = 1; const i = h.npcs.indexOf(m); if (i >= 0) h.npcs.splice(i, 1); } E.tk = null; h.clearGps(tk.name); if (msg) h.toast(msg); }
  E.newDay = () => {
    const day = h.getDay(), wk = h.getWeek();
    if (wk !== E.week) { E.week = wk; E.takeDay = wk === 0 ? 1 + (Math.random() * 6 | 0) : Math.random() * 7 | 0; E.done = false; }
    if (E.tk && E.tk.day !== day) endTk('The gang cleared out of ' + E.tk.name + '.');
    if (day === E.takeDay && !E.tk && !E.done) startTakeover();
  };
  E.startHit = () => {
    if (E.hit) { h.toast('Ghost: You already have a target.'); return; } if (h.hitsToday() >= 2) { h.toast('Ghost: Two contracts a day. Come back tomorrow.'); return; }
    const p = h.randPt(450); const n = { ...h.mkId(), x: p.x, y: p.y, a: 0, hp: 42, t: 0, fear: 0, idle: 0, col: '#1a1d26', gang: 'hit', gangTitle: 'Hitman', gcd: .6, aggro: 1, rate: .42, spd: 1.35, rng: 540, keep: 250, armor: 1, hitman: 1, tk: 1 };
    E.hit = { n, x: p.x, y: p.y }; h.npcs.push(n); h.gps({ x: p.x, y: p.y, name: 'Hitman (armored, armed)' }); h.toast('Ghost: Hitman marked on your GPS. Armor and a gun. Not a mission, just business.');
  };
  E.update = ds => {
    const tk = E.tk;
    if (E.pending && !h.getIN()) { E.pending = false; call('Manuel', `${tk.name} is overrun. A whole crew took the street. Go clear them out, I'll make it worth your while.`); h.toast('GANG TAKEOVER · ' + tk.name + ' · GPS set'); }
    if (tk) {
      tk.t += ds; for (let i = tk.members.length - 1; i >= 0; i--) { const m = tk.members[i]; if (m.dead || (!m.gone && !h.npcs.includes(m))) { tk.killed++; tk.members.splice(i, 1); h.cash(m.boss ? 600 : 40); if (m.boss) h.toast('EL JEFE IS DOWN!'); } }
      const near = Math.hypot(P.x - tk.cx, P.y - tk.cy) < 1400, alive = tk.members.length;
      if (near) {
        if (!tk.bossOut && tk.killed >= 6) { tk.bossOut = true; spawn(1, true); h.toast('EL JEFE joined the fight!'); }
        if (!tk.wave2 && tk.killed >= 10) { tk.wave2 = true; h.toast('REINFORCEMENTS arriving from both ends!'); beep(200, .3); }
        const cap = tk.wave2 ? 12 : 9, left = tk.total - tk.killed - alive - (tk.bossOut || tk.killed >= 6 ? 0 : 1);
        if (alive < cap && left > 0 && tk.t > .5) { tk.t = -.6; spawn(Math.min(2, left, cap - alive), false); }
      } else if (alive && Math.hypot(P.x - tk.cx, P.y - tk.cy) > 2200) { for (const m of tk.members) { m.gone = 1; const i = h.npcs.indexOf(m); if (i >= 0) h.npcs.splice(i, 1); } tk.members.length = 0; }
      if (tk.killed >= tk.total - (tk.bossOut ? 0 : 1) && tk.bossOut && !tk.members.length || tk.killed >= tk.total) { h.give(3000); h.ev('takeover'); call('Manuel', 'You cleared the street. $3,000 is yours. The neighborhood owes you.'); h.toast('STREET LIBERATED +$3,000'); E.done = true; const nm = tk.name; E.tk = null; h.clearGps(nm); }
    }
    if (E.hit) { const n = E.hit.n; if (n.dead || !h.npcs.includes(n)) { h.give(1500); h.hitDone(); h.toast('Hitman eliminated +$1,500'); h.clearGps('Hitman (armored, armed)'); E.hit = null; } else if (Math.hypot(P.x - n.x, P.y - n.y) > 2600) { h.npcs.splice(h.npcs.indexOf(n), 1); E.hit = null; h.clearGps('Hitman (armored, armed)'); h.toast('The target slipped away.'); } }
  };
  E.draw = (g, now) => {
    const tk = E.tk; if (tk) {
      g.save(); const pul = .22 + .1 * Math.sin(now / 250); g.fillStyle = `rgba(255,30,30,${pul})`; if (tk.vert) g.fillRect(tk.x0 - 80, tk.y0, 160, tk.y1 - tk.y0); else g.fillRect(tk.x0, tk.y0 - 80, tk.x1 - tk.x0, 160);
      for (let i = 0; i < 6; i++) { const p = at(tk, i / 5, i % 2 ? 46 : -46); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(p.x + 2, p.y + 4, 11, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#5a2e22'; g.fillRect(p.x - 8, p.y - 8, 16, 16); g.fillStyle = '#222'; g.fillRect(p.x - 8, p.y - 8, 16, 3); const fl = 8 + Math.sin(now / 90 + i) * 3; g.fillStyle = 'rgba(255,140,30,.9)'; g.beginPath(); g.arc(p.x, p.y - 2, fl * .6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,230,120,.9)'; g.beginPath(); g.arc(p.x, p.y - 2, fl * .3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,100,0,.18)'; g.beginPath(); g.arc(p.x, p.y, 46, 0, TAU); g.fill(); if (Math.random() < .12) h.part(p.x, p.y - 6, 1, '#ff9a3a', 1.6); }
      for (const m of tk.members) if (m.boss) { g.fillStyle = '#000a'; g.fillRect(m.x - 22, m.y - 34, 44, 6); g.fillStyle = '#ff3d57'; g.fillRect(m.x - 22, m.y - 34, 44 * Math.max(0, m.hp / 70), 6); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText('EL JEFE', m.x, m.y - 40); }
      g.restore();
    }
    if (E.hit) { const n = E.hit.n; g.save(); g.fillStyle = '#000a'; g.fillRect(n.x - 20, n.y - 32, 40, 5); g.fillStyle = '#ff3d57'; g.fillRect(n.x - 20, n.y - 32, 40 * Math.max(0, n.hp / 42), 5); g.fillStyle = '#fff'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText('HITMAN', n.x, n.y - 38); g.restore(); }
  };
  E.hud = (c, W) => {
    const tk = E.tk; if (!tk) return; c.save(); c.textAlign = 'center'; const x = W / 2; const flash = Math.sin(performance.now() / 200) > 0; c.fillStyle = 'rgba(40,6,10,.9)'; c.beginPath(); c.roundRect(x - 150, 76, 300, 36, 10); c.fill(); c.strokeStyle = flash ? '#ff3d57' : '#8a1c1c'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff'; c.font = '700 15px Rajdhani,Arial'; c.fillText('🚨 GANG TAKEOVER · ' + tk.name, x, 91); c.font = '12px Rajdhani,Arial'; c.fillStyle = '#ffb3b3'; c.fillText((tk.total - tk.killed) + ' gang members left' + (tk.bossOut ? ' · EL JEFE on the street' : ''), x, 106); c.restore();
  };
  E.mapMark = (g, s, now) => { const tk = E.tk; if (tk) { g.save(); g.globalAlpha = .4 + .3 * Math.sin(now / 250); g.fillStyle = '#ff2030'; if (tk.vert) g.fillRect(tk.x0 - 70, tk.y0, 140, tk.y1 - tk.y0); else g.fillRect(tk.x0, tk.y0 - 70, tk.x1 - tk.x0, 140); g.restore(); } if (E.hit) { g.fillStyle = '#ff3d57'; g.beginPath(); g.arc(E.hit.n.x, E.hit.n.y, 12 / s, 0, TAU); g.fill(); } };
  E.save = () => ({ takeDay: E.takeDay, week: E.week, done: E.done });
  E.load = d => { if (d) { E.takeDay = d.takeDay | 0; E.week = d.week | 0; E.done = !!d.done; } };
  return E;
}
