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
let cast = null, busts = [];                                                      // while a list is here, people go to the renderer and only the lines are drawn
function grains(c, b, o) {
  if (cast) { cast.push(o); return; }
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
    for (let k = 2; k >= 1; k--) { const old = k - 1 + u; grains(c, man, { x: 40 + ((u * 440 + k * 190) % 440), y: 446, s: 178, f: n * .37 + k * .31, a: .34 / (1 + old), cols: ch === 'a' ? ['#ffe9c8', '#ffb469'] : ['#7fd8ff', '#b79cff'], melt: ch === 'a' ? 0 : min(.8, old * .3), wet: water(0, 40 + ((u * 440 + k * 190) % 440)), go: (x, y, i, a) => { const d = ch === 'a' ? 0 : old * hash(i + 3); return [x + d * 70, y + d * 12 * sin(i + t), a * (1 - d * .4)]; } }); }
    grains(c, man, { x: X, y: 446, s: 178, f: t * .8, wet: water(0, X), go: (x, y, i, a) => { const w = water(0, x); return y > w ? [x + sin(y * .3 + t * 5) * 5, w + (y - w) * .5, a * .35] : [x, y, a]; } });
    for (let q = 0; q < 8; q++) line(c, Array.from({ length: 53 }, (_, i) => { const x = i * 10, d = abs(x - X); return [x, water(q, x) - exp(-d * d / 900) * 9 * exp(-q * .5)]; }), `hsl(${192 + q * 9 + turn} 90% ${64 - q * 4}%)`, 1.3, .75 - q * .07);
    for (let i = 0; i < 40; i++) { const x = ((hash(i) * 520 + t * (40 + 50 * hash(i + 9))) % 540) - 10, q = floor(hash(i + 4) * 8); c.globalAlpha = .8; c.fillStyle = '#dff6ff'; c.fillRect(x, water(q, x) - 1, 5, 1.4); }
  } },
  /* ---- two bales, one animal, no reason ---- */
  donkey: { need: [], draw(c, t, ch, age) {
    const pick = ch === 'a' ? -1 : ch === 'b' ? 1 : 0, g = ease(age / 1.6), h = pick ? pick * g : sin(t * .55) * .62;
    const eaten = pick ? min(.8, max(0, age - 1.4) * .10) : 0;
    for (const s of [-1, 1]) { const left = s === pick ? 1 - eaten : 1, X = 260 + s * 188;
      for (let i = 0; i < 120 * left; i++) { const a = hash(i + (s > 0 ? 0 : 0)) * 2 - 1, b = hash(i + 50), l = 16 + 22 * hash(i + 90), r = (hash(i + 20) - .5) * 1.3 + sin(t * 1.3 + i) * .05, x = X + s * a * 56, y = 470 - b * 82 * (1 - abs(a) * .3); c.globalAlpha = .55; c.strokeStyle = i % 3 ? '#e9b64c' : '#fff0b8'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - cos(r) * l / 2, y - sin(r) * l / 2); c.lineTo(x + cos(r) * l / 2, y + sin(r) * l / 2); c.stroke(); }
      line(c, [[260 + s * 24, 492], [X, 492]], '#8fb8ff', 1, .5); line(c, [[X, 486], [X, 498]], '#8fb8ff', 1, .5); }
    line(c, [[260, 486], [260, 498]], '#8fb8ff', 1, .5);
    // straight ahead until there is a reason, or until there is none and it goes anyway
    const chew = pick && age > 1.4 ? max(0, sin(t * 7)) : 0, dim = pick ? 1 : .55 + .45 * exp(-(t % 14) * .12);
    busts.push({ id: 'donkey', x: 260 + h * 46, y: 226 + abs(h) * 12, h: 440, here: 1, say: chew, blink: max(0, sin(t * .9)) ** 40, turn: [h * 1.0, abs(h) * .10], gain: dim, seed: 4 });
  } },
  /* ---- letters in, letters out, and a man with a book ---- */
  room: { need: ['sit'], draw(c, t, ch, age, [man]) {
    const G = '你好吗我是谁在想什么懂不', on = ch === 'a' ? ease(age / 2) : 0, P = (x, y, z) => { const k = 1 / (1 + z * .32); return [260 + (x - 0) * 190 * k, 270 + y * 165 * k]; };
    const col = `hsl(${32 + on * (t * 30 % 360)} 90% 68%)`;
    for (let i = 0; i < 5200; i++) { const f = i % 5, u = hash(i) * 2 - 1, v = hash(i + 9000) * 2 - 1, z = f === 4 ? 1 : hash(i + 5000), [X, Y] = f === 0 ? [-1, u] : f === 1 ? [1, u] : f === 2 ? [u, -1] : f === 3 ? [u, 1] : [u, v], [x, y] = P(X, Y, z), brick = f === 4 ? abs(sin(v * 19)) * (.5 + .5 * abs(sin((u + (floor(v * 6) % 2) * .16) * 10))) : abs(sin((f < 2 ? u : z * 2) * 19)), near = exp(-Math.hypot(X + 1, Y - .1, z * 1.2) * 1.3) + exp(-Math.hypot(X - 1, Y - .1, z * 1.2) * 1.3) * .8; c.fillStyle = X > .2 ? '#a8dcff' : '#ffae6e'; c.globalAlpha = (.10 + near * .95) * (.25 + .75 * brick); c.fillRect(x, y, 1.6, 1.6); }
    for (const [X, col_] of [[-1, '#ffd9a8'], [1, '#b8f4ff']]) { line(c, [P(X, .02, .02), P(X, .02, .5), P(X, .2, .5), P(X, .2, .02)], col_, 1.6, .95, true); glow(c, ...P(X, .11, .25), 54, col_, .5); }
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
    const X = 260, Y = 262, R = 214, A = (m) => -Math.PI / 2 + m / 60 * TAU * 3.2, P = (m, r) => [X + cos(A(m)) * r, Y + sin(A(m)) * r], now = (t * 1.5) % 19, m = min(15, now);
    const wedge = (to, r0, r1, col, n, a) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const q = hash(i + r0) * 15, d = q <= to; const r = r0 + (r1 - r0) * Math.sqrt(hash(i + 3 + r1)) + sin(t * 1.4 + i) * 1.4, [x, y] = P(q, r); c.globalAlpha = (d ? a : .34) * (.35 + .65 * hash(i + 11)) * (d ? .55 + 1.1 * exp(-(to - q) * .9) : 1); c.fillRect(x, y, 1.7, 1.7); } };
    wedge(m, 128, R, '#a9b6d6', 3400, .8);
    { const to = min(2, now), lit = now >= 2 ? .75 + .25 * sin(t * 2.4) : 1; c.fillStyle = '#86dcff'; for (let i = 0; i < 1500; i++) { const q = hash(i + 31) * 2, [x, y] = P(q, 34 + 84 * Math.sqrt(hash(i + 37)) + sin(t * 1.8 + i)); c.globalAlpha = (q > to ? .35 : 1) * (.4 + .6 * hash(i + 41)) * lit; c.fillRect(x, y, 2, 2); } if (now >= 2) glow(c, ...P(1, 84), 74, '#86dcff', .42 * lit); }
    for (let k = 0; k <= 15; k++) { const big = k === 2 || k === 15; line(c, [P(k, R + 8), P(k, R + (big ? 30 : 16))], k === 2 ? '#86dcff' : '#cfd8ee', big ? 2 : 1.1, big ? 1 : .5); }
    line(c, [P(m, 0), P(m, R + 4)], '#fff', 1.6, .95); glow(c, ...P(m, R + 4), 26, '#fff', .8); glow(c, X, Y, 20, '#fff', .5);
  } },
};
/* the point of the raised arm farthest from the body's middle */
function hand(b, f) { const ff = (((f % 1) + 1) % 1) * b.k, i0 = floor(ff) % b.k, i1 = (i0 + 1) % b.k, m = ff - floor(ff); let x = 0, y = 0, d = 0; for (let i = 0; i < b.n; i += 3) { const p = (i0 * b.n + i) * 6, q = (i1 * b.n + i) * 6, z = b.at[p + 2] * (1 - m) + b.at[q + 2] * m, h = b.at[p + 1] * (1 - m) + b.at[q + 1] * m, r = Math.hypot(z, h - 1.1); if (z < -.1 && h > .7 && r > d) { d = r; x = z; y = h; } } return [260 - x * 205, 500 - y * 205]; }

