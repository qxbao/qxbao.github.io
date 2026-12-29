// Small drawings that run: seven thought experiments, and the parts of the work that are easier seen than read. They are drawn with the same grains and lines as the world behind them,
// and what the visitor answers changes what happens next.
import { spots } from './gl/body.js';

const W = 520, TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, exp } = Math;
const hash = (n) => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };
const ease = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };

/* a line of light: a wide faint stroke under a thin bright one */
export function line(c, pts, col, w = 1.4, a = 1, shut = false) {
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (shut) c.closePath();
  c.strokeStyle = col; c.lineJoin = c.lineCap = 'round';
  c.globalAlpha = a * .16; c.lineWidth = w * 6; c.stroke(); c.globalAlpha = a; c.lineWidth = w; c.stroke();
}
export const ring = (x, y, rx, ry = rx, n = 60, f = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + f; return [x + cos(a) * rx, y + sin(a) * ry]; });
export const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

/* a body made of grains, bright where its skin turns away from you. go() may move a grain once it is on the paper */
function grains(c, b, o) {
  if (!b) return;
  const { x, y, s, yaw = 0, tilt = 0, f = 0, a = 1, cols = ['#ffe9c8', '#ffb469'], go, size = 1.5, keep = 1 } = o;
  const ff = (((f % 1) + 1) % 1) * b.k, i0 = floor(ff) % b.k, i1 = (i0 + 1) % b.k, m = ff - floor(ff), cy = cos(yaw), sy = sin(yaw), ct = cos(tilt), st = sin(tilt), A = b.at;
  for (let band = 0; band < 2; band++) {
    c.fillStyle = cols[band];
    for (let i = band; i < b.n; i += 2) {
      if (keep < 1 && hash(i) > keep) continue;
      const p = (i0 * b.n + i) * 6, q = (i1 * b.n + i) * 6, L = (k) => A[p + k] + (A[q + k] - A[p + k]) * m;
      const X = L(0), Y = L(1), Z = L(2), nx = L(3), ny = L(4), nz = L(5), d = nz * cy - nx * sy, e = 1 - abs(d), lit = .10 + e * e * 1.0 + max(0, ny * .22);
      let u = (X * cy + Z * sy) * s, v = -Y * s; const r = u; u = r * ct - v * st; v = r * st + v * ct; u += x; v += y; let al = lit * a;
      if (go) { const g = go(u, v, i, al); if (!g) continue; [u, v, al] = g; }
      if (al < .02) continue; c.globalAlpha = min(1, al); c.fillRect(u, v, size, size);
    }
  }
}

