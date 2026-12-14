export const GANG_FACTIONS = [
  { id: 'saints', name: 'Southside Saints', color: '#dc4358' },
  { id: 'kings', name: 'Canal Kings', color: '#43b879' },
  { id: 'vultures', name: 'Redline Vultures', color: '#a778e8' }
];
export const GANG_ANCHORS = [[560, 560], [1160, 1160], [1760, 560]];

export function stepGangMember(n, player, playerGang, ds, k, canSee, shoot, collide) {
  const rival = !!playerGang && playerGang !== n.gang;
  if (rival) n.aggro = 1;
  if (n.aggro || rival) {
    n.fear = 0;
    const dx = player.x - n.x, dy = player.y - n.y, d = Math.hypot(dx, dy) || 1;
    n.a = Math.atan2(dy, dx);
    if (d > (n.keep || 115)) { n.x += dx / d * 1.75 * (n.spd || 1) * k; n.y += dy / d * 1.75 * (n.spd || 1) * k; }
    n.gcd = (n.gcd || 0) - ds;
    if (!player.dead && d < (n.rng || 330) && n.gcd <= 0 && canSee(n, player)) { n.gcd = (.9 + Math.random() * .55) * (n.rate || 1); shoot(n, n.a); }
    collide(n, 8);
    return;
  }
  n.t -= k;
  if (n.t <= 0) { n.a = Math.random() * Math.PI * 2; n.t = 75 + Math.random() * 110; n.idle = Math.random() < .25; }
  if (!n.idle) { n.x += Math.cos(n.a) * .65 * k; n.y += Math.sin(n.a) * .65 * k; }
  collide(n, 8);
}
