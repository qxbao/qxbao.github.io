// Small drawings that run: the parts of the work that are easier seen than read. They are drawn with the same grains and lines as the world behind them,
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
let cast = null;                                                      // while a list is here, people go to the renderer and only the lines are drawn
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
  return { canvas, people: [], load, draw(t, lit) { load(); cast = lit ? (this.people = []) : null; const ch = answer(); if (ch !== was) { at = was === undefined ? -9 : t; was = ch; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, W); c.globalCompositeOperation = 'lighter'; k.draw(c, t, ch, t - at, who); if (cast) { const id = k.need[0]; cast.forEach((o) => { o.id ||= id; o.cols ||= ['#ffe9c8', '#ffb469']; }); cast = null; } } };
}