const PLAYS = {
  /* ---- he steps in, steps in again: neither the water nor he is where he was ---- */
  river: { need: ['walk'], draw(c, t, ch, age, [man]) {
    const water = (q, x) => 372 + q * 17 + sin(x * .016 + t * (1.0 + q * .07) + q) * (5 + q) + sin(x * .041 - t * 1.7 + q * 2.1) * 3;
    const turn = ch === 'b' ? t * 24 : 0, loop = t / 7, n = floor(loop), u = loop - n, X = 40 + u * 440;
    for (let k = 2; k >= 1; k--) { const old = k - 1 + u; grains(c, man, { x: 40 + ((u * 440 + k * 190) % 440), y: 446, s: 178, f: n * .37 + k * .31, a: .34 / (1 + old), cols: ch === 'a' ? ['#ffe9c8', '#ffb469'] : ['#7fd8ff', '#b79cff'], go: (x, y, i, a) => { const d = ch === 'a' ? 0 : old * hash(i + 3); return [x + d * 70, y + d * 12 * sin(i + t), a * (1 - d * .4)]; } }); }
    grains(c, man, { x: X, y: 446, s: 178, f: t * .8, go: (x, y, i, a) => { const w = water(0, x); return y > w ? [x + sin(y * .3 + t * 5) * 5, w + (y - w) * .5, a * .35] : [x, y, a]; } });
    for (let q = 0; q < 8; q++) line(c, Array.from({ length: 53 }, (_, i) => { const x = i * 10, d = abs(x - X); return [x, water(q, x) - exp(-d * d / 900) * 9 * exp(-q * .5)]; }), `hsl(${192 + q * 9 + turn} 90% ${64 - q * 4}%)`, 1.3, .75 - q * .07);
    for (let i = 0; i < 40; i++) { const x = ((hash(i) * 520 + t * (40 + 50 * hash(i + 9))) % 540) - 10, q = floor(hash(i + 4) * 8); c.globalAlpha = .8; c.fillStyle = '#dff6ff'; c.fillRect(x, water(q, x) - 1, 5, 1.4); }
  } },
  /* ---- two bales, one animal, no reason ---- */
  donkey: { need: ['donkey'], draw(c, t, ch, age, [head]) {
    const pick = ch === 'a' ? -1 : ch === 'b' ? 1 : 0, g = ease(age / 1.6), h = pick ? pick * g : sin(t * .9) * .16 + sin(t * 2.3) * .05;
    const eaten = pick ? min(.8, max(0, age - 1.4) * .10) : 0;
    for (const s of [-1, 1]) { const left = s === pick ? 1 - eaten : 1, X = 260 + s * 188;
      for (let i = 0; i < 120 * left; i++) { const a = hash(i + (s > 0 ? 0 : 0)) * 2 - 1, b = hash(i + 50), l = 16 + 22 * hash(i + 90), r = (hash(i + 20) - .5) * 1.3 + sin(t * 1.3 + i) * .05, x = X + s * a * 56, y = 470 - b * 82 * (1 - abs(a) * .3); c.globalAlpha = .55; c.strokeStyle = i % 3 ? '#e9b64c' : '#fff0b8'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - cos(r) * l / 2, y - sin(r) * l / 2); c.lineTo(x + cos(r) * l / 2, y + sin(r) * l / 2); c.stroke(); }
      line(c, [[260 + s * 24, 492], [X, 492]], '#8fb8ff', 1, .5); line(c, [[X, 486], [X, 498]], '#8fb8ff', 1, .5); }
    line(c, [[260, 486], [260, 498]], '#8fb8ff', 1, .5);
    // straight ahead until there is a reason, or until there is none and it goes anyway
    const yaw = -Math.PI / 2 + h * 1.25, chew = pick && age > 1.4 ? sin(t * 9) * 3 : 0, dim = pick ? 1 : .62 + .38 * exp(-t % 14 * .12);
    grains(c, head, { x: 260 + h * 34, y: 452 + abs(h) * 14, s: 205, yaw, tilt: h * .10, a: 1.5 * dim, cols: ['#e8e2ff', '#a9b9ff'], go: (x, y, i, a) => [x + (y < 200 ? sin(t * 1.7 + (x > 260 ? 2 : 0)) * (200 - y) * .10 : 0), y + (y > 300 && y < 360 ? chew : 0), a] });
  } },
  /* ---- letters in, letters out, and a man with a book ---- */
  room: { need: ['sit'], draw(c, t, ch, age, [man]) {
    const G = '你好吗我是谁在想什么懂不', on = ch === 'a' ? ease(age / 2) : 0, P = (x, y, z) => { const k = 1 / (1 + z * .32); return [260 + (x - 0) * 190 * k, 270 + y * 165 * k]; };
    const col = `hsl(${32 + on * (t * 30 % 360)} 90% 68%)`;
    for (const z of [0, .5, 1]) line(c, [P(-1, -1, z), P(1, -1, z), P(1, 1, z), P(-1, 1, z)], '#ff9f5e', 1.3, .75 - z * .4, true);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line(c, [P(x, y, 0), P(x, y, 1)], '#ff9f5e', 1.2, .5);
    grains(c, man, { x: 238, y: 432, s: 158, f: t * .1, cols: on ? ['#fff3d6', col] : ch === 'b' ? ['#9aa3b5', '#6d7688'] : ['#ffe9c8', '#ffb469'] });
    if (on) glow(c, 258, 190, 120, col, .35 * on);
    // the rule book: which sign answers which
    for (let i = 0; i < 9; i++) { const y = 262 + i * 13, a = floor(t * 6) % 9 === i ? 1 : .28; line(c, [[330, y], [330 + 26 + 18 * hash(i), y]], '#8fe6ff', 1.2, a); line(c, [[388, y], [388 + 16 + 14 * hash(i + 5), y]], '#8fe6ff', 1.2, a); }
    c.font = '600 30px "Noto Sans SC","Microsoft YaHei","PingFang SC","Hiragino Sans GB",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const u = (t * .16 + i / 3) % 1, k = floor(t * .16 + i / 3) + i * 5; const out = u > .5, q = out ? (u - .5) * 2 : u * 2, x = out ? 400 + q * 130 : -10 + q * 130; c.globalAlpha = sin(q * Math.PI) ** .5; c.fillStyle = out ? '#b8f4ff' : '#ffd9a8'; c.fillText(G[(k * (out ? 7 : 3) + (out ? 2 : 0)) % G.length], x, 290 + sin(q * 5 + i) * 8); }
  } },
  /* ---- the arm goes up; somebody raises it, or nobody ---- */
  arm: { need: ['raise'], draw(c, t, ch, age, [man]) {
    const f = t * .16, o = { y: 500, s: 205, yaw: -Math.PI / 2 };
    grains(c, man, { ...o, x: 260 + 26, f: f - .055, a: .42, cols: ['#69b7ff', '#9a8cff'] });
    grains(c, man, { ...o, x: 260, f, a: 1.05 });
    if (ch === 'a') { const k = (t * 1.1) % 1; glow(c, 262, 146, 60, '#ffd27a', .35 + .3 * sin(t * 3)); for (let i = 0; i < 3; i++) line(c, ring(262, 146, 14 + ((k + i / 3) % 1) * 60), '#ffd27a', 1.1, (1 - ((k + i / 3) % 1)) * .7, true); }
    if (ch === 'b' && man) { const [x, y] = hand(man, f); line(c, [[x - 30, -10], [x + sin(t * 2) * 3, y * .5], [x, y]], '#ff8fb0', 1.1, .9); }
    // what is left after the subtraction: one trace minus the other
    line(c, Array.from({ length: 60 }, (_, i) => { const q = f - i / 60 * .9; return [90 + (59 - i) * 5.8, 60 - ((1 - cos(TAU * q)) - (1 - cos(TAU * (q - .055)))) * 45]; }), ch === 'a' ? '#ffd27a' : '#8fe6ff', 1.3, ch === 'b' ? .25 : .8);
  } },
  /* ---- two cells, and years counted in strokes ---- */
  prison: { need: ['sit'], draw(c, t, ch, age, [man]) {
    const talk = ch === 'b', calm = ch === 'a', g = ch ? ease(age / 1.4) : 0;
    line(c, [[260, 90], [260, 470]], '#ff9f5e', 1.6, .9); line(c, [[24, 470], [496, 470]], '#ff9f5e', 1.2, .5);
    grains(c, man, { x: 96, y: 468, s: 172, f: t * .1, a: talk ? 1 - g * .45 : 1, cols: ['#ffe9c8', '#ffb469'] });
    grains(c, man, { x: 424, y: 468, s: 172, yaw: Math.PI, f: t * .1 + .4, a: talk ? 1 - g * .45 : calm ? 1 : .55 + .35 * sin(t * 1.4), cols: ['#cfe4ff', '#7fb4ff'] });
    const years = ch ? (talk ? 5 : 1) : 3;
    for (const s of [0, 1]) for (let i = 0; i < 5; i++) { const x = 84 + s * 280 + i * 20, on = i < (ch ? years : 1 + floor((t * .9 + s * 1.7 + hash(floor(t * .9) + s) * 5) % 5)); line(c, [[x, 60], [x, 60 + 34 * (ch ? max(.0, min(1, g * 6 - i)) : 1)]], talk ? '#ff6f7f' : s ? '#7fb4ff' : '#ffb469', 2, on ? .95 : .12); }
    if (talk) for (let i = 0; i < 9; i++) { const x = 30 + i * 58; line(c, [[x, 100], [x, 100 + 370 * ease(age / 1.2 - i * .05)]], '#ff6f7f', 1, .35); }
    const m = (t * .5) % 1; if (!ch) line(c, ring(260, 250, 6 + m * 90, (6 + m * 90) * .5), '#fff', 1, (1 - m) * .35, true);
  } },
  /* ---- the tank that feels like the best of lives ---- */
  machine: { need: ['sit'], draw(c, t, ch, age, [man]) {
    const g = ch ? ease(age / 2.2) : 0, inn = ch === 'a' ? g : 0, out = ch === 'b' ? g : 0;
    if (inn) for (let i = 12; i > 0; i--) { const k = (i + t * .7) % 12; line(c, ring(260, 270, k * 19 + 6, k * 24 + 8, 48, t * .1).map(([x, y], j) => [x + sin(j * .8 + t + k) * 5 * inn, y + cos(j * .9 - t + k) * 5 * inn]), `hsl(${k * 30 + t * 30} 95% 65%)`, 1.3, inn * .55 * sin(k / 12 * Math.PI), true); }
    for (const [r, a] of [[1, .9], [.94, .35]]) line(c, ring(260, 270, 150 * r, 222 * r), '#7ff0e0', 1.5, a * (1 - out * .4), true);
    for (let i = 0; i < 5; i++) line(c, [[260 + (i - 2) * 26, 48], [260 + (i - 2) * 20 + sin(t + i) * 8, 100 + abs(i - 2) * 8], [252 + (i - 2) * 6, 176]], '#7ff0e0', 1, .4 * (1 - out));
    grains(c, man, { x: 236 + sin(t * .5) * 6 + out * 190, y: 392 + sin(t * .8) * 9 + out * 50, s: 162, tilt: (-.35 + sin(t * .4) * .06) * (1 - out), f: t * .08, a: 1 - out * .25, cols: inn ? [`hsl(${t * 40} 95% 78%)`, `hsl(${t * 40 + 70} 95% 70%)`] : ['#d6fff6', '#6fd8d0'] });
    for (let i = 0; i < 26; i++) { const u = (hash(i) + t * (.05 + .06 * hash(i + 7))) % 1, y = 470 - u * 400, w = 140 * Math.sqrt(max(0, 1 - ((y - 270) / 218) ** 2)); line(c, ring(260 + (hash(i + 3) * 2 - 1) * w * .9 + sin(t * 2 + i) * 4, y, 1.5 + 3 * hash(i + 5), undefined, 10), '#c8fff6', .9, .5 * (1 - out * .6), true); }
  } },
  /* ---- one person, and everywhere that person has an account ---- */
  one: { need: ['raise'], draw(c, t, ch, age, [man]) {
    const X = 260, Y = 262;
    for (let i = 0; i < 120; i++) { const a = i / 120 * TAU + t * .03, r = [168, 204, 240][i % 3], x = X + cos(a) * r, y = Y + sin(a) * r, ph = (t * .22 + hash(i)) % 1, hit = max(0, 1 - abs(ph - .55) * 7), col = ['#8fe6d6', '#ffc27d', '#f7ead0'][i % 3];
      c.strokeStyle = col; c.lineCap = 'round'; c.globalAlpha = .10 + hit * .3; c.lineWidth = 1; c.beginPath(); c.moveTo(X + cos(a) * 62, Y + sin(a) * 100); c.quadraticCurveTo(X + cos(a + .25) * r * .66, Y + sin(a + .25) * r * .66, x, y); c.stroke();
      if (ph < .55) { const u = ph / .55, m = (1 - u) ** 2, n = 2 * u * (1 - u), o = u * u; c.globalAlpha = .9; c.fillStyle = col; c.fillRect(m * (X + cos(a) * 62) + n * (X + cos(a + .25) * r * .66) + o * x - 1, m * (Y + sin(a) * 100) + n * (Y + sin(a + .25) * r * .66) + o * y - 1, 2.4, 2.4); }
      // the account: the same person, very small
      c.globalAlpha = .45 + hit * .55; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y + 5, 4.4, Math.PI, TAU); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x, y - 3.6, 2.3 + hit, 0, TAU); c.fill(); }
    glow(c, X, Y, 130, '#8fe6d6', .16 + .05 * sin(t * 1.4)); grains(c, man, { x: X, y: Y + 98, s: 112, yaw: -Math.PI / 2 + sin(t * .4) * .5, f: 0, a: 1.3, size: 1.3, cols: ['#eafff9', '#8fe6d6'] });
  } },
  /* ---- a turn of the coil is a minute ---- */
  race: { need: [], draw(c, t) {
    const coil = (n, y, r, col, u) => { const at = (q) => { const a = q * n * TAU, x = 34 + q * (n - .5) * 29 + 14; return [x + sin(a) * r * .62, y - cos(a) * r]; }, N = n * 26, pts = Array.from({ length: N + 1 }, (_, i) => at(i / N)), k = floor(u * N); line(c, pts, col, 1.1, .28); line(c, pts.slice(max(0, k - 34), k + 1), col, 2, 1); glow(c, ...pts[min(N, k)], 22, col, .9); };
    const s = t * .55; coil(15, 150, 52, '#8d9bb8', (s / 15) % 1); coil(2, 372, 52, '#86dcff', min(1, (s % 3) / 2));
  } },
  /* ---- Plato's man, delivered ---- */
  chicken: { need: [], draw(c, t) {
    const hop = abs(sin(t * 4)) * 9, wob = sin(t * 4) * .06, X = 230, Y = 262 - hop, R = ([x, y]) => [X + (x * cos(wob) - y * sin(wob)) * 1.5, Y + (x * sin(wob) + y * cos(wob)) * 1.5];
    const smooth = (p, shut) => { const o = [], n = p.length; for (let i = 0; i < (shut ? n : n - 1); i++) { const g = (k) => p[shut ? (k + n) % n : min(n - 1, max(0, k))], [a, b, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let s = 0; s < 6; s++) { const u = s / 6, q = (j) => .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u * u * u); o.push([q(0), q(1)]); } } return o; };
    const skin = '#ffb79a', peck = sin(t * 4) * 3;
    line(c, smooth([[-78, -18], [-92, -34], [-74, -30], [-40, -44], [-4, -40], [24, -52], [38, -84 + peck], [46, -108 + peck], [62, -116 + peck], [74, -104 + peck], [72, -90 + peck], [60, -76 + peck], [58, -44], [62, -6], [44, 30], [6, 44], [-40, 34], [-70, 10]].map(R), true), skin, 1.8, .95, true);
    line(c, smooth([[48, -114 + peck], [50, -130 + peck], [57, -120 + peck], [64, -134 + peck], [69, -118 + peck], [78, -124 + peck], [74, -108 + peck]].map(R)), '#ff5f6d', 1.8);
    line(c, [[74, -102 + peck], [90, -96 + peck], [73, -92 + peck]].map(R), '#ffd27a', 1.8); line(c, smooth([[70, -88 + peck], [76, -76 + peck], [68, -78 + peck]].map(R)), '#ff5f6d', 1.6); line(c, ring(...R([62, -102 + peck]), 3, 3, 12), '#fff', 1.6, 1, true);
    line(c, smooth([[-30, -16], [-6, -24], [22, -8], [4, 10], [-22, 12], [-8, 0]].map(R)), skin, 1.4, .8);
    for (let i = 0; i < 34; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 9)); c.globalAlpha = .7; c.fillStyle = skin; const p = R([-8 + cos(a) * r * 58, -4 + sin(a) * r * 34]); c.fillRect(p[0], p[1], 2, 2); }
    for (const s of [0, 1]) { const st = sin(t * 4 + s * Math.PI), f = [X + 4 + s * 24 + st * 26, 420 - max(0, st) * 16], k = R([-12 + s * 22, 40]); line(c, [k, [(k[0] + f[0]) / 2 + 12, (k[1] + f[1]) / 2], f], '#ffd27a', 2); for (const d of [-14, 4, 20]) line(c, [f, [f[0] + d, f[1] + 7]], '#ffd27a', 1.6); }
    for (let i = 0; i < 9; i++) { const u = (hash(i) + t * .07) % 1, x = 60 + hash(i + 2) * 400 + sin(u * 9 + i) * 26, y = u * 500, r = sin(u * 9 + i) * .8, d = [cos(r), sin(r)]; line(c, [[x - d[0] * 15, y - d[1] * 15], [x, y - 3], [x + d[0] * 15, y + d[1] * 15]], '#fff', 1, .5 * sin(u * Math.PI)); for (let q = -2; q <= 2; q++) line(c, [[x + d[0] * q * 5, y + d[1] * q * 5], [x + d[0] * (q * 5 - 5) - d[1] * 6, y + d[1] * (q * 5 - 5) + d[0] * 6]], '#fff', .7, .4 * sin(u * Math.PI)); }
  } },
};
/* the point of the raised arm farthest from the body's middle */
function hand(b, f) { const ff = (((f % 1) + 1) % 1) * b.k, i0 = floor(ff) % b.k, i1 = (i0 + 1) % b.k, m = ff - floor(ff); let x = 0, y = 0, d = 0; for (let i = 0; i < b.n; i += 3) { const p = (i0 * b.n + i) * 6, q = (i1 * b.n + i) * 6, z = b.at[p + 2] * (1 - m) + b.at[q + 2] * m, h = b.at[p + 1] * (1 - m) + b.at[q + 1] * m, r = Math.hypot(z, h - 1.1); if (z < -.1 && h > .7 && r > d) { d = r; x = z; y = h; } } return [260 - x * 205, 500 - y * 205]; }

/* a sheet to draw light on, w by h in its own units */
export function sheet(canvas, w, h) { const c = canvas.getContext('2d'), d = min(2, devicePixelRatio || 1); canvas.width = w * d; canvas.height = h * d; return () => { c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'; return c; }; }

export function play(canvas, answer) {
  const k = PLAYS[canvas.dataset.play], c = canvas.getContext('2d'), dpr = min(2, devicePixelRatio || 1), who = [];
  canvas.width = canvas.height = W * dpr; let asked = false, was, at = -9;
  const load = () => { if (!asked) { asked = true; k.need.forEach((id, i) => spots(id).then((b) => { who[i] = b; canvas.dispatchEvent(new Event('ready')); }, () => {})); } };
  return { canvas, load, draw(t) { load(); const ch = answer(); if (ch !== was) { at = was === undefined ? -9 : t; was = ch; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, W); c.globalCompositeOperation = 'lighter'; k.draw(c, t, ch, t - at, who); } };
}