/* the planks of the ship, as the visitor changes them: old wood in embers, new in light, and the one being changed is between the two */
export function hull(input) {
  const cv = document.createElement('canvas'), W_ = 520, H = 120, N = 14; cv.setAttribute('aria-hidden', 'true'); input.before(cv); const from = sheet(cv, W_, H);
  return (t, lit) => {
    const c = from(), v = input.value / 100 * N;
    for (let j = 0; j < N; j++) {
      const w = W_ / N, sag = (x) => { const u = x / W_ * 2 - 1; return 40 + (1 - u * u) * 26; }, u = min(1, max(0, v - j)), go = u > 0 && u < 1 ? sin(u * Math.PI) : 0;
      for (let i = 0; i < 330; i++) {
        const a = hash(i + j * 401), b = hash(i * 3 + j * 97 + 5), now = hash(i + 900) < u, x0 = (j + .06 + a * .86) * w, grain = .45 + .55 * abs(sin(b * 26 + sin(a * 5 + j) * 1.6)), rim = max(exp(-b * 14), exp(-(1 - b) * 9));
        const lift = go * (now ? 1 - u : u) * (16 + 46 * hash(i + 77)) * (now ? 1 : -1), x = x0 + lift * .35 * sin(i + t), y = sag(x0) + (b - .5) * 34 + lift + sin(t * 1.1 + x0 * .02) * 2;
        c.fillStyle = now ? lit : i % 4 ? '#c46a34' : '#ffb27a'; c.globalAlpha = (now ? .95 : .62) * (grain * .6 + rim * .7) * (1 - abs(lift) / 74); c.fillRect(x, y, 1.6, 1.6);
      }
    }
    const x = 15 + input.value / 100 * (W_ - 30); glow(c, x, 60, 52, lit, .55);
  };
}

/* a sheet to draw light on, w by h in its own units */
export function sheet(canvas, w, h) { const c = canvas.getContext('2d'), d = min(2, devicePixelRatio || 1); canvas.width = w * d; canvas.height = h * d; return () => { c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'; return c; }; }

export function play(canvas, answer) {
  const k = PLAYS[canvas.dataset.play], c = canvas.getContext('2d'), dpr = min(2, devicePixelRatio || 1), who = [];
  canvas.width = canvas.height = W * dpr; let asked = false, was, at = -9;
  const load = () => { if (!asked) { asked = true; k.need.forEach((id, i) => spots(id).then((b) => { who[i] = b; canvas.dispatchEvent(new Event('ready')); }, () => {})); } };
  return { canvas, people: [], busts: [], load, draw(t, lit) { load(); busts = this.busts = []; cast = lit ? (this.people = []) : null; const ch = answer(); if (ch !== was) { at = was === undefined ? -9 : t; was = ch; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, W); c.globalCompositeOperation = 'lighter'; k.draw(c, t, ch, t - at, who); if (cast) { const id = k.need[0]; cast.forEach((o) => { o.id ||= id; o.cols ||= ['#ffe9c8', '#ffb469']; }); cast = null; } } };
}
