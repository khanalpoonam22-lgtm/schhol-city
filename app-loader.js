const MODE_KEY = 'ragdoll-city-graphics-mode';
const FPS_KEY = 'ragdoll-city-fps';
const safeGet = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const safeSet = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
const mode = () => safeGet(MODE_KEY) === 'og' ? 'og' : 'new';
document.body.classList.toggle('og-mode', mode() === 'og');
const menuButton = document.getElementById('menuSettings');
const menuPanel = document.getElementById('menuSettingsPanel');
const graphicsButton = document.getElementById('graphicsToggle');
const fpsButton = document.getElementById('fpsToggle');
const fpsReadout = document.getElementById('fpsCounter');
function syncSettings() {
  graphicsButton.textContent = mode() === 'new' ? 'GRAPHICS · NEW' : 'GRAPHICS · OG';
  graphicsButton.setAttribute('aria-pressed', String(mode() === 'new'));
  const enabled = safeGet(FPS_KEY) === 'on';
  fpsButton.textContent = 'FPS COUNTER · ' + (enabled ? 'ON' : 'OFF');
  fpsButton.setAttribute('aria-pressed', String(enabled));
  fpsReadout.hidden = !enabled;
}
menuButton.addEventListener('click', () => {
  const open = menuPanel.hidden;
  menuPanel.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
});
graphicsButton.addEventListener('click', () => {
  safeSet(MODE_KEY, mode() === 'new' ? 'og' : 'new');
  syncSettings();
  location.reload();
});
fpsButton.addEventListener('click', () => {
  safeSet(FPS_KEY, safeGet(FPS_KEY) === 'on' ? 'off' : 'on');
  syncSettings();
});
syncSettings();
let frames = 0, stamp = performance.now(), shown = 0;
function countFrame(now) {
  frames++;
  if (now - stamp >= 500) {
    shown = Math.round(frames * 1000 / (now - stamp));
    frames = 0;
    stamp = now;
    if (safeGet(FPS_KEY) === 'on') fpsReadout.textContent = 'FPS ' + shown;
  }
  requestAnimationFrame(countFrame);
}
requestAnimationFrame(countFrame);
await import(mode() === 'new' ? './app.js' : './og-app.js');
requestAnimationFrame(() => window.websim?.screenshotReady?.());
